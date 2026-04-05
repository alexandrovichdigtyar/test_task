import { ChatCompletionTool } from "openai/resources/chat/completions";
import { BaseAgent } from "../base-agent";
import { TaskSnapshot, MetricsSummary, DetectedPattern, SprintRetroResult } from "./types";
import { TaskPriority } from "../../../task-service";

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const LONG_RUNNING_MIN_DAYS = 3;
const RATE_ROUNDING_FACTOR = 100;
const PERCENT_MULTIPLIER = 100;
const DEFAULT_CANCELLED_RATE_WARNING = 0.25;
const DEFAULT_LONG_RUNNING_DAYS = 5;
const DEFAULT_BLOCKED_RATIO_WARNING = 0.15;
const COMPLETION_RATE_POSITIVE = 0.5;
const COMPLETION_RATE_LOW = 0.2;
const MIN_TASKS_FOR_LOW_COMPLETION = 3;
const HIGH_PRIORITY_COMPLETION_POSITIVE = 0.6;
const MIN_HIGH_PRIORITY_FOR_STALL = 2;
const MIN_COMPLETED_FOR_PRIORITY_CHECK = 3;
const LOW_PRIORITY_DOMINANCE_RATIO = 0.7;

const SYSTEM_PROMPT = `You are a Sprint Retrospective Agent for an engineering team's task tracker.

Your job is to analyze all tasks within a given date range and produce an insightful retrospective report with metrics, detected patterns, and actionable recommendations.

You MUST follow these steps in order:
1. Use gather_metrics to compute numerical statistics about the tasks
2. Use detect_patterns to identify noteworthy trends (both problems and achievements)
3. Use generate_report to produce the final structured report with a summary and recommendations

When detecting patterns, consider:
- High cancellation rate (>25%) signals poor task definition or scope changes
- Tasks stuck in-progress for >5 days may need help or decomposition
- High blocked-to-active ratio suggests dependency or process issues
- Completion of many high-priority tasks is a positive signal
- Imbalance between created vs. completed tasks signals capacity issues

Your recommendations should be specific and actionable, not generic. Reference the actual numbers.`;

const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "gather_metrics",
      description:
        "Compute statistics: status distribution, priority distribution, average age, completion rate, cancellation rate, long-running in-progress tasks",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "detect_patterns",
      description:
        "Analyze metrics to identify noteworthy patterns — warnings, positive signals, and informational observations",
      parameters: {
        type: "object",
        properties: {
          thresholds: {
            type: "object",
            description: "Thresholds for pattern detection",
            properties: {
              cancelledRateWarning: { type: "number", description: "Cancellation rate threshold for warning (0-1)" },
              longRunningDays: { type: "number", description: "Days in-progress before considering long-running" },
              blockedRatioWarning: { type: "number", description: "Blocked / active ratio threshold for warning (0-1)" },
            },
          },
        },
        required: ["thresholds"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_report",
      description: "Generate the final retrospective report with summary text and actionable recommendations",
      parameters: {
        type: "object",
        properties: {
          summary: { type: "string", description: "2-4 sentence executive summary of the period" },
          recommendations: { type: "array", items: { type: "string" }, description: "3-5 specific, actionable recommendations" },
        },
        required: ["summary", "recommendations"],
      },
    },
  },
];

export class SprintRetroAgent extends BaseAgent {
  private tasks: TaskSnapshot[] = [];
  private dateTo!: Date;
  private computedMetrics: MetricsSummary | null = null;
  private detectedPatterns: DetectedPattern[] = [];
  private _summary = "";
  private _recommendations: string[] = [];

  protected getSystemPrompt(): string {
    return SYSTEM_PROMPT;
  }

  protected getTools(): ChatCompletionTool[] {
    return TOOLS;
  }

