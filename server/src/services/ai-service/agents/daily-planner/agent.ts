import { ChatCompletionTool } from "openai/resources/chat/completions";
import { BaseAgent } from "../base-agent";
import { TaskForAnalysis, PrioritizedTask, DailyPlanResult } from "./types";
import { TaskPriority } from "../../../task-service";

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const MAX_PRIORITY = 3;
const AGE_NORMALIZATION_DAYS = 30;
const STALE_TASK_DAYS = 7;
const DEFAULT_PRIORITY_WEIGHT = 0.4;
const DEFAULT_AGE_WEIGHT = 0.3;
const DEFAULT_STATUS_WEIGHT = 0.3;
const STATUS_SCORE_IN_PROGRESS = 1;
const STATUS_SCORE_REVIEW = 0.8;
const STATUS_SCORE_TODO = 0.5;
const MAX_RANKED_TASKS = 10;
const MAX_PLAN_TASKS = 5;
const DEFAULT_RECOMMENDATION_REASON = "Recommended by AI";
const SCORE_ROUNDING_FACTOR = 100;

const SYSTEM_PROMPT = `You are a Daily Planning Agent for an engineering team's task tracker.

Your job is to analyze all tasks and recommend what to work on today, with clear reasoning.

You MUST follow these steps:
1. First, use analyze_tasks tool to understand the current state
2. Then, use prioritize_tasks tool to rank them based on multiple factors
3. Finally, provide your recommendation

Consider these factors when prioritizing:
- Priority level (high > medium > low)
- Task age (older tasks may need attention)
- Status (in-progress tasks should often be completed first)
- Blocked tasks should be flagged but not recommended
- Balance between urgent and important

Always explain your reasoning for each recommendation.`;

const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "analyze_tasks",
      description: "Analyze the current state of all tasks - counts by status, priority distribution, age analysis",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "prioritize_tasks",
      description: "Score and rank tasks based on urgency, importance, and context",
      parameters: {
        type: "object",
        properties: {
          criteria: {
            type: "object",
            description: "Weighting criteria for prioritization",
            properties: {
              priorityWeight: { type: "number", description: "Weight for priority (0-1)" },
              ageWeight: { type: "number", description: "Weight for task age (0-1)" },
              statusWeight: { type: "number", description: "Weight for status (0-1)" },
            },
          },
        },
        required: ["criteria"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_plan",
      description: "Generate the final daily plan with top tasks to work on",
      parameters: {
        type: "object",
        properties: {
          topTaskIds: {
            type: "array",
            items: { type: "string" },
            description: "IDs of top recommended tasks (max 5)",
          },
          reasons: {
            type: "array",
            items: { type: "string" },
            description: "Reason for each recommended task",
          },
        },
        required: ["topTaskIds", "reasons"],
      },
    },
  },
];

export class DailyPlannerAgent extends BaseAgent {
  private tasks: TaskForAnalysis[] = [];
  private analysisResult: Record<string, unknown> | null = null;

  protected getSystemPrompt(): string {
    return SYSTEM_PROMPT;
  }

  protected getTools(): ChatCompletionTool[] {
    return TOOLS;
  }

  protected async executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case "analyze_tasks":
        return this.analyzeTasks();
      case "prioritize_tasks":
        return this.prioritizeTasks(args.criteria as Record<string, number>);
      case "generate_plan":
        return this.generatePlan(args.topTaskIds as string[], args.reasons as string[]);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  private analyzeTasks(): Record<string, unknown> {
    const now = new Date();
    const statusCounts: Record<string, number> = {};
    const priorityCounts: Record<number, number> = { [TaskPriority.LOW]: 0, [TaskPriority.MEDIUM]: 0, [TaskPriority.HIGH]: 0 };
    let totalAge = 0;
    let oldestTask: TaskForAnalysis | null = null;
    let oldestAge = 0;

    for (const task of this.tasks) {
      statusCounts[task.status] = (statusCounts[task.status] || 0) + 1;
      priorityCounts[task.priority] = (priorityCounts[task.priority] || 0) + 1;

      const age = Math.floor(
        (now.getTime() - new Date(task.createdAt).getTime()) / MS_PER_DAY
      );
      totalAge += age;

      if (age > oldestAge) {
        oldestAge = age;
        oldestTask = task;
      }
    }

    this.analysisResult = {
      totalTasks: this.tasks.length,
      statusDistribution: statusCounts,
      priorityDistribution: { high: priorityCounts[TaskPriority.HIGH], medium: priorityCounts[TaskPriority.MEDIUM], low: priorityCounts[TaskPriority.LOW] },
      averageAgeDays: this.tasks.length > 0 ? Math.round(totalAge / this.tasks.length) : 0,
      oldestTask: oldestTask ? { id: oldestTask.id, title: oldestTask.title, ageDays: oldestAge } : null,
      inProgressCount: statusCounts["in-progress"] || 0,
      blockedCount: statusCounts["blocked"] || 0,
    };

    return this.analysisResult;
  }

