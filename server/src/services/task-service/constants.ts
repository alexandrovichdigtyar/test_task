export enum TaskStatus {
  BACKLOG = "backlog",
  TODO = "todo",
  IN_PROGRESS = "in-progress",
  BLOCKED = "blocked",
  IN_REVIEW = "in-review",
  QA = "qa",
  DONE = "done",
  CANCELLED = "cancelled",
}

export enum TaskPriority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: "low",
  [TaskPriority.MEDIUM]: "medium",
  [TaskPriority.HIGH]: "high",
};

export enum SortField {
  CREATED_AT = "createdAt",
  PRIORITY = "priority",
  TITLE = "title",
}

export enum SortOrder {
  ASC = "asc",
  DESC = "desc",
}

export const TASK_DEFAULTS = {
  STATUS: TaskStatus.BACKLOG,
  PRIORITY: TaskPriority.MEDIUM,
  SORT_FIELD: SortField.CREATED_AT,
  SORT_ORDER: SortOrder.DESC,
} as const;
