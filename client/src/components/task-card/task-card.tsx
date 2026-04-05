"use client";

import { FC } from "react";
import { Loader2 } from "lucide-react";
import { TaskStatusBadge } from "@/components/task-status-badge";
import { TaskPriorityBadge } from "@/components/task-priority-badge";
import { TaskActions } from "@/components/task-actions";
import { useI18n } from "@/lib/i18n";

import { TaskCardProps } from "./types";
import { formatTaskDate } from "./helpers";

export const TaskCard: FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onAddSubtask,
  onDecompose,
  onStatusUpdate,
  isDecomposing,
  isGeneratingUpdate,
  isMutating,
}) => {
  const { t } = useI18n();
  const subtasksCount = task.subtasks?.length ?? 0;
  const formattedDate = formatTaskDate(task.createdAt);

  return (
    <div className="group relative rounded-xl border bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/20 hover:-translate-y-0.5">
      {isMutating && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-background/60 backdrop-blur-[1px]">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      )}

      <div className="absolute left-0 top-4 bottom-4 w-1 rounded-full bg-gradient-to-b from-primary/60 to-primary/20" />

      <div className="flex items-start justify-between gap-2 pl-3">
        <h3 className="font-semibold text-foreground leading-tight line-clamp-2">
          {task.title}
        </h3>
        <TaskActions
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onAddSubtask={onAddSubtask}
          onDecompose={onDecompose}
          onStatusUpdate={onStatusUpdate}
          isDecomposing={isDecomposing}
          isGeneratingUpdate={isGeneratingUpdate}
        />
      </div>

      {task.description && (
        <p className="mt-2 pl-3 text-sm text-muted-foreground line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="mt-4 pl-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
        </div>
        <span className="text-xs text-muted-foreground">{formattedDate}</span>
      </div>

      {subtasksCount > 0 && (
        <div className="mt-3 pl-3 pt-3 border-t">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <span>
              {subtasksCount} {t.taskCard.subtasks}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
