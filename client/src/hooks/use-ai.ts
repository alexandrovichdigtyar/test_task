"use client";

import { useMutation } from "@tanstack/react-query";
import {
  aiApi,
  DailyPlanInput,
  DailyPlanResult,
  DecomposeInput,
  DecomposeResult,
  DecomposeWithClarificationInput,
  StatusUpdateInput,
  StatusUpdateResult,
  SprintRetroInput,
  SprintRetroResult,
} from "@/api";

export const useDailyPlan = () => {
  return useMutation<DailyPlanResult, Error, DailyPlanInput>({
    mutationFn: aiApi.getDailyPlan,
  });
};

export const useDecomposeTask = () => {
  return useMutation<DecomposeResult, Error, DecomposeInput & { language: string }>({
    mutationFn: aiApi.decompose,
  });
};

export const useDecomposeWithClarification = () => {
  return useMutation<DecomposeResult, Error, DecomposeWithClarificationInput & { language: string }>({
    mutationFn: aiApi.decomposeWithClarification,
  });
};

export const useStatusUpdate = () => {
  return useMutation<StatusUpdateResult, Error, StatusUpdateInput>({
    mutationFn: aiApi.generateStatusUpdate,
  });
};

export const useSprintRetro = () => {
  return useMutation<SprintRetroResult, Error, SprintRetroInput & { language: string }>({
    mutationFn: aiApi.getSprintRetro,
  });
};
