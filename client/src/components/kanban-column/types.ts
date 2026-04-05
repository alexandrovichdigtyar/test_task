import { Task, TaskStatus } from "@/types";

export interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
  isLoading?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAddSubtask: (parentId: string) => void;
  onAddTask: () => void;
  onDecompose: (task: Task) => void;
  onStatusUpdate: (task: Task) => void;
  decomposingTaskId?: string | null;
  generatingUpdateTaskId?: string | null;
  mutatingTaskIds?: Set<string>;
}
