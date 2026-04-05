"use client";

import { FC } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TaskForm } from "@/components/task-form";
import { useCreateTask, useUpdateTask, useCreateSubtask } from "@/hooks";
import { CreateTaskInput, UpdateTaskInput } from "@/types";
import { useI18n } from "@/lib/i18n";

import { TaskDialogProps, DialogMode } from "./types";

export const TaskDialog: FC<TaskDialogProps> = ({
  open,
  onOpenChange,
  mode,
  task,
  parentId,
  initialStatus,
}) => {
  const { t } = useI18n();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const createSubtask = useCreateSubtask();

  const isLoading = createTask.isPending || updateTask.isPending || createSubtask.isPending;

  const titles: Record<DialogMode, string> = {
    create: t.taskDialog.createTitle,
    edit: t.taskDialog.editTitle,
    subtask: t.taskDialog.subtaskTitle,
  };

  const descriptions: Record<DialogMode, string> = {
    create: t.taskDialog.createDescription,
    edit: t.taskDialog.editDescription,
    subtask: t.taskDialog.subtaskDescription,
  };

  const handleSubmit = (data: CreateTaskInput | UpdateTaskInput) => {
    const onSuccess = () => onOpenChange(false);

    if (mode === "edit" && task) {
      updateTask.mutate({ id: task.id, input: data as UpdateTaskInput }, { onSuccess });
    } else if (mode === "subtask" && parentId) {
      createSubtask.mutate({ parentId, input: data as CreateTaskInput }, { onSuccess });
    } else {
      createTask.mutate(data as CreateTaskInput, { onSuccess });
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{titles[mode]}</DialogTitle>
          <DialogDescription>{descriptions[mode]}</DialogDescription>
        </DialogHeader>
        <TaskForm
          task={mode === "edit" ? task : undefined}
          parentId={mode === "subtask" ? parentId : undefined}
          initialStatus={mode === "create" ? initialStatus : undefined}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
};
