import { ChatCompletionTool } from "openai/resources/chat/completions";
import { BaseAgent } from "../base-agent";
import { TaskForUpdate, StatusUpdateResult } from "./types";
import { TaskPriority } from "../../../task-service";

const SYSTEM_PROMPT = `You are a Status Update Generator Agent for an engineering team.

Your job is to create clear, concise status updates in Slack-style format.

Follow these steps:
1. Use analyze_progress tool to understand task completion state
2. Use determine_tone tool to decide the appropriate communication style
3. Use generate_message tool to create the final update

The update should:
- Be concise (2-4 sentences max)
- Include progress percentage if applicable
- Mention blockers if any
- Be appropriate for async team communication
- Use emojis sparingly but effectively for Slack`;

const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "analyze_progress",
      description: "Analyze the current progress of the task",
      parameters: {
        type: "object",
        properties: {
          completionPercentage: { type: "number", description: "Estimated completion percentage (0-100)" },
          completedItems: { type: "array", items: { type: "string" }, description: "List of completed subtasks or milestones" },
          remainingItems: { type: "array", items: { type: "string" }, description: "List of remaining work" },
          blockers: { type: "array", items: { type: "string" }, description: "Any blockers or issues" },
        },
        required: ["completionPercentage", "completedItems", "remainingItems", "blockers"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "determine_tone",
      description: "Determine the appropriate tone for the update",
      parameters: {
        type: "object",
        properties: {
          tone: { type: "string", enum: ["formal", "casual", "technical"], description: "The tone to use" },
          reasoning: { type: "string", description: "Why this tone is appropriate" },
        },
        required: ["tone", "reasoning"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_message",
      description: "Generate the final status update message",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string", description: "The status update message (Slack-style, 2-4 sentences)" },
          format: { type: "string", enum: ["slack", "email", "standup"], description: "The format of the message" },
        },
        required: ["message", "format"],
      },
    },
  },
];

export class StatusUpdateAgent extends BaseAgent {
  protected getSystemPrompt(): string {
    return SYSTEM_PROMPT;
  }

  protected getTools(): ChatCompletionTool[] {
    return TOOLS;
  }

  protected async executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    switch (name) {
      case "analyze_progress":
        return { analyzed: true, ...args };
      case "determine_tone":
        return { determined: true, ...args };
      case "generate_message":
        return { generated: true, ...args };
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async run(task: TaskForUpdate, language?: string): Promise<StatusUpdateResult> {
    if (language) this.language = language;

    const subtasksInfo = task.subtasks.length > 0
      ? `\n\nSubtasks:\n${task.subtasks.map((s) => `- [${s.status}] ${s.title}`).join("\n")}`
      : "";

    const taskInfo = `Task: ${task.title}
Status: ${task.status}
Priority: ${task.priority === TaskPriority.HIGH ? "High" : task.priority === TaskPriority.MEDIUM ? "Medium" : "Low"}
Description: ${task.description || "No description"}${subtasksInfo}`;

    const userMessage = `${taskInfo}\n\nGenerate a Slack-style status update for this task. First analyze progress, then determine the appropriate tone, then generate the message.`;

    const { context } = await this.runLoop(userMessage, "Continue to the next step.");

    let tone: StatusUpdateResult["tone"] = "casual";
    let format: StatusUpdateResult["format"] = "slack";

    const toneStep = context.steps.find((s) => s.action === "determine_tone");
    if (toneStep) {
      tone = (toneStep.result as { tone: StatusUpdateResult["tone"] }).tone;
    }

    const messageStep = context.steps.find((s) => s.action === "generate_message");
    if (messageStep) {
      const result = messageStep.result as { message: string; format: StatusUpdateResult["format"] };
      return { message: result.message, tone, format: result.format, steps: context.steps };
    }

    return { message: `Working on: ${task.title}`, tone, format, steps: context.steps };
  }
}
