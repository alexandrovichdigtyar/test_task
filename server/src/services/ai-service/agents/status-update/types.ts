import { AgentStep } from "../types";

export interface TaskForUpdate {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: number;
  subtasks: Array<{
    title: string;
    status: string;
  }>;
}

export interface StatusUpdateResult {
  message: string;
  tone: "formal" | "casual" | "technical";
  format: "slack" | "email" | "standup";
  steps: AgentStep[];
}
