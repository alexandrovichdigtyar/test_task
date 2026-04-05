import { Task, TaskStatus } from "@/types";

export interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
  onAddSubtask?: (parentId: string) => void;
  onDecompose?: (task: Task) => void;
  onStatusUpdate?: (task: Task) => void;
  isDecomposing?: boolean;
  isGeneratingUpdate?: boolean;
  isMutating?: boolean;
}
