export interface HeaderProps {
  onCreateTask: () => void;
  onDailyPlan?: () => void;
  isDailyPlanLoading?: boolean;
  onSprintRetro?: () => void;
}
