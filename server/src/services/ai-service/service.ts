import OpenAI from "openai";
import {
  DailyPlannerAgent,
  DecomposeAgent,
  StatusUpdateAgent,
  SprintRetroAgent,
} from "./agents";
import type { DailyPlanResult, DecomposeResult, StatusUpdateResult, SprintRetroResult } from "./agents";
import type { TaskForAnalysis } from "./agents/daily-planner/types";
import type { TaskForUpdate } from "./agents/status-update/types";

export class AIAgentService {
  private dailyPlannerAgent: DailyPlannerAgent;
  private decomposeAgent: DecomposeAgent;
  private statusUpdateAgent: StatusUpdateAgent;
  private sprintRetroAgent: SprintRetroAgent;

  constructor(openai: OpenAI) {
    this.dailyPlannerAgent = new DailyPlannerAgent(openai);
    this.decomposeAgent = new DecomposeAgent(openai);
    this.statusUpdateAgent = new StatusUpdateAgent(openai);
    this.sprintRetroAgent = new SprintRetroAgent(openai);
  }

  async getDailyPlan(tasks: TaskForAnalysis[], language?: string): Promise<DailyPlanResult> {
    return this.dailyPlannerAgent.run(tasks, language);
  }

  async decomposeTask(title: string, description?: string, language?: string): Promise<DecomposeResult> {
    return this.decomposeAgent.run(title, description, language);
  }

  async decomposeWithClarification(
    title: string,
    description: string | undefined,
    clarificationAnswers: string[],
    language?: string
  ): Promise<DecomposeResult> {
    return this.decomposeAgent.runWithClarification(title, description, clarificationAnswers, language);
  }

  async generateStatusUpdate(task: TaskForUpdate, language?: string): Promise<StatusUpdateResult> {
    return this.statusUpdateAgent.run(task, language);
  }

  async getSprintRetro(
    tasks: Array<{
      id: string;
      title: string;
      status: string;
      priority: number;
      createdAt: string;
      updatedAt: string;
    }>,
    dateFrom: string,
    dateTo: string,
    language?: string
  ): Promise<SprintRetroResult> {
    return this.sprintRetroAgent.run(tasks, dateFrom, dateTo, language);
  }
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const aiAgentService = new AIAgentService(openai);
