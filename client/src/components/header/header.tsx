"use client";

import { FC } from "react";
import { Sparkles, Loader2, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/lib/i18n";

import { HeaderProps } from "./types";

export const Header: FC<HeaderProps> = ({
  onCreateTask,
  onDailyPlan,
  isDailyPlanLoading,
  onSprintRetro,
}) => {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
            D
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              {t.common.appName}
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              {t.common.appDescription}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {onSprintRetro && (
            <Button
              variant="outline"
              onClick={onSprintRetro}
              className="gap-2 text-purple-600 border-purple-200 hover:bg-purple-50 hover:text-purple-700"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">{t.ai.sprintRetro}</span>
            </Button>
          )}
          {onDailyPlan && (
            <Button
              variant="outline"
              onClick={onDailyPlan}
              disabled={isDailyPlanLoading}
              className="gap-2 text-purple-600 border-purple-200 hover:bg-purple-50 hover:text-purple-700"
            >
              {isDailyPlanLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">{t.ai.dailyPlan}</span>
            </Button>
          )}
          <Button onClick={onCreateTask} className="gap-2">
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
            <span className="hidden sm:inline">{t.header.newTask}</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
