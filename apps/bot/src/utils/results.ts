export type ScenarioRunStats = {
  scenarioId: string;
  attempted: number;
  success: number;
  failed: number;
  blocked: number;
  captchaHits: number;
  notes: string[];
};

export function createResultsSummary(scenarioId: string): ScenarioRunStats {
  return { scenarioId, attempted: 0, success: 0, failed: 0, blocked: 0, captchaHits: 0, notes: [] };
}
