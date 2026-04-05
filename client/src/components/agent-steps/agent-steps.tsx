"use client";

import { FC } from "react";
import { useI18n } from "@/lib/i18n";
import { AgentStep } from "@/api";

interface AgentStepsProps {
  steps: AgentStep[];
}

export const AgentSteps: FC<AgentStepsProps> = ({ steps }) => {
  const { t } = useI18n();

  if (!steps.length) return null;

  return (
    <details className="text-xs">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
        {t.ai.agentSteps} ({steps.length})
      </summary>
      <div className="mt-2 space-y-1 pl-4 border-l-2 border-purple-200">
        {steps.map((step, i) => (
          <div key={i} className="text-muted-foreground">
            <span className="font-medium">{t.ai.step} {step.step}:</span> {step.action}
          </div>
        ))}
      </div>
    </details>
  );
};
