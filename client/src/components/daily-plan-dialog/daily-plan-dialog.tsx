"use client";

import { FC } from "react";
import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { DailyPlanResult } from "@/api";
import { AgentSteps } from "@/components/agent-steps";

interface DailyPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: DailyPlanResult | null;
}

export const DailyPlanDialog: FC<DailyPlanDialogProps> = ({
  open,
  onOpenChange,
  result,
}) => {
  const { t } = useI18n();

  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            {t.ai.dailyPlan}
          </DialogTitle>
          <DialogDescription>
            {t.ai.dailyPlanDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {result.recommendedTasks.length ? (
            <div className="space-y-3">
              {result.recommendedTasks.map((task, index) => (
                <div
                  key={task.id}
                  className="flex gap-3 p-3 rounded-lg border bg-card"
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {task.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              {t.ai.noTasksToRecommend}
            </p>
          )}

          {result.reasoning && (
            <div className="p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
              <p className="font-medium mb-1">{t.ai.reason}:</p>
              <p>{result.reasoning}</p>
            </div>
          )}

          <AgentSteps steps={result.steps} />
        </div>
      </DialogContent>
    </Dialog>
  );
};
