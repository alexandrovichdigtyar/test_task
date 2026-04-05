import { TaskStatus } from "@/types";

export interface TaskStatusBadgeProps {
  status: TaskStatus;
  onClick?: () => void;
}
