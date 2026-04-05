"use client";

import { FC } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

import { BoardToolbarProps, BoardSortField, BoardSortOrder } from "./types";
import { PRIORITY_FILTER_OPTIONS } from "./constants";
import { toggleSort } from "./helpers";

export const BoardToolbar: FC<BoardToolbarProps> = ({
  sort,
  onSortChange,
  priorityFilter,
  onPriorityFilterChange,
  totalTasks,
  isFetching,
}) => {
  const { t } = useI18n();

  const getSortIcon = (field: BoardSortField) => {
    if (sort.field !== field) return <ArrowUpDown className="h-3 w-3" />;
    return sort.order === BoardSortOrder.DESC
      ? <ArrowDown className="h-3 w-3" />
      : <ArrowUp className="h-3 w-3" />;
  };

  return (
    <div className="flex items-center justify-between gap-4 flex-shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">{t.filters.sortBy}</span>
        <Button
          variant={sort.field === BoardSortField.PRIORITY ? "secondary" : "ghost"}
          size="sm"
          onClick={() => onSortChange(toggleSort(sort, BoardSortField.PRIORITY))}
          className="h-7 px-2 text-xs gap-1"
        >
          {t.sort.priority}
          {getSortIcon(BoardSortField.PRIORITY)}
        </Button>
        <Button
          variant={sort.field === BoardSortField.DATE ? "secondary" : "ghost"}
          size="sm"
          onClick={() => onSortChange(toggleSort(sort, BoardSortField.DATE))}
          className="h-7 px-2 text-xs gap-1"
        >
          {t.sort.date}
          {getSortIcon(BoardSortField.DATE)}
        </Button>

        <div className="w-px h-4 bg-border mx-1" />

        {PRIORITY_FILTER_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant="outline"
            size="sm"
            onClick={() =>
              onPriorityFilterChange(priorityFilter === opt.value ? null : opt.value)
            }
            className={`h-7 px-2 text-xs ${
              priorityFilter === opt.value ? opt.color + " bg-opacity-10" : ""
            }`}
          >
            {t.priority[opt.i18nKey]}
          </Button>
        ))}

        {priorityFilter !== null && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPriorityFilterChange(null)}
            className="h-7 px-1 text-xs text-muted-foreground"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isFetching && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
        <span className="text-xs text-muted-foreground">
          {totalTasks} {t.common.tasks}
        </span>
      </div>
    </div>
  );
};
