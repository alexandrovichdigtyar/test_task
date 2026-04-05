"use client";

import { FC } from "react";
import { Badge } from "@/components/ui/badge";
import { TaskStatus } from "@/types";
import { useI18n } from "@/lib/i18n";

import { TaskStatusBadgeProps } from "./types";
import { STATUS_COLORS } from "./constants";

const STATUS_TO_KEY: Record<TaskStatus, keyof typeof import("@/lib/i18n").translations.en.status> = {
  [TaskStatus.BACKLOG]: "backlog",
  [TaskStatus.TODO]: "todo",
  [TaskStatus.IN_PROGRESS]: "inProgress",
  [TaskStatus.BLOCKED]: "blocked",
  [TaskStatus.IN_REVIEW]: "inReview",
  [TaskStatus.QA]: "qa",
  [TaskStatus.DONE]: "done",
  [TaskStatus.CANCELLED]: "cancelled",
};

export const TaskStatusBadge: FC<TaskStatusBadgeProps> = ({ status, onClick }) => {
  const { t } = useI18n();

  return (
    <Badge
      className={`${STATUS_COLORS[status]} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      {t.status[STATUS_TO_KEY[status]]}
    </Badge>
  );
};
