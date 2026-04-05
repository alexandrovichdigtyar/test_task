import { AgentStep } from "../types";

export interface TaskSnapshot {
  id: string;
  title: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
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
