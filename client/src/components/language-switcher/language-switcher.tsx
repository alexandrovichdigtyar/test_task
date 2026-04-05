"use client";

import { FC } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { LanguageSwitcherProps } from "./types";
import { LANGUAGE_LABELS, LANGUAGE_FLAGS } from "./constants";

export const LanguageSwitcher: FC<LanguageSwitcherProps> = ({ className }) => {
  const { language, toggleLanguage } = useI18n();

  return (
    <button
      onClick={toggleLanguage}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md",
        "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        "transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className
      )}
      title={`Switch to ${language === "en" ? "Ukrainian" : "English"}`}
    >
      <span>{LANGUAGE_FLAGS[language]}</span>
      <span>{LANGUAGE_LABELS[language]}</span>
    </button>
  );
};
