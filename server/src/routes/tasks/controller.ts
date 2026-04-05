import { Request, Response } from "express";
import { taskService, TASK_DEFAULTS } from "../../services/task-service";
import type { TaskFilters, TaskSort } from "../../services/task-service";
import { HttpStatus, NotFoundError } from "../../common";
import type { z } from "zod";
import type {
  getTasksQuerySchema,
  createTaskBodySchema,
  updateTaskBodySchema,
  createSubtaskBodySchema,
} from "./schemas";

type GetTasksQuery = z.infer<typeof getTasksQuerySchema>;
type CreateTaskBody = z.infer<typeof createTaskBodySchema>;
type UpdateTaskBody = z.infer<typeof updateTaskBodySchema>;
type CreateSubtaskBody = z.infer<typeof createSubtaskBodySchema>;

export const taskController = {
  async getAll(_req: Request, res: Response) {
    const { status, priority, parentId, sortBy, sortOrder } =
      (res.locals.query ?? {}) as GetTasksQuery;

    const filters: TaskFilters = { status, priority, parentId };

    const sort: TaskSort | undefined = sortBy
      ? { field: sortBy, order: sortOrder || TASK_DEFAULTS.SORT_ORDER }
      : undefined;

    const tasks = await taskService.getAll(filters, sort);
    res.json(tasks);
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    const task = await taskService.getById(req.params.id);
    if (!task) {
      throw new NotFoundError("Task not found");
    }
    res.json(task);
  },

  async create(req: Request, res: Response) {
    const body = req.body as CreateTaskBody;
    const task = await taskService.create(body);
    res.status(HttpStatus.CREATED).json(task);
  },

  async update(req: Request<{ id: string }>, res: Response) {
    const body = req.body as UpdateTaskBody;
    const task = await taskService.update(req.params.id, body);
    res.json(task);
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    await taskService.delete(req.params.id);
    res.status(HttpStatus.NO_CONTENT).send();
  },

  async createSubtask(req: Request<{ id: string }>, res: Response) {
    const body = req.body as CreateSubtaskBody;
    const subtask = await taskService.createSubtask(req.params.id, body);
    res.status(HttpStatus.CREATED).json(subtask);
  },
};
