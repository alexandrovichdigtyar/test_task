import { TaskStatus, TaskPriority } from "@/types";
import { STATUS_TRANSLATION_KEY } from "@/components/kanban-column";
import type { translations } from "@/lib/i18n";

type PriorityKey = keyof typeof translations.en.priority;

export const PRIORITY_TRANSLATION_KEY: Record<TaskPriority, PriorityKey> = {
  [TaskPriority.LOW]: "low",
  [TaskPriority.MEDIUM]: "medium",
  [TaskPriority.HIGH]: "high",
};

export const STATUS_OPTIONS = Object.values(TaskStatus).map((status) => ({
  value: status,
  i18nKey: STATUS_TRANSLATION_KEY[status],
}));

export const PRIORITY_OPTIONS: Array<{ value: TaskPriority; i18nKey: PriorityKey }> = [
  { value: TaskPriority.HIGH, i18nKey: "high" },
  { value: TaskPriority.MEDIUM, i18nKey: "medium" },
  { value: TaskPriority.LOW, i18nKey: "low" },
];

export const DEFAULT_STATUS = TaskStatus.BACKLOG;
export const DEFAULT_PRIORITY = TaskPriority.MEDIUM;
