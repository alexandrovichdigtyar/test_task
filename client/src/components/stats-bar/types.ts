import { Task } from "@/types";

export interface StatsBarProps {
  tasks: Task[];
}

export interface StatItemProps {
  label: string;
  value: number;
  color: string;
  percentage: number;
}
