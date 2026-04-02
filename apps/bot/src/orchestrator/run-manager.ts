import { createBotConfig } from "@ticketing-lab/config";
import { createLogger } from "@ticketing-lab/shared/src/logger";
import { testAccounts } from "../identities/accounts";
import { fingerprintLabels } from "../identities/fingerprints";
import { ipLabels } from "../identities/ip-labels";
import { userAgentLabels } from "../identities/user-agents";
import { createBooking, listEvents } from "../api/bookings.client";
import { loginOrSignup } from "../api/auth.client";
import { getCaptcha, solveCaptcha } from "../api/metrics.client";
import { listOwnTickets, transferTicket } from "../api/transfers.client";
import { wait } from "../utils/delays";
import { createResultsSummary, type ScenarioRunStats } from "../utils/results";
import { collectRunMetrics } from "./metrics-manager";

const logger = createLogger("bot-runner");

type RunOptions = {
  scenarioId: string;
  iterations?: number;
};

type Actor = {
  email: string;
  password: string;
  identity: {
    ipLabel: string;
    deviceFingerprint: string;
    userAgentLabel: string;
  };
};

function actorFor(index: number, account?: { email: string; password: string }): Actor {
  const chosen = account ?? { email: `bot-${index}@ticketing-lab.local`, password: "Password123!" };
  return {
    ...chosen,
    identity: {
      ipLabel: ipLabels[index % ipLabels.length] ?? "ip-A",
      deviceFingerprint: fingerprintLabels[index % fingerprintLabels.length] ?? "fingerprint-1",
      userAgentLabel: userAgentLabels[index % userAgentLabels.length] ?? "desktop-chrome"
    }
  };
}

function classifyBooking(stats: ScenarioRunStats, status?: string, captchaRequired?: boolean, message?: string) {
  stats.attempted += 1;
  if (captchaRequired) stats.captchaHits += 1;
  if (status === "CONFIRMED") {
    stats.success += 1;
    return;
  }
  if (status === "BLOCKED" || message?.toLowerCase().includes("blocked")) {
    stats.blocked += 1;
    return;
  }
  stats.failed += 1;
}

function noteError(stats: ScenarioRunStats, prefix: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  stats.failed += 1;
  stats.notes.push(`${prefix}: ${message}`);
}

async function runNormalUser(baseUrl: string, stats: ScenarioRunStats, iterations: number) {
  const actor = actorFor(0, testAccounts[0]);
  const client = await loginOrSignup(baseUrl, actor.identity, actor.email, actor.password, "Alice Analyst");
  const events = await listEvents(client, actor.identity);
  const event = events[0];
  if (!event) throw new Error("No events available to run scenario.");

  for (let index = 0; index < iterations; index += 1) {
    try {
      const result = await createBooking(client, actor.identity, event.id, 1);
      classifyBooking(stats, result.booking?.bookingStatus, result.captchaRequired, result.message);
    } catch (error) {
      noteError(stats, "normal-user booking", error);
    }
    await wait(900);
  }
}

async function runBurstBooking(baseUrl: string, stats: ScenarioRunStats, iterations: number) {
  const actor = actorFor(1, testAccounts[1]);
  const client = await loginOrSignup(baseUrl, actor.identity, actor.email, actor.password, "Bob Booker");
  const events = await listEvents(client, actor.identity);
  const event = events[0];
  if (!event) throw new Error("No events available to run scenario.");

  for (let index = 0; index < iterations; index += 1) {
    try {
      const result = await createBooking(client, actor.identity, event.id, 1);
      classifyBooking(stats, result.booking?.bookingStatus, result.captchaRequired, result.message);
    } catch (error) {
      noteError(stats, "burst-booking request", error);
    }
    await wait(75);
  }
}

async function runMultiAccount(baseUrl: string, stats: ScenarioRunStats, iterations: number) {
  const actors = Array.from({ length: Math.max(iterations, 5) }, (_, index) => actorFor(index));
  await Promise.allSettled(
    actors.map(async (actor, index) => {
      try {
        const client = await loginOrSignup(baseUrl, actor.identity, actor.email, actor.password, `Multi ${index}`);
        const events = await listEvents(client, actor.identity);
        const event = events[index % Math.max(events.length, 1)];
        if (!event) return;
        const result = await createBooking(client, actor.identity, event.id, 1);
        classifyBooking(stats, result.booking?.bookingStatus, result.captchaRequired, result.message);
      } catch (error) {
        noteError(stats, `multi-account actor-${index}`, error);
      }
    })
  );
}

