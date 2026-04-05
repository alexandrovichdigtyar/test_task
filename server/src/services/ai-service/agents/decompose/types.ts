import { AgentStep } from "../types";

export interface SubtaskSuggestion {
  title: string;
  description?: string;
}

export interface DecomposeResult {
  status: "needs_clarification" | "ready";
  clarificationQuestions?: string[];
  subtasks?: SubtaskSuggestion[];
  reasoning: string;
  steps: AgentStep[];
}
