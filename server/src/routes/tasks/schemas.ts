import { z } from "zod";
import { TaskStatus, TaskPriority, SortField, SortOrder } from "../../services/task-service";

const TITLE_MIN_LENGTH = 1;
const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;

const taskStatusEnum = z.nativeEnum(TaskStatus);
const taskPriorityEnum = z.nativeEnum(TaskPriority);

export const getTasksQuerySchema = z.object({
  status: taskStatusEnum.optional(),
  priority: z
    .string()
    .transform(Number)
    .pipe(taskPriorityEnum)
    .optional(),
  parentId: z
    .string()
    .transform((v) => (v === "null" ? null : v))
    .optional(),
  sortBy: z.nativeEnum(SortField).optional(),
  sortOrder: z.nativeEnum(SortOrder).optional(),
});

export const taskIdParamsSchema = z.object({
  id: z.string().min(1, "Task ID is required"),
});

export const createTaskBodySchema = z.object({
  title: z.string().min(TITLE_MIN_LENGTH, "Title is required").max(TITLE_MAX_LENGTH),
  description: z.string().max(DESCRIPTION_MAX_LENGTH).optional(),
  status: taskStatusEnum.optional(),
  priority: taskPriorityEnum.optional(),
  parentId: z.string().optional(),
});

export const updateTaskBodySchema = z.object({
  title: z.string().min(TITLE_MIN_LENGTH).max(TITLE_MAX_LENGTH).optional(),
  description: z.string().max(DESCRIPTION_MAX_LENGTH).optional(),
  status: taskStatusEnum.optional(),
  priority: taskPriorityEnum.optional(),
});

export const createSubtaskBodySchema = z.object({
  title: z.string().min(TITLE_MIN_LENGTH, "Title is required").max(TITLE_MAX_LENGTH),
  description: z.string().max(DESCRIPTION_MAX_LENGTH).optional(),
  status: taskStatusEnum.optional(),
  priority: taskPriorityEnum.optional(),
});
