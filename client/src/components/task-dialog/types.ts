import { Task, TaskStatus } from "@/types";

export type DialogMode = "create" | "edit" | "subtask";

export interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: DialogMode;
  task?: Task;
  parentId?: string;
  initialStatus?: TaskStatus;
}
