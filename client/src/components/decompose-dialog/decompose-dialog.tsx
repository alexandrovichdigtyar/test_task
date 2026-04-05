"use client";

import { FC, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { DecomposeResult } from "@/api";
import { AgentSteps } from "@/components/agent-steps";

interface DecomposeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: DecomposeResult | null;
  onSubmitClarification: (answers: string[]) => void;
  onCreateSubtasks: () => void;
  isLoading: boolean;
}

export const DecomposeDialog: FC<DecomposeDialogProps> = ({
  open,
  onOpenChange,
  result,
  onSubmitClarification,
  onCreateSubtasks,
  isLoading,
}) => {
  const { t } = useI18n();
  const [answers, setAnswers] = useState<string[]>([]);

  const handleSubmitClarification = () => {
    onSubmitClarification(answers);
  };

  const isInitialLoading = !result && isLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            {t.ai.decompose}
          </DialogTitle>
          <DialogDescription>
            {isInitialLoading
              ? t.ai.analyzing
              : result?.status === "needs_clarification"
              ? t.ai.needsClarification
              : t.ai.generatedSubtasks}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isInitialLoading && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
              <p className="text-sm text-muted-foreground">{t.ai.analyzing}</p>
            </div>
          )}

          {result?.status === "needs_clarification" && result.clarificationQuestions && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t.ai.clarificationQuestions}:
              </p>
              {result.clarificationQuestions.map((question, index) => (
                <div key={index} className="space-y-2">
                  <p className="text-sm font-medium">{question}</p>
                  <Textarea
                    value={answers[index] || ""}
                    onChange={(e) => {
                      const newAnswers = [...answers];
                      newAnswers[index] = e.target.value;
                      setAnswers(newAnswers);
                    }}
                    placeholder={t.ai.answerPlaceholder}
                    rows={2}
                  />
                </div>
              ))}
              <Button
                onClick={handleSubmitClarification}
                disabled={isLoading || !answers.filter(Boolean).length}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t.ai.analyzing}
                  </>
                ) : (
                  t.ai.submitAnswers
                )}
              </Button>
            </div>
          )}

          {result?.status === "ready" && result.subtasks && (
            <div className="space-y-4">
              <div className="space-y-2">
                {result.subtasks.map((subtask, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <p className="font-medium text-sm">{subtask.title}</p>
                    {subtask.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {subtask.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {result.reasoning && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium">{t.ai.reason}:</span> {result.reasoning}
                </p>
              )}

              <Button
                onClick={onCreateSubtasks}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t.ai.creating}
                  </>
                ) : (
                  <>
                    {t.ai.createSubtasks} ({result.subtasks.length})
                  </>
                )}
              </Button>
            </div>
          )}

          {result && <AgentSteps steps={result.steps} />}
        </div>
      </DialogContent>
    </Dialog>
  );
};
