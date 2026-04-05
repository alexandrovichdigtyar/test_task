import { Task, TaskStatus } from "@/types";

export interface KanbanBoardProps {
  tasks: Task[];
  isLoading?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAddSubtask: (parentId: string) => void;
  onAddTask: (status?: TaskStatus) => void;
  onDecompose: (task: Task) => void;
  onStatusUpdate: (task: Task) => void;
  decomposingTaskId?: string | null;
  generatingUpdateTaskId?: string | null;
  mutatingTaskIds?: Set<string>;
}