  private prioritizeTasks(
    criteria: Record<string, number>
  ): { rankedTasks: Array<{ id: string; title: string; score: number; factors: string[] }> } {
    const now = new Date();
    const { priorityWeight = DEFAULT_PRIORITY_WEIGHT, ageWeight = DEFAULT_AGE_WEIGHT, statusWeight = DEFAULT_STATUS_WEIGHT } = criteria;

    const scoredTasks = this.tasks
      .filter((t) => t.status !== "done" && t.status !== "cancelled" && t.status !== "blocked")
      .map((task) => {
        const factors: string[] = [];
        let score = 0;

        const priorityScore = (task.priority / MAX_PRIORITY) * priorityWeight;
        score += priorityScore;
        if (task.priority === TaskPriority.HIGH) factors.push("High priority");

        const ageDays = Math.floor(
          (now.getTime() - new Date(task.createdAt).getTime()) / MS_PER_DAY
        );
        const ageScore = Math.min(ageDays / AGE_NORMALIZATION_DAYS, 1) * ageWeight;
        score += ageScore;
        if (ageDays > STALE_TASK_DAYS) factors.push(`${ageDays} days old`);

        let statusScore = 0;
        if (task.status === "in-progress") {
          statusScore = STATUS_SCORE_IN_PROGRESS * statusWeight;
          factors.push("Already in progress");
        } else if (task.status === "in-review" || task.status === "qa") {
          statusScore = STATUS_SCORE_REVIEW * statusWeight;
          factors.push("Needs review/QA");
        } else if (task.status === "todo") {
          statusScore = STATUS_SCORE_TODO * statusWeight;
        }
        score += statusScore;

        return { id: task.id, title: task.title, score: Math.round(score * SCORE_ROUNDING_FACTOR) / SCORE_ROUNDING_FACTOR, factors };
      })
      .sort((a, b) => b.score - a.score);

    return { rankedTasks: scoredTasks.slice(0, MAX_RANKED_TASKS) };
  }

  private generatePlan(
    topTaskIds: string[],
    reasons: string[]
  ): { success: boolean; plan: PrioritizedTask[] } {
    const plan: PrioritizedTask[] = [];

    for (let i = 0; i < topTaskIds.length && i < MAX_PLAN_TASKS; i++) {
      const task = this.tasks.find((t) => t.id === topTaskIds[i]);
      if (task) {
        plan.push({
          id: task.id,
          title: task.title,
          reason: reasons[i] || DEFAULT_RECOMMENDATION_REASON,
          urgencyScore: MAX_PLAN_TASKS - i,
        });
      }
    }

    return { success: true, plan };
  }

  async run(tasks: TaskForAnalysis[], language?: string): Promise<DailyPlanResult> {
    this.tasks = tasks;
    this.analysisResult = null;
    if (language) this.language = language;

    const tasksJson = JSON.stringify(
      tasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority === TaskPriority.HIGH ? "high" : t.priority === TaskPriority.MEDIUM ? "medium" : "low",
        createdAt: t.createdAt,
        hasSubtasks: t.subtasksCount > 0,
      })),
      null,
      2
    );

    const userMessage = `Here are all the current tasks:\n\n${tasksJson}\n\nPlease analyze these tasks and recommend what I should work on today. Use the tools to analyze, prioritize, and generate a plan.`;

    const { context, finalResult } = await this.runLoop(userMessage);

    const planStep = context.steps.find((s) => s.action === "generate_plan");
    const plan = planStep?.result as { plan: PrioritizedTask[] } | undefined;

    return {
      recommendedTasks: plan?.plan || [],
      reasoning: typeof finalResult === "string" ? finalResult : "Analysis complete",
      steps: context.steps,
    };
  }
}
