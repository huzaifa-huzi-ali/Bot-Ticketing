import { readAdminMetrics } from "../api/metrics.client";
import type { BotHttpClient, BotIdentity } from "../api/http.client";
import type { ScenarioRunStats } from "../utils/results";

export async function collectRunMetrics(client: BotHttpClient, identity: BotIdentity, stats: ScenarioRunStats) {
  try {
    const admin = await readAdminMetrics(client, identity);
    return {
      run: stats,
      admin: admin.metrics
    };
  } catch {
    return {
      run: stats,
      admin: null
    };
  }
}
