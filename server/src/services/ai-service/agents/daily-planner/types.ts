import { AgentStep } from "../types";

export interface TaskForAnalysis {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: number;
  createdAt: string;
  subtasksCount: number;
}

export interface PrioritizedTask {
  id: string;
  title: string;
  reason: string;
  urgencyScore: number;
}

export interface DailyPlanResult {
  recommendedTasks: PrioritizedTask[];
  reasoning: string;
  steps: AgentStep[];
}
