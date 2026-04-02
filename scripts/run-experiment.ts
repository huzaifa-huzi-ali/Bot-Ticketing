import path from "node:path";
import dotenv from "dotenv";
import { createRunManager } from "../apps/bot/src/orchestrator/run-manager";
import { createScenarioManager } from "../apps/bot/src/orchestrator/scenario-manager";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function main() {
  const scenario = process.argv[2] ?? "normal-user";
  const iterations = process.argv[3] ? Number(process.argv[3]) : 8;
  const scenarioManager = createScenarioManager();

  if (!scenarioManager.has(scenario)) {
    const available = scenarioManager.list().map((item) => item.id).join(", ");
    throw new Error(`Unknown scenario "${scenario}". Available: ${available}`);
  }

  const manager = createRunManager();
  const result = await manager.startRun(scenario, Number.isFinite(iterations) ? iterations : 8);

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