async function runTransferAbuse(baseUrl: string, stats: ScenarioRunStats, iterations: number) {
  const from = actorFor(0, testAccounts[0]);
  const to = actorFor(1, testAccounts[1]);
  const fromClient = await loginOrSignup(baseUrl, from.identity, from.email, from.password, "Alice Analyst");
  await loginOrSignup(baseUrl, to.identity, to.email, to.password, "Bob Booker");

  const events = await listEvents(fromClient, from.identity);
  const event = events[0];
  if (!event) throw new Error("No events available to run scenario.");

  for (let index = 0; index < Math.max(iterations, 3); index += 1) {
    try {
      const bookingResult = await createBooking(fromClient, from.identity, event.id, 1);
      classifyBooking(stats, bookingResult.booking?.bookingStatus, bookingResult.captchaRequired, bookingResult.message);

      const tickets = await listOwnTickets(fromClient, from.identity, bookingResult.booking.userId);
      const newest = tickets.at(-1);
      if (!newest) {
        stats.failed += 1;
        continue;
      }

      await transferTicket(fromClient, from.identity, newest.id, to.email);
    } catch (error) {
      stats.blocked += 1;
      stats.notes.push(`transfer-abuse iteration-${index}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function runCaptchaTrigger(baseUrl: string, stats: ScenarioRunStats, iterations: number) {
  const actor = actorFor(2, testAccounts[0]);
  const client = await loginOrSignup(baseUrl, actor.identity, actor.email, actor.password, "Captcha Runner");
  const events = await listEvents(client, actor.identity);
  const event = events[0];
  if (!event) throw new Error("No events available to run scenario.");

  for (let index = 0; index < iterations; index += 1) {
    try {
      const result = await createBooking(client, actor.identity, event.id, 1);
      classifyBooking(stats, result.booking?.bookingStatus, result.captchaRequired, result.message);
      if (result.captchaRequired) {
        const captcha = await getCaptcha(client, actor.identity);
        if (captcha.challenge) {
          const solve = await solveCaptcha(client, actor.identity, "7");
          if (solve.ok) stats.notes.push("Captcha solved during run.");
        }
      }
    } catch (error) {
      noteError(stats, "captcha-trigger request", error);
    }
    await wait(50);
  }
}

export async function executeScenario(options: RunOptions) {
  const config = createBotConfig(process.env);
  const iterations = options.iterations ?? 8;
  const stats = createResultsSummary(options.scenarioId);
  const adminActor = actorFor(0, testAccounts[0]);

  logger.info({ scenario: options.scenarioId, iterations }, "Running scenario");
  let adminClient: Awaited<ReturnType<typeof loginOrSignup>> | null = null;

  try {
    adminClient = await loginOrSignup(
      config.baseUrl,
      adminActor.identity,
      adminActor.email,
      adminActor.password,
      "Admin Actor"
    );
  } catch (error) {
    stats.notes.push(`admin-client: ${error instanceof Error ? error.message : String(error)}`);
  }

  try {
    if (options.scenarioId === "normal-user") await runNormalUser(config.baseUrl, stats, iterations);
    else if (options.scenarioId === "burst-booking") await runBurstBooking(config.baseUrl, stats, iterations);
    else if (options.scenarioId === "multi-account") await runMultiAccount(config.baseUrl, stats, iterations);
    else if (options.scenarioId === "transfer-abuse") await runTransferAbuse(config.baseUrl, stats, iterations);
    else if (options.scenarioId === "captcha-trigger") await runCaptchaTrigger(config.baseUrl, stats, iterations);
    else throw new Error(`Unknown scenario: ${options.scenarioId}`);
  } catch (error) {
    stats.notes.push(`scenario-run: ${error instanceof Error ? error.message : String(error)}`);
  }

  const metrics = adminClient
    ? await collectRunMetrics(adminClient, adminActor.identity, stats)
    : { run: stats, admin: null };
  logger.info({ result: metrics }, "Scenario completed");
  return metrics;
}

export function createRunManager() {
  return {
    async startRun(scenarioId: string, iterations?: number) {
      return executeScenario({ scenarioId, iterations });
    }
  };
}
