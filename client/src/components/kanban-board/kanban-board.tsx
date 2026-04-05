"use client";

import { FC, useMemo } from "react";
import { KanbanColumn, COLUMN_COLORS, STATUS_ORDER, STATUS_TRANSLATION_KEY } from "@/components/kanban-column";
import { useI18n } from "@/lib/i18n";

import { KanbanBoardProps } from "./types";

export const KanbanBoard: FC<KanbanBoardProps> = ({
  tasks,
  isLoading = false,
  onEdit,
  onDelete,
  onStatusChange,
  onAddSubtask,
  onAddTask,
  onDecompose,
  onStatusUpdate,
  decomposingTaskId,
  generatingUpdateTaskId,
  mutatingTaskIds,
}) => {
  const { t } = useI18n();

  const columns = useMemo(() => {
    return STATUS_ORDER.map((status) => ({
      status,
      title: t.status[STATUS_TRANSLATION_KEY[status]],
      tasks: tasks.filter((task) => task.status === status),
      color: COLUMN_COLORS[status],
    }));
  }, [tasks, t]);

  return (
    <div className="flex gap-4 h-full overflow-x-auto pb-2">
      {columns.map((column) => (
        <KanbanColumn
          key={column.status}
          status={column.status}
          title={column.title}
          tasks={column.tasks}
          color={column.color}
          isLoading={isLoading}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onAddSubtask={onAddSubtask}
          onAddTask={() => onAddTask(column.status)}
          onDecompose={onDecompose}
          onStatusUpdate={onStatusUpdate}
          decomposingTaskId={decomposingTaskId}
          generatingUpdateTaskId={generatingUpdateTaskId}
          mutatingTaskIds={mutatingTaskIds}
        />
      ))}
    </div>
  );
};
