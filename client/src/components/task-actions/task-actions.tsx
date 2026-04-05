"use client";

import { FC } from "react";
import { Sparkles, MessageSquare, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import { STATUS_ORDER, STATUS_TRANSLATION_KEY } from "@/components/kanban-column";

import { TaskActionsProps } from "./types";
import { MENU_ICON, TRIGGER_STYLES } from "./constants";

export const TaskActions: FC<TaskActionsProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onAddSubtask,
  onDecompose,
  onStatusUpdate,
  isDecomposing,
  isGeneratingUpdate,
}) => {
  const { t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={TRIGGER_STYLES}>
        {MENU_ICON}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {onEdit && (
          <DropdownMenuItem onClick={() => onEdit(task)}>
            {t.common.edit}
          </DropdownMenuItem>
        )}

        {onAddSubtask && !task.parentId && (
          <DropdownMenuItem onClick={() => onAddSubtask(task.id)}>
            {t.taskCard.addSubtask}
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {onDecompose && !task.parentId && (
          <DropdownMenuItem
            onClick={() => onDecompose(task)}
            disabled={isDecomposing}
            className="text-purple-600 focus:text-purple-700"
          >
            {isDecomposing ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            {isDecomposing ? t.ai.analyzing : t.ai.decompose}
          </DropdownMenuItem>
        )}

        {onStatusUpdate && (
          <DropdownMenuItem
            onClick={() => onStatusUpdate(task)}
            disabled={isGeneratingUpdate}
            className="text-purple-600 focus:text-purple-700"
          >
            {isGeneratingUpdate ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <MessageSquare className="h-4 w-4 mr-2" />
            )}
            {isGeneratingUpdate ? t.ai.analyzing : t.ai.statusUpdate}
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {onStatusChange && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              {t.taskCard.changeStatus}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {STATUS_ORDER.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => onStatusChange(task.id, status)}
                  disabled={task.status === status}
                >
                  {t.status[STATUS_TRANSLATION_KEY[status]]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}

        {onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={() => onDelete(task.id)}
            >
              {t.common.delete}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
