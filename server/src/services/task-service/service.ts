import { PrismaClient, Task } from "@prisma/client";
import { TASK_DEFAULTS } from "./constants";
import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilters,
  TaskSort,
  TaskWithSubtasks,
  TaskWithRelations,
  ITaskService,
} from "./interfaces";
import { getWhereClause, getOrderByClause } from "./helpers";

const TASK_INCLUDE = {
  subtasks: true,
} as const;

const TASK_INCLUDE_WITH_PARENT = {
  subtasks: true,
  parent: true,
} as const;

export class TaskService implements ITaskService {
  constructor(private readonly prisma: PrismaClient) {}

  async getAll(filters?: TaskFilters, sort?: TaskSort): Promise<TaskWithSubtasks[]> {
    return this.prisma.task.findMany({
      where: getWhereClause(filters),
      include: TASK_INCLUDE,
      orderBy: getOrderByClause(sort),
    });
  }

  async getById(id: string): Promise<TaskWithRelations | null> {
    return this.prisma.task.findUnique({
      where: { id },
      include: TASK_INCLUDE_WITH_PARENT,
    });
  }

  async create(data: CreateTaskInput): Promise<TaskWithSubtasks> {
    return this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status ?? TASK_DEFAULTS.STATUS,
        priority: data.priority ?? TASK_DEFAULTS.PRIORITY,
        parentId: data.parentId,
      },
      include: TASK_INCLUDE,
    });
  }

  async update(id: string, data: UpdateTaskInput): Promise<TaskWithSubtasks> {
    return this.prisma.task.update({
      where: { id },
      data,
      include: TASK_INCLUDE,
    });
  }

  async delete(id: string): Promise<Task> {
    await this.prisma.task.deleteMany({
      where: { parentId: id },
    });

    return this.prisma.task.delete({
      where: { id },
    });
  }

  async createSubtask(parentId: string, data: CreateTaskInput): Promise<Task> {
    return this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status ?? TASK_DEFAULTS.STATUS,
        priority: data.priority ?? TASK_DEFAULTS.PRIORITY,
        parentId,
      },
    });
  }
}

const prisma = new PrismaClient();
export const taskService = new TaskService(prisma);
