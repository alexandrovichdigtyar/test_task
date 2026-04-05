import { ChatCompletionTool } from "openai/resources/chat/completions";
import { BaseAgent } from "../base-agent";
import { SubtaskSuggestion, DecomposeResult } from "./types";

const MAX_CLARIFICATION_QUESTIONS = 3;
const MAX_SUBTASKS = 6;
const SUBTASK_TITLE_MAX_LENGTH = 100;

const SYSTEM_PROMPT = `You are a Task Decomposition Agent for an engineering team's task tracker.

Your job is to break down tasks into actionable subtasks. But first, you MUST evaluate if the task is clear enough.

Follow these steps:
1. Use evaluate_clarity tool to check if the task is well-defined
2. If unclear, use request_clarification tool to ask specific questions
3. If clear (or after clarification), use generate_subtasks tool to create subtasks

A task is UNCLEAR if:
- It's too vague (e.g., "improve performance", "fix bugs")
- Missing scope (e.g., "add feature" without specifying what)
- Ambiguous requirements
- Too broad without context

A task is CLEAR if:
- Has specific, actionable goal
- Scope is defined
- Technical approach can be determined

Generate 3-6 subtasks that are:
- Independently completable
- Specific and actionable
- Logically ordered (dependencies first)`;

const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "evaluate_clarity",
      description: "Evaluate if the task is clear enough to decompose",
      parameters: {
        type: "object",
        properties: {
          clarityScore: {
            type: "number",
            description: "Score from 1-10 (1=very unclear, 10=crystal clear)",
          },
          missingInfo: {
            type: "array",
            items: { type: "string" },
            description: "List of missing information that would help",
          },
          canProceed: {
            type: "boolean",
            description: "Whether we have enough info to generate subtasks (score >= 6)",
          },
        },
        required: ["clarityScore", "missingInfo", "canProceed"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "request_clarification",
      description: "Request clarification from user before proceeding",
      parameters: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: { type: "string" },
            description: "Specific questions to ask the user (max 3)",
          },
          reason: { type: "string", description: "Why clarification is needed" },
        },
        required: ["questions", "reason"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_subtasks",
      description: "Generate subtasks for the task",
      parameters: {
        type: "object",
        properties: {
          subtasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string", description: "Subtask title (max 80 chars)" },
                description: { type: "string", description: "Brief description" },
              },
              required: ["title"],
            },
            description: "List of 3-6 subtasks",
          },
          approach: { type: "string", description: "Brief explanation of the decomposition approach" },
        },
        required: ["subtasks", "approach"],
      },
    },
  },
];

export class DecomposeAgent extends BaseAgent {
  protected getSystemPrompt(): string {
    return SYSTEM_PROMPT;
  }

  protected getTools(): ChatCompletionTool[] {
    return TOOLS;
  }

  protected async executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case "evaluate_clarity":
        return this.evaluateClarity(args as { clarityScore: number; missingInfo: string[]; canProceed: boolean });
      case "request_clarification":
        return this.requestClarification(args as { questions: string[]; reason: string });
      case "generate_subtasks":
        return this.generateSubtasks(args as { subtasks: SubtaskSuggestion[]; approach: string });
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  private evaluateClarity(args: {
    clarityScore: number;
    missingInfo: string[];
    canProceed: boolean;
  }): { evaluated: true; clarityScore: number; canProceed: boolean } {
    return { evaluated: true, clarityScore: args.clarityScore, canProceed: args.canProceed };
  }

  private requestClarification(args: {
    questions: string[];
    reason: string;
  }): { needsClarification: true; questions: string[]; reason: string } {
    return { needsClarification: true, questions: args.questions.slice(0, MAX_CLARIFICATION_QUESTIONS), reason: args.reason };
  }

  private generateSubtasks(args: {
    subtasks: SubtaskSuggestion[];
    approach: string;
  }): { generated: true; subtasks: SubtaskSuggestion[]; approach: string } {
    return {
      generated: true,
      subtasks: args.subtasks.slice(0, MAX_SUBTASKS).map((s) => ({ title: s.title.slice(0, SUBTASK_TITLE_MAX_LENGTH), description: s.description })),
      approach: args.approach,
    };
  }

  async run(title: string, description?: string, language?: string): Promise<DecomposeResult> {
    if (language) this.language = language;

    let taskInfo = `Task Title: ${title}`;
    if (description) taskInfo += `\n\nTask Description: ${description}`;

    const userMessage = `${taskInfo}\n\nPlease analyze this task. First evaluate if it's clear enough, then either request clarification or generate subtasks.`;
    const { context } = await this.runLoop(userMessage, "Continue with the next step based on your evaluation.");

    const clarificationStep = context.steps.find((s) => s.action === "request_clarification");
    if (clarificationStep) {
      const result = clarificationStep.result as { questions: string[]; reason: string };
      return { status: "needs_clarification", clarificationQuestions: result.questions, reasoning: result.reason, steps: context.steps };
    }

    const subtasksStep = context.steps.find((s) => s.action === "generate_subtasks");
    if (subtasksStep) {
      const result = subtasksStep.result as { subtasks: SubtaskSuggestion[]; approach: string };
      return { status: "ready", subtasks: result.subtasks, reasoning: result.approach, steps: context.steps };
    }

    return { status: "ready", subtasks: [], reasoning: "Could not generate subtasks", steps: context.steps };
  }

  async runWithClarification(
    title: string,
    description: string | undefined,
    clarificationAnswers: string[],
    language?: string
  ): Promise<DecomposeResult> {
    if (language) this.language = language;

    let taskInfo = `Task Title: ${title}`;
    if (description) taskInfo += `\n\nTask Description: ${description}`;
    taskInfo += `\n\nAdditional clarification provided by user:\n${clarificationAnswers.join("\n")}`;

    const userMessage = `${taskInfo}\n\nThe user has provided clarification. Now generate the subtasks.`;
    const { context } = await this.runLoop(userMessage, "Generate the subtasks now.");

    const subtasksStep = context.steps.find((s) => s.action === "generate_subtasks");
    if (subtasksStep) {
      const result = subtasksStep.result as { subtasks: SubtaskSuggestion[]; approach: string };
      return { status: "ready", subtasks: result.subtasks, reasoning: result.approach, steps: context.steps };
    }

    return { status: "ready", subtasks: [], reasoning: "Could not generate subtasks", steps: context.steps };
  }
}
