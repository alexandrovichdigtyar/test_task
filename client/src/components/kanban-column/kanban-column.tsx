"use client";

import { FC } from "react";
import { TaskCard } from "@/components/task-card";
import { TaskCardSkeleton } from "@/components/skeleton";
import { useI18n } from "@/lib/i18n";

import { KanbanColumnProps } from "./types";

const SKELETON_COUNT = 2;

export const KanbanColumn: FC<KanbanColumnProps> = ({
  title,
  tasks,
  color,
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

  return (
    <div className="flex flex-col min-w-[280px] w-[280px] h-full shrink-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${color}`} />
          <h3 className="font-medium text-sm">{title}</h3>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title={t.header.newTask}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-muted/30 rounded-xl">
        {isLoading ? (
          <TaskCardSkeleton count={SKELETON_COUNT} />
        ) : !tasks.length ? (
          <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
            {t.emptyState.title}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              onAddSubtask={onAddSubtask}
              onDecompose={onDecompose}
              onStatusUpdate={onStatusUpdate}
              isDecomposing={decomposingTaskId === task.id}
              isGeneratingUpdate={generatingUpdateTaskId === task.id}
              isMutating={mutatingTaskIds?.has(task.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
