import { TaskStatus } from "@/types";
import type { translations } from "@/lib/i18n";

export const COLUMN_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]: "bg-gray-400",
  [TaskStatus.TODO]: "bg-slate-500",
  [TaskStatus.IN_PROGRESS]: "bg-blue-500",
  [TaskStatus.BLOCKED]: "bg-red-500",
  [TaskStatus.IN_REVIEW]: "bg-orange-500",
  [TaskStatus.QA]: "bg-yellow-500",
  [TaskStatus.DONE]: "bg-green-500",
  [TaskStatus.CANCELLED]: "bg-gray-600",
};

export const STATUS_ORDER: TaskStatus[] = [
  TaskStatus.BACKLOG,
  TaskStatus.TODO,
  TaskStatus.IN_PROGRESS,
  TaskStatus.BLOCKED,
  TaskStatus.IN_REVIEW,
  TaskStatus.QA,
  TaskStatus.DONE,
  TaskStatus.CANCELLED,
];

export const STATUS_TRANSLATION_KEY: Record<TaskStatus, keyof typeof translations.en.status> = {
  [TaskStatus.BACKLOG]: "backlog",
  [TaskStatus.TODO]: "todo",
  [TaskStatus.IN_PROGRESS]: "inProgress",
  [TaskStatus.BLOCKED]: "blocked",
  [TaskStatus.IN_REVIEW]: "inReview",
  [TaskStatus.QA]: "qa",
  [TaskStatus.DONE]: "done",
  [TaskStatus.CANCELLED]: "cancelled",
};
