"use client";

import { FC, useMemo } from "react";
import { useI18n } from "@/lib/i18n";
import { COLUMN_COLORS, STATUS_ORDER, STATUS_TRANSLATION_KEY } from "@/components/kanban-column";

import { StatsBarProps } from "./types";

const PERCENT_MULTIPLIER = 100;

export const StatsBar: FC<StatsBarProps> = ({ tasks }) => {
  const { t } = useI18n();

  const stats = useMemo(() => {
    const total = tasks.length;
    const counts = STATUS_ORDER.map((status) => ({
      status,
      count: tasks.filter((task) => task.status === status).length,
    })).filter((s) => s.count > 0);

    return {
      total,
      counts,
      percentages: counts.map((c) => ({
        ...c,
        percent: total ? (c.count / total) * PERCENT_MULTIPLIER : 0,
      })),
    };
  }, [tasks]);

  if (stats.total === 0) return null;

  return (
    <div className="space-y-3">
      <div className="h-2 flex rounded-full overflow-hidden bg-muted">
        {stats.percentages.map(({ status, percent }) => (
          <div
            key={status}
            className={`${COLUMN_COLORS[status]} transition-all duration-500`}
            style={{ width: `${percent}%` }}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        {stats.counts.map(({ status, count }) => (
          <div key={status} className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${COLUMN_COLORS[status]}`} />
            <span className="text-muted-foreground">
              {t.status[STATUS_TRANSLATION_KEY[status]]}
            </span>
            <span className="font-medium">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
