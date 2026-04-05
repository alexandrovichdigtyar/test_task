import { TaskPriority } from "@/types";

export interface TaskPriorityBadgeProps {
  priority: TaskPriority;
  onClick?: () => void;
}
