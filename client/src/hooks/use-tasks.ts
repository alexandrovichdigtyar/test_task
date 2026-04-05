"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi, TasksParams } from "@/api";
import {
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilters,
  TaskSort,
} from "@/types";

const TASKS_QUERY_KEY = "tasks";

const buildTasksParams = (filters?: TaskFilters, sort?: TaskSort): TasksParams => {
  const params: TasksParams = {};

  if (filters?.status) {
    params.status = filters.status;
  }

  if (filters?.priority !== undefined) {
    params.priority = String(filters.priority);
  }

  if (filters?.parentId !== undefined) {
    params.parentId = filters.parentId === null ? "null" : filters.parentId;
  }

  if (sort?.field) {
    params.sortBy = sort.field;
  }

  if (sort?.order) {
    params.sortOrder = sort.order;
  }

  return params;
};

export const useTasks = (filters?: TaskFilters, sort?: TaskSort) => {
  const params = buildTasksParams(filters, sort);

  return useQuery({
    queryKey: [TASKS_QUERY_KEY, params],
    queryFn: () => tasksApi.getAll(params),
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: [TASKS_QUERY_KEY, id],
    queryFn: () => tasksApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      tasksApi.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });
};

export const useCreateSubtask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ parentId, input }: { parentId: string; input: CreateTaskInput }) =>
      tasksApi.createSubtask(parentId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });
};
