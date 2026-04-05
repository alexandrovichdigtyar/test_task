import { apiClient } from "./client";
import { Task } from "@/types";

const AI_ENDPOINT = "/api/ai";

export interface AgentStep {
  step: number;
  action: string;
  reasoning: string;
  result?: unknown;
}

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

export interface DecomposeInput {
  title: string;
  description?: string;
}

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

export interface DecomposeWithClarificationInput {
  title: string;
  description?: string;
  clarificationAnswers: string[];
}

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

export interface SprintRetroInput {
  tasks: Task[];
  dateFrom: string;
  dateTo: string;
}

export interface MetricsSummary {
  totalTasks: number;
  statusDistribution: Record<string, number>;
  priorityDistribution: Record<string, number>;
  averageAgeDays: number;
  cancelledRate: number;
  completionRate: number;
  blockedCount: number;
  inProgressLongRunning: Array<{ id: string; title: string; daysInProgress: number }>;
}

export interface DetectedPattern {
  type: "warning" | "positive" | "info";
  title: string;
  detail: string;
}

export interface SprintRetroResult {
  period: { from: string; to: string };
  metrics: MetricsSummary;
  patterns: DetectedPattern[];
  summary: string;
  recommendations: string[];
  steps: AgentStep[];
}

export interface DailyPlanInput {
  tasks: Task[];
  language: string;
}

export interface StatusUpdateInput {
  task: Task;
  language: string;
}

export const aiApi = {
  getDailyPlan: async (input: DailyPlanInput): Promise<DailyPlanResult> => {
    const tasksForAnalysis: TaskForAnalysis[] = input.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      createdAt: t.createdAt,
      subtasksCount: t.subtasks?.length ?? 0,
    }));

    const { data } = await apiClient.post<DailyPlanResult>(
      `${AI_ENDPOINT}/daily-plan`,
      { tasks: tasksForAnalysis, language: input.language }
    );
    return data;
  },

  decompose: async (input: DecomposeInput & { language: string }): Promise<DecomposeResult> => {
    const { data } = await apiClient.post<DecomposeResult>(
      `${AI_ENDPOINT}/decompose`,
      input
    );
    return data;
  },

  decomposeWithClarification: async (
    input: DecomposeWithClarificationInput & { language: string }
  ): Promise<DecomposeResult> => {
    const { data } = await apiClient.post<DecomposeResult>(
      `${AI_ENDPOINT}/decompose/clarify`,
      input
    );
    return data;
  },

  getSprintRetro: async (input: SprintRetroInput & { language: string }): Promise<SprintRetroResult> => {
    const tasksPayload = input.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));

    const { data } = await apiClient.post<SprintRetroResult>(
      `${AI_ENDPOINT}/sprint-retro`,
      { tasks: tasksPayload, dateFrom: input.dateFrom, dateTo: input.dateTo, language: input.language }
    );
    return data;
  },

  generateStatusUpdate: async (input: StatusUpdateInput): Promise<StatusUpdateResult> => {
    const taskForUpdate: TaskForUpdate = {
      id: input.task.id,
      title: input.task.title,
      description: input.task.description,
      status: input.task.status,
      priority: input.task.priority,
      subtasks: input.task.subtasks?.map((s) => ({
        title: s.title,
        status: s.status,
      })) ?? [],
    };

    const { data } = await apiClient.post<StatusUpdateResult>(
      `${AI_ENDPOINT}/status-update`,
      { task: taskForUpdate, language: input.language }
    );
    return data;
  },
};
