import { TaskPriority } from "@/types";

export const PRIORITY_FILTER_OPTIONS = [
  {
    value: TaskPriority.HIGH,
    i18nKey: "high" as const,
    color: "text-red-600 border-red-200 hover:bg-red-50",
  },
  {
    value: TaskPriority.MEDIUM,
    i18nKey: "medium" as const,
    color: "text-yellow-600 border-yellow-200 hover:bg-yellow-50",
  },
  {
    value: TaskPriority.LOW,
    i18nKey: "low" as const,
    color: "text-green-600 border-green-200 hover:bg-green-50",
  },
];
