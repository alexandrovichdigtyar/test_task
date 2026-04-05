"use client";

import { FC, useState } from "react";
import {
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Lightbulb,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { SprintRetroResult, DetectedPattern } from "@/api";
import { AgentSteps } from "@/components/agent-steps";

const DEFAULT_LOOKBACK_DAYS = 7;
const PERCENT_MULTIPLIER = 100;
const COMPLETION_RATE_GOOD = 0.5;
const CANCELLED_RATE_WARNING = 0.25;

interface SprintRetroDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: SprintRetroResult | null;
  isLoading: boolean;
  onAnalyze: (dateFrom: string, dateTo: string) => void;
}

const PATTERN_CONFIG: Record<
  DetectedPattern["type"],
  { icon: typeof AlertTriangle; color: string; bg: string }
> = {
  warning: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  positive: { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50 border-green-200" },
  info: { icon: Info, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
};

export const SprintRetroDialog: FC<SprintRetroDialogProps> = ({
  open,
  onOpenChange,
  result,
  isLoading,
  onAnalyze,
}) => {
  const { t } = useI18n();

  const [maxDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - DEFAULT_LOOKBACK_DAYS);
    return d.toISOString().split("T")[0];
  });
  const [dateTo, setDateTo] = useState(maxDate);

  const handleAnalyze = () => {
    if (dateFrom && dateTo) {
      onAnalyze(dateFrom, dateTo);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl w-[90vw] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            {t.ai.retro.title}
          </DialogTitle>
          <DialogDescription>{t.ai.retro.description}</DialogDescription>
        </DialogHeader>

        <div className="flex items-end gap-3 p-3 rounded-lg border bg-muted/30">
          <div className="flex-1">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              {t.ai.retro.dateFrom}
            </label>
            <input
              type="date"
              value={dateFrom}
              max={dateTo}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              {t.ai.retro.dateTo}
            </label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom}
              max={maxDate}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <Button
            onClick={handleAnalyze}
            disabled={isLoading || !dateFrom || !dateTo}
            className="gap-2"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BarChart3 className="h-4 w-4" />
            )}
            {t.ai.retro.analyze}
          </Button>
        </div>

        {isLoading && !result && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            <p className="text-sm text-muted-foreground">{t.ai.analyzing}</p>
          </div>
        )}

        {result && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4 text-purple-600" />
                {t.ai.retro.metrics}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <MetricCard
                  label={t.ai.retro.totalTasks}
                  value={String(result.metrics.totalTasks)}
                />
                <MetricCard
                  label={t.ai.retro.completionRate}
                  value={`${Math.round(result.metrics.completionRate * PERCENT_MULTIPLIER)}%`}
                  color={result.metrics.completionRate > COMPLETION_RATE_GOOD ? "text-green-600" : "text-foreground"}
                />
                <MetricCard
                  label={t.ai.retro.cancelledRate}
                  value={`${Math.round(result.metrics.cancelledRate * PERCENT_MULTIPLIER)}%`}
                  color={result.metrics.cancelledRate > CANCELLED_RATE_WARNING ? "text-amber-600" : "text-foreground"}
                />
                <MetricCard
                  label={t.ai.retro.avgAge}
                  value={`${result.metrics.averageAgeDays} ${t.ai.retro.days}`}
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {Object.entries(result.metrics.statusDistribution).map(
                  ([status, count]) => (
                    <span
                      key={status}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs border bg-card"
                    >
                      <span className="font-medium">{status}</span>
                      <span className="text-muted-foreground">{count}</span>
                    </span>
                  )
                )}
              </div>

              {!!result.metrics.inProgressLongRunning.length && (
                <div className="mt-3 p-2 rounded-md border border-amber-200 bg-amber-50/50">
                  <p className="text-xs font-medium text-amber-700 mb-1">
                    {t.ai.retro.longRunning}
                  </p>
                  {result.metrics.inProgressLongRunning.map((task) => (
                    <div key={task.id} className="text-xs text-amber-600 flex justify-between">
                      <span className="truncate">{task.title}</span>
                      <span className="font-medium ml-2 shrink-0">
                        {task.daysInProgress} {t.ai.retro.days}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!!result.patterns.length && (
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-purple-600" />
                  {t.ai.retro.patterns}
                </h3>
                <div className="space-y-2">
                  {result.patterns.map((pattern, i) => {
                    const config = PATTERN_CONFIG[pattern.type];
                    const Icon = config.icon;
                    return (
                      <div
                        key={i}
                        className={`flex gap-2 p-3 rounded-lg border ${config.bg}`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${config.color}`} />
                        <div>
                          <p className={`text-sm font-medium ${config.color}`}>
                            {pattern.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {pattern.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {result.summary && (
              <div className="p-3 rounded-lg bg-muted/50 text-sm">
                <p className="font-medium mb-1">{t.ai.retro.summary}</p>
                <p className="text-muted-foreground">{result.summary}</p>
              </div>
            )}

            {!!result.recommendations.length && (
              <div>
                <h3 className="text-sm font-semibold mb-2">
                  {t.ai.retro.recommendations}
                </h3>
                <ol className="space-y-2">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-medium">
                        {i + 1}
                      </span>
                      <span className="text-muted-foreground">{rec}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <AgentSteps steps={result.steps} />
          </div>
        )}

        {!result && !isLoading && (
          <p className="text-center text-sm text-muted-foreground py-8">
            {t.ai.retro.selectDates}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
};

const MetricCard: FC<{ label: string; value: string; color?: string }> = ({
  label,
  value,
  color = "text-foreground",
}) => (
  <div className="rounded-lg border bg-card p-2.5 text-center">
    <p className={`text-lg font-bold ${color}`}>{value}</p>
    <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
  </div>
);
