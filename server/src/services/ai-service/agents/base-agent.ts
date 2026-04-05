import OpenAI from "openai";
import { ChatCompletionMessageParam, ChatCompletionTool } from "openai/resources/chat/completions";
import { AgentStep } from "./types";

export interface AgentContext {
  steps: AgentStep[];
  messages: ChatCompletionMessageParam[];
}

interface FunctionToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_MAX_STEPS = 5;
const DEFAULT_TEMPERATURE = 0.3;
const DEFAULT_LANGUAGE = "en";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  ua: "Ukrainian",
};

export abstract class BaseAgent {
  protected model = DEFAULT_MODEL;
  protected maxSteps = DEFAULT_MAX_STEPS;
  protected language = DEFAULT_LANGUAGE;

  constructor(protected readonly openai: OpenAI) {}

  protected abstract getSystemPrompt(): string;
  protected abstract getTools(): ChatCompletionTool[];
  protected abstract executeTool(name: string, args: Record<string, unknown>): Promise<unknown>;

  private getFullSystemPrompt(): string {
    const base = this.getSystemPrompt();
    const langName = LANGUAGE_NAMES[this.language] || this.language;
    return `${base}\n\nIMPORTANT: You MUST respond in ${langName}. All text output — reasoning, recommendations, summaries, questions, subtask titles and descriptions — must be in ${langName}.`;
  }

  protected async runLoop(
    userMessage: string,
    continueMessage = "Continue with the next step."
  ): Promise<{ context: AgentContext; finalResult: unknown }> {
    const context: AgentContext = { steps: [], messages: [] };
    let done = false;
    let finalResult: unknown;
    let iterations = 0;

    while (!done && iterations < this.maxSteps) {
      iterations++;
      const stepResult = await this.executeStep(
        context,
        iterations === 1 ? userMessage : continueMessage
      );
      done = stepResult.done;
      finalResult = stepResult.result;
    }

    return { context, finalResult };
  }

  private async executeStep(
    context: AgentContext,
    userMessage: string
  ): Promise<{ done: boolean; result?: unknown }> {
    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: this.getFullSystemPrompt() },
      ...context.messages,
      { role: "user", content: userMessage },
    ];

    const tools = this.getTools();
    const response = await this.openai.chat.completions.create({
      model: this.model,
      messages,
      tools: tools.length > 0 ? tools : undefined,
      temperature: DEFAULT_TEMPERATURE,
    });

    const message = response.choices[0].message;

    context.messages.push({ role: "user", content: userMessage });
    context.messages.push(message);

    if (message.tool_calls && message.tool_calls.length > 0) {
      const functionCalls = message.tool_calls.filter(
        (tc): tc is FunctionToolCall => tc.type === "function"
      );
      if (functionCalls.length > 0) {
        const toolResults = await this.handleToolCalls(functionCalls, context);
        return { done: false, result: toolResults };
      }
    }

    return { done: true, result: message.content };
  }

  private async handleToolCalls(
    toolCalls: FunctionToolCall[],
    context: AgentContext
  ): Promise<unknown[]> {
    const results: unknown[] = [];

    for (const toolCall of toolCalls) {
      const result = await this.executeTool(
        toolCall.function.name,
        JSON.parse(toolCall.function.arguments)
      );
      results.push(result);

      context.messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });

      context.steps.push({
        step: context.steps.length + 1,
        action: toolCall.function.name,
        reasoning: `Executing tool: ${toolCall.function.name}`,
        result,
      });
    }

    return results;
  }
}
