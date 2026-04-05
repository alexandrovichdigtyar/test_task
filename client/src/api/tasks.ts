import { apiClient } from "./client";
import { Task, CreateTaskInput, UpdateTaskInput } from "@/types";

const TASKS_ENDPOINT = "/api/tasks";
const SUBTASKS_PATH = "subtasks";

export type TasksParams = Record<string, string | undefined>;

export const tasksApi = {
  getAll: async (params?: TasksParams): Promise<Task[]> => {
    const { data } = await apiClient.get<Task[]>(TASKS_ENDPOINT, { params });
    return data;
  },

  getById: async (id: string): Promise<Task> => {
    const { data } = await apiClient.get<Task>(`${TASKS_ENDPOINT}/${id}`);
    return data;
  },

  create: async (input: CreateTaskInput): Promise<Task> => {
    const { data } = await apiClient.post<Task>(TASKS_ENDPOINT, input);
    return data;
  },

  update: async (id: string, input: UpdateTaskInput): Promise<Task> => {
    const { data } = await apiClient.put<Task>(`${TASKS_ENDPOINT}/${id}`, input);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${TASKS_ENDPOINT}/${id}`);
  },

  createSubtask: async (parentId: string, input: CreateTaskInput): Promise<Task> => {
    const { data } = await apiClient.post<Task>(`${TASKS_ENDPOINT}/${parentId}/${SUBTASKS_PATH}`, input);
    return data;
  },
};
