import { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from "@/types";

export interface TaskFormProps {
  task?: Task;
  parentId?: string;
  initialStatus?: TaskStatus;
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export interface FormErrors {
  title?: string;
  description?: string;
}
