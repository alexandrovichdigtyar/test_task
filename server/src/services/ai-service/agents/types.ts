export interface AgentStep {
  step: number;
  action: string;
  reasoning: string;
  result?: unknown;
}
