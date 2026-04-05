import { TASK_DEFAULTS, SortField } from "./constants";
import { TaskFilters, TaskSort, TaskWhereInput, TaskOrderByInput } from "./interfaces";

export const getWhereClause = (filters?: TaskFilters): TaskWhereInput => {
  if (!filters) return {};

  const where: TaskWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.priority !== undefined) {
    where.priority = filters.priority;
  }

  if (filters.parentId !== undefined) {
    where.parentId = filters.parentId;
  }

  return where;
};

export const getOrderByClause = (sort?: TaskSort): TaskOrderByInput => {
  const orderBy: TaskOrderByInput = {};

  const field = sort?.field ?? TASK_DEFAULTS.SORT_FIELD;
  const order = sort?.order ?? TASK_DEFAULTS.SORT_ORDER;

  if (field === SortField.CREATED_AT) {
    orderBy.createdAt = order;
  }

  if (field === SortField.PRIORITY) {
    orderBy.priority = order;
  }

  if (field === SortField.TITLE) {
    orderBy.title = order;
  }

  return orderBy;
};
