"use client";

import { FC, useState } from "react";
import { MessageSquare, Copy, Check, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { StatusUpdateResult } from "@/api";
import { AgentSteps } from "@/components/agent-steps";

const CLIPBOARD_RESET_DELAY_MS = 2000;

interface StatusUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: StatusUpdateResult | null;
  isLoading?: boolean;
}

export const StatusUpdateDialog: FC<StatusUpdateDialogProps> = ({
  open,
  onOpenChange,
  result,
  isLoading,
}) => {
  const { t } = useI18n();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.message);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), CLIPBOARD_RESET_DELAY_MS);
  };

  const toneColors = {
    formal: "bg-blue-100 text-blue-700",
    casual: "bg-green-100 text-green-700",
    technical: "bg-orange-100 text-orange-700",
  };

  const isInitialLoading = !result && isLoading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-purple-600" />
            {t.ai.statusUpdate}
          </DialogTitle>
          <DialogDescription>
            {isInitialLoading ? t.ai.analyzing : t.ai.statusUpdateDescription}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isInitialLoading && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
              <p className="text-sm text-muted-foreground">{t.ai.analyzing}</p>
            </div>
          )}

          {result && (
            <>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${toneColors[result.tone]}`}
                >
                  {result.tone}
                </span>
                <span className="px-2 py-1 rounded text-xs font-medium bg-muted text-muted-foreground">
                  {result.format}
                </span>
              </div>

              <div className="relative">
                <div className="p-4 rounded-lg bg-muted/50 border text-sm whitespace-pre-wrap">
                  {result.message}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopy}
                  className="absolute top-2 right-2"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3 mr-1" />
                      {t.ai.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 mr-1" />
                      {t.ai.copyToClipboard}
                    </>
                  )}
                </Button>
              </div>

              <AgentSteps steps={result.steps} />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
