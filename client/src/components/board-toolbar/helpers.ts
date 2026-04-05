import { BoardSort, BoardSortField, BoardSortOrder } from "./types";

export const toggleSort = (current: BoardSort, field: BoardSortField): BoardSort => {
  if (current.field === field) {
    return {
      field,
      order: current.order === BoardSortOrder.ASC ? BoardSortOrder.DESC : BoardSortOrder.ASC,
    };
  }
  return { field, order: BoardSortOrder.DESC };
};
