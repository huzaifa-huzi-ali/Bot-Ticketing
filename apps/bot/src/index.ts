import path from "node:path";
import dotenv from "dotenv";
import { createBotConfig } from "@ticketing-lab/config";
import { createLogger } from "@ticketing-lab/shared/src/logger";
import { scenarioCatalog } from "./scenarios/catalog";
import { createRunManager } from "./orchestrator/run-manager";

// Support both `apps/bot/.env` and root `.env` when running through workspace scripts.
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "../../.env"), override: false });

const logger = createLogger("ticketing-bot");
const config = createBotConfig(process.env);

async function main() {
  const manager = createRunManager();
  const scenarioArg = process.argv[2];
  const iterationsArg = process.argv[3] ? Number(process.argv[3]) : undefined;

  logger.info(
    {
      baseUrl: config.baseUrl,
      concurrency: config.concurrency,
      scenarios: scenarioCatalog.map((scenario) => scenario.id)
    },
    "Bot bootstrap ready"
  );

  if (scenarioArg) {
    const result = await manager.startRun(scenarioArg, Number.isFinite(iterationsArg) ? iterationsArg : undefined);
    logger.info({ scenarioArg, result }, "Scenario run completed from bot entrypoint");
  }
}

main().catch((error) => {
  logger.error({ error }, "Bot bootstrap failed");
  process.exitCode = 1;
});
