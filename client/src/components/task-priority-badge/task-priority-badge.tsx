"use client";

import { FC } from "react";
import { Badge } from "@/components/ui/badge";
import { TaskPriority } from "@/types";
import { useI18n } from "@/lib/i18n";

import { TaskPriorityBadgeProps } from "./types";
import { PRIORITY_COLORS } from "./constants";

export const TaskPriorityBadge: FC<TaskPriorityBadgeProps> = ({ priority, onClick }) => {
  const { t } = useI18n();

  const labels: Record<TaskPriority, string> = {
    [TaskPriority.LOW]: t.priority.low,
    [TaskPriority.MEDIUM]: t.priority.medium,
    [TaskPriority.HIGH]: t.priority.high,
  };

  return (
    <Badge
      className={`${PRIORITY_COLORS[priority]} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      {labels[priority]}
    </Badge>
  );
};