  protected async executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case "gather_metrics":
        return this.gatherMetrics();
      case "detect_patterns":
        return this.detectPatterns(args.thresholds as Record<string, number> | undefined);
      case "generate_report":
        return this.generateReport(args.summary as string, args.recommendations as string[]);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  private gatherMetrics(): MetricsSummary {
    const now = this.dateTo;
    const statusDist: Record<string, number> = {};
    const priorityDist: Record<string, number> = { high: 0, medium: 0, low: 0 };
    let totalAge = 0;
    const inProgressLong: MetricsSummary["inProgressLongRunning"] = [];

    for (const task of this.tasks) {
      statusDist[task.status] = (statusDist[task.status] || 0) + 1;

      const pLabel = task.priority === TaskPriority.HIGH ? "high" : task.priority === TaskPriority.MEDIUM ? "medium" : "low";
      priorityDist[pLabel]++;

      const ageDays = Math.floor(
        (now.getTime() - new Date(task.createdAt).getTime()) / MS_PER_DAY
      );
      totalAge += ageDays;

      if (task.status === "in-progress") {
        const daysInProgress = Math.floor(
          (now.getTime() - new Date(task.updatedAt).getTime()) / MS_PER_DAY
        );
        if (daysInProgress >= LONG_RUNNING_MIN_DAYS) {
          inProgressLong.push({ id: task.id, title: task.title, daysInProgress });
        }
      }
    }

    const total = this.tasks.length || 1;
    const doneCount = statusDist["done"] || 0;
    const cancelledCount = statusDist["cancelled"] || 0;

    this.computedMetrics = {
      totalTasks: this.tasks.length,
      statusDistribution: statusDist,
      priorityDistribution: priorityDist,
      averageAgeDays: this.tasks.length > 0 ? Math.round(totalAge / total) : 0,
      cancelledRate: Math.round((cancelledCount / total) * RATE_ROUNDING_FACTOR) / RATE_ROUNDING_FACTOR,
      completionRate: Math.round((doneCount / total) * RATE_ROUNDING_FACTOR) / RATE_ROUNDING_FACTOR,
      blockedCount: statusDist["blocked"] || 0,
      inProgressLongRunning: inProgressLong.sort((a, b) => b.daysInProgress - a.daysInProgress),
    };

    return this.computedMetrics;
  }

