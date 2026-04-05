import { FC } from "react";
import { Button } from "@/components/ui/button";

import { EmptyStateProps } from "./types";

export const EmptyState: FC<EmptyStateProps> = ({
  title,
  description,
  onAction,
  actionLabel,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <svg
            className="w-12 h-12 text-primary/60"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        </div>
        <div className="absolute -top-2 -right-2 w-3 h-3 rounded-full bg-primary/30" />
        <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-primary/20" />
      </div>

      {title && (
        <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-muted-foreground text-center max-w-xs mb-6">
          {description}
        </p>
      )}

      {onAction && actionLabel && (
        <Button onClick={onAction} className="gap-2">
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
