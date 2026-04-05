import { TaskStatus } from "@/types";

export const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  [TaskStatus.TODO]: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  [TaskStatus.IN_PROGRESS]: "bg-blue-100 text-blue-700 hover:bg-blue-200",
  [TaskStatus.BLOCKED]: "bg-red-100 text-red-700 hover:bg-red-200",
  [TaskStatus.IN_REVIEW]: "bg-orange-100 text-orange-700 hover:bg-orange-200",
  [TaskStatus.QA]: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
  [TaskStatus.DONE]: "bg-green-100 text-green-700 hover:bg-green-200",
  [TaskStatus.CANCELLED]: "bg-gray-200 text-gray-600 hover:bg-gray-300",
};
