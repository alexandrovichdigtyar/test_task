import { Prisma, Task } from "@prisma/client";
import { TaskStatus, TaskPriority, SortField, SortOrder } from "./constants";

export interface TaskBase {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export interface CreateTaskInput extends TaskBase {
  parentId?: string;
}

export type UpdateTaskInput = Partial<TaskBase>;

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  parentId?: string | null;
}

export interface TaskSort {
  field: SortField;
  order: SortOrder;
}

export type TaskWhereInput = Prisma.TaskWhereInput;
export type TaskOrderByInput = Prisma.TaskOrderByWithRelationInput;

export type TaskWithSubtasks = Task & { subtasks: Task[] };
export type TaskWithRelations = Task & { subtasks: Task[]; parent: Task | null };

export interface ITaskService {
  getAll(filters?: TaskFilters, sort?: TaskSort): Promise<TaskWithSubtasks[]>;
  getById(id: string): Promise<TaskWithRelations | null>;
  create(data: CreateTaskInput): Promise<TaskWithSubtasks>;
  update(id: string, data: UpdateTaskInput): Promise<TaskWithSubtasks>;
  delete(id: string): Promise<Task>;
  createSubtask(parentId: string, data: CreateTaskInput): Promise<Task>;
}
