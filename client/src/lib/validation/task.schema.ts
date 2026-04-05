import { z } from "zod";
import { TaskStatus, TaskPriority } from "@/types";

export const VALIDATION_LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 100,
  DESCRIPTION_MAX: 500,
} as const;

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(VALIDATION_LIMITS.TITLE_MIN)
    .max(VALIDATION_LIMITS.TITLE_MAX),
  description: z
    .string()
    .max(VALIDATION_LIMITS.DESCRIPTION_MAX)
    .optional()
    .or(z.literal("")),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  parentId: z.string().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export type CreateTaskSchema = z.infer<typeof createTaskSchema>;
export type UpdateTaskSchema = z.infer<typeof updateTaskSchema>;
