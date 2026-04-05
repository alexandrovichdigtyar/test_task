import { z } from "zod";

export const dailyPlanBodySchema = z.object({
  tasks: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string().nullable(),
        status: z.string(),
        priority: z.number(),
        createdAt: z.string(),
        subtasksCount: z.number(),
      })
    )
    .min(1, "At least one task is required"),
  language: z.string().optional(),
});

export const decomposeBodySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  language: z.string().optional(),
});

export const decomposeWithClarificationBodySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  clarificationAnswers: z.array(z.string()).min(1, "At least one answer is required"),
  language: z.string().optional(),
});

export const statusUpdateBodySchema = z.object({
  task: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    status: z.string(),
    priority: z.number(),
    subtasks: z.array(
      z.object({
        title: z.string(),
        status: z.string(),
      })
    ),
  }),
  language: z.string().optional(),
});

export const sprintRetroBodySchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      status: z.string(),
      priority: z.number(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
  dateFrom: z.string().min(1, "dateFrom is required"),
  dateTo: z.string().min(1, "dateTo is required"),
  language: z.string().optional(),
});
