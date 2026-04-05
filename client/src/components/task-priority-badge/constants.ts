import { TaskPriority } from "@/types";

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  [TaskPriority.MEDIUM]: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
  [TaskPriority.HIGH]: "bg-red-100 text-red-700 hover:bg-red-200",
};
