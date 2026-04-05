"use client";

import { FC, useState, FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskStatus, TaskPriority } from "@/types";
import { useI18n } from "@/lib/i18n";
import { createTaskSchema, VALIDATION_LIMITS } from "@/lib/validation";

import { STATUS_TRANSLATION_KEY } from "@/components/kanban-column";

import { TaskFormProps, FormErrors } from "./types";
import { STATUS_OPTIONS, PRIORITY_OPTIONS, PRIORITY_TRANSLATION_KEY, DEFAULT_STATUS, DEFAULT_PRIORITY } from "./constants";

export const TaskForm: FC<TaskFormProps> = ({
  task,
  parentId,
  initialStatus,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { t } = useI18n();

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? initialStatus ?? DEFAULT_STATUS);
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? DEFAULT_PRIORITY);
  const [errors, setErrors] = useState<FormErrors>({});

  const isEditing = !!task;

  const validateForm = (): boolean => {
    const result = createTaskSchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      parentId,
    });

    if (!result.success) {
      const fieldErrors: FormErrors = {};
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof FormErrors;
        if (field === "title") {
          if (err.code === "too_small") {
            fieldErrors[field] = t.validation.titleMin;
          } else if (err.code === "too_big") {
            fieldErrors[field] = t.validation.titleMax;
          } else {
            fieldErrors[field] = t.validation.titleRequired;
          }
        } else if (field === "description" && err.code === "too_big") {
          fieldErrors[field] = t.validation.descriptionMax;
        }
      });
      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const data = {
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      ...(parentId && !isEditing ? { parentId } : {}),
    };

    onSubmit(data);
  };

  const handleStatusChange = (value: string | null) => {
    if (value) {
      setStatus(value as TaskStatus);
    }
  };

  const handlePriorityChange = (value: string | null) => {
    if (value) {
      setPriority(Number(value) as TaskPriority);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">{t.taskForm.title}</label>
        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          placeholder={t.taskForm.titlePlaceholder}
          disabled={isLoading}
          className={errors.title ? "border-destructive" : ""}
          maxLength={VALIDATION_LIMITS.TITLE_MAX}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{t.taskForm.description}</label>
        <Textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder={t.taskForm.descriptionPlaceholder}
          rows={3}
          disabled={isLoading}
          className={errors.description ? "border-destructive" : ""}
          maxLength={VALIDATION_LIMITS.DESCRIPTION_MAX}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          {errors.description ? (
            <p className="text-destructive">{errors.description}</p>
          ) : (
            <span />
          )}
          <span>
            {description.length}/{VALIDATION_LIMITS.DESCRIPTION_MAX}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{t.taskForm.status}</label>
          <Select
            value={status}
            onValueChange={handleStatusChange}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue>{t.status[STATUS_TRANSLATION_KEY[status]]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {t.status[option.i18nKey]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">{t.taskForm.priority}</label>
          <Select
            value={String(priority)}
            onValueChange={handlePriorityChange}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue>{t.priority[PRIORITY_TRANSLATION_KEY[priority]]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {t.priority[option.i18nKey]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          {t.common.cancel}
        </Button>
        <Button type="submit" disabled={isLoading || !title.trim()}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? t.taskForm.updateTask : t.taskForm.createTask}
        </Button>
      </div>
    </form>
  );
};