  private detectPatterns(thresholds?: Record<string, number>): { patterns: DetectedPattern[] } {
    if (!this.computedMetrics) this.gatherMetrics();
    const m = this.computedMetrics!;
    const patterns: DetectedPattern[] = [];

    const cancelThreshold = thresholds?.cancelledRateWarning ?? DEFAULT_CANCELLED_RATE_WARNING;
    const longRunDays = thresholds?.longRunningDays ?? DEFAULT_LONG_RUNNING_DAYS;
    const blockedThreshold = thresholds?.blockedRatioWarning ?? DEFAULT_BLOCKED_RATIO_WARNING;

    if (m.cancelledRate > cancelThreshold) {
      patterns.push({
        type: "warning",
        title: "High cancellation rate",
        detail: `${Math.round(m.cancelledRate * PERCENT_MULTIPLIER)}% of tasks were cancelled. This may indicate unclear requirements or frequent scope changes.`,
      });
    }

    if (m.completionRate > COMPLETION_RATE_POSITIVE) {
      patterns.push({
        type: "positive",
        title: "Strong completion rate",
        detail: `${Math.round(m.completionRate * PERCENT_MULTIPLIER)}% of tasks were completed — good throughput for the period.`,
      });
    } else if (m.completionRate < COMPLETION_RATE_LOW && m.totalTasks > MIN_TASKS_FOR_LOW_COMPLETION) {
      patterns.push({
        type: "warning",
        title: "Low completion rate",
        detail: `Only ${Math.round(m.completionRate * PERCENT_MULTIPLIER)}% of tasks were completed. The team may be overloaded or tasks need decomposition.`,
      });
    }

    const longRunning = m.inProgressLongRunning.filter((t) => t.daysInProgress >= longRunDays);
    if (longRunning.length > 0) {
      patterns.push({
        type: "warning",
        title: "Long-running tasks",
        detail: `${longRunning.length} task(s) in progress for ${longRunDays}+ days: ${longRunning.map((t) => `"${t.title}" (${t.daysInProgress}d)`).join(", ")}.`,
      });
    }

    const activeCount = m.totalTasks - (m.statusDistribution["done"] || 0) - (m.statusDistribution["cancelled"] || 0);
    const blockedRatio = activeCount > 0 ? m.blockedCount / activeCount : 0;
    if (blockedRatio > blockedThreshold) {
      patterns.push({
        type: "warning",
        title: "High blocked ratio",
        detail: `${Math.round(blockedRatio * PERCENT_MULTIPLIER)}% of active tasks are blocked. There may be dependency or process bottlenecks.`,
      });
    }

    const highPriDone = this.tasks.filter((t) => t.priority === TaskPriority.HIGH && t.status === "done").length;
    const highPriTotal = this.tasks.filter((t) => t.priority === TaskPriority.HIGH).length;
    if (highPriTotal > 0 && highPriDone / highPriTotal > HIGH_PRIORITY_COMPLETION_POSITIVE) {
      patterns.push({
        type: "positive",
        title: "High-priority focus",
        detail: `${highPriDone}/${highPriTotal} high-priority tasks completed — the team is addressing critical work effectively.`,
      });
    } else if (highPriTotal > MIN_HIGH_PRIORITY_FOR_STALL && highPriDone === 0) {
      patterns.push({
        type: "warning",
        title: "High-priority tasks stalled",
        detail: `None of the ${highPriTotal} high-priority tasks were completed during this period.`,
      });
    }

    const lowPriDone = this.tasks.filter((t) => t.priority === TaskPriority.LOW && t.status === "done").length;
    const totalDone = m.statusDistribution["done"] || 0;
    if (totalDone > MIN_COMPLETED_FOR_PRIORITY_CHECK && lowPriDone / totalDone > LOW_PRIORITY_DOMINANCE_RATIO) {
      patterns.push({
        type: "info",
        title: "Mostly low-priority completions",
        detail: `${Math.round((lowPriDone / totalDone) * PERCENT_MULTIPLIER)}% of completed tasks were low priority — consider reprioritizing.`,
      });
    }

    if (m.totalTasks === 0) {
      patterns.push({ type: "info", title: "No tasks in period", detail: "No tasks were found in the selected date range." });
    }

    this.detectedPatterns = patterns;
    return { patterns };
  }

  private generateReport(summary: string, recommendations: string[]): { success: boolean } {
    this._summary = summary;
    this._recommendations = recommendations;
    return { success: true };
  }

  async run(tasks: TaskSnapshot[], dateFrom: string, dateTo: string, language?: string): Promise<SprintRetroResult> {
    this.tasks = tasks;
    this.dateTo = new Date(dateTo);
    this.computedMetrics = null;
    this.detectedPatterns = [];
    this._summary = "";
    this._recommendations = [];
    if (language) this.language = language;

    const tasksJson = JSON.stringify(
      tasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority === TaskPriority.HIGH ? "high" : t.priority === TaskPriority.MEDIUM ? "medium" : "low",
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
      null,
      2
    );

    const userMessage = `Analyze these ${tasks.length} tasks from ${dateFrom} to ${dateTo}:\n\n${tasksJson}\n\nPlease gather metrics, detect patterns, and generate a retrospective report. Use all three tools in sequence.`;

    const { context, finalResult } = await this.runLoop(userMessage);

    return {
      period: { from: dateFrom, to: dateTo },
      metrics: this.computedMetrics ?? this.gatherMetrics(),
      patterns: this.detectedPatterns,
      summary: this._summary || (typeof finalResult === "string" ? finalResult : "Analysis complete"),
      recommendations: this._recommendations,
      steps: context.steps,
    };
  }
}
