"use client";

import { useI18n } from "@/lib/i18n";

export default function Loading() {
  const { t } = useI18n();

  return (
    <div className="h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">{t.common.loading}</p>
      </div>
    </div>
  );
}
