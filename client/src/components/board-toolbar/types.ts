import { TaskPriority } from "@/types";

export enum BoardSortField {
  PRIORITY = "priority",
  DATE = "date",
}

export enum BoardSortOrder {
  ASC = "asc",
  DESC = "desc",
}

export interface BoardSort {
  field: BoardSortField;
  order: BoardSortOrder;
}

export interface BoardToolbarProps {
  sort: BoardSort;
  onSortChange: (sort: BoardSort) => void;
  priorityFilter: TaskPriority | null;
  onPriorityFilterChange: (priority: TaskPriority | null) => void;
  totalTasks: number;
  isFetching?: boolean;
}
