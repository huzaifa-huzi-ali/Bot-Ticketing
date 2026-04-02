import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  AdminAlertDto,
  AppState,
  BookingDto,
  CaptchaChallengeDto,
  EventDto,
  ExperimentRunDto,
  IdentityContext,
  SecurityLogDto,
  SessionDto,
  TicketDto,
  TransferDto,
  UserDto
} from "@ticketing-lab/types";
import { createId } from "./ids";

const stateFile = path.resolve(process.cwd(), "../../data/dev-db.json");
const tempStateFile = `${stateFile}.tmp`;
let stateLock: Promise<unknown> = Promise.resolve();

function now() {
  return new Date().toISOString();
}

function seedUsers(): UserDto[] {
  return [
    {
      id: createId("usr"),
      name: "Admin User",
      email: "admin@ticketing-lab.local",
      password: "Password123!",
      accountStatus: "ACTIVE",
      createdAt: now()
    },
    {
      id: createId("usr"),
      name: "Alice Analyst",
      email: "alice@ticketing-lab.local",
      password: "Password123!",
      accountStatus: "ACTIVE",
      createdAt: now()
    },
    {
      id: createId("usr"),
      name: "Bob Booker",
      email: "bob@ticketing-lab.local",
      password: "Password123!",
      accountStatus: "ACTIVE",
      createdAt: now()
    }
  ];
}

function seedEvents(): EventDto[] {
  return [
    {
      id: createId("evt"),
      title: "Mock Stadium Concert",
      venue: "Arena One",
      eventDate: "2026-06-15T19:30:00.000Z",
      totalTickets: 120,
      availableTickets: 120,
      price: 150
    },
    {
      id: createId("evt"),
      title: "Championship Final",
      venue: "National Dome",
      eventDate: "2026-07-02T18:00:00.000Z",
      totalTickets: 80,
      availableTickets: 80,
      price: 220
    }
  ];
}

function initialState(): AppState {
  return {
    users: seedUsers(),
    events: seedEvents(),
    tickets: [],
    bookings: [],
    transfers: [],
    sessions: [],
    securityLogs: [],
    captchaChallenges: [],
    rateLimitCounters: [],
    adminAlerts: [],
    experimentRuns: []
  };
}

async function ensureStateFile() {
  await mkdir(path.dirname(stateFile), { recursive: true });
  try {
    await readFile(stateFile, "utf8");
  } catch {
    await writeFile(stateFile, JSON.stringify(initialState(), null, 2), "utf8");
  }
}

function withStateLock<T>(task: () => Promise<T>) {
  const run = stateLock.then(task, task);
  stateLock = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function normalizeState(value: Partial<AppState>): AppState {
  return {
    users: value.users ?? [],
    events: value.events ?? [],
    tickets: value.tickets ?? [],
    bookings: value.bookings ?? [],
    transfers: value.transfers ?? [],
    sessions: value.sessions ?? [],
    securityLogs: value.securityLogs ?? [],
    captchaChallenges: value.captchaChallenges ?? [],
    rateLimitCounters: value.rateLimitCounters ?? [],
    adminAlerts: value.adminAlerts ?? [],
    experimentRuns: value.experimentRuns ?? []
  };
}

function parseState(raw: string): AppState | null {
  try {
    return normalizeState(JSON.parse(raw) as Partial<AppState>);
  } catch {
    const trimmed = raw.trim();
    const lastBraceIndex = trimmed.lastIndexOf("}");
    if (lastBraceIndex > 0) {
      try {
        return normalizeState(JSON.parse(trimmed.slice(0, lastBraceIndex + 1)) as Partial<AppState>);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function writeStateUnsafe(state: AppState) {
  const encoded = JSON.stringify(state, null, 2);
  await writeFile(tempStateFile, encoded, "utf8");
  await rename(tempStateFile, stateFile);
}

async function readStateUnsafe(): Promise<AppState> {
  await ensureStateFile();
  const raw = await readFile(stateFile, "utf8");
  const parsed = parseState(raw);
  if (parsed) return parsed;
  const fallback = initialState();
  await writeStateUnsafe(fallback);
  return fallback;
}

export async function readState(): Promise<AppState> {
  return withStateLock(async () => readStateUnsafe());
}

export async function writeState(state: AppState) {
  return withStateLock(async () => {
    await ensureStateFile();
    await writeStateUnsafe(state);
  });
}

export async function updateState<T>(updater: (state: AppState) => Promise<T> | T) {
  return withStateLock(async () => {
    const state = await readStateUnsafe();
    const result = await updater(state);
    await writeStateUnsafe(state);
    return result;
  });
}

export async function resetState() {
  const state = initialState();
  await writeState(state);
  return state;
}

export async function findUserByEmail(email: string) {
  const state = await readState();
  return state.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export async function findSession(sessionToken: string) {
  const state = await readState();
  return state.sessions.find((session) => session.sessionToken === sessionToken);
}

export async function getUserBySession(sessionToken?: string) {
  if (!sessionToken) return null;
  const state = await readState();
  const session = state.sessions.find((item) => item.sessionToken === sessionToken);
  if (!session) return null;
  return state.users.find((user) => user.id === session.userId) ?? null;
}

export function createSessionRecord(userId: string, ipLabel: string, deviceFingerprint: string, userAgentLabel: string): SessionDto {
  return {
    id: createId("ses"),
    userId,
    sessionToken: createId("tok"),
    ipLabel,
    deviceFingerprint,
    userAgentLabel,
    createdAt: now()
  };
}

export function createTicket(ownerUserId: string, eventId: string): TicketDto {
  return {
    id: createId("tkt"),
    ownerUserId,
    eventId,
    status: "BOOKED",
    bookedAt: now()
  };
}

export function createBooking(userId: string, eventId: string, quantity: number, riskScore: number, bookingStatus: BookingDto["bookingStatus"]): BookingDto {
  return {
    id: createId("bok"),
    userId,
    eventId,
    quantity,
    bookingStatus,
    createdAt: now(),
    riskScore
  };
}

export function createTransfer(ticketId: string, fromUserId: string, toUserId: string): TransferDto {
  return {
    id: createId("trn"),
    ticketId,
    fromUserId,
    toUserId,
    createdAt: now()
  };
}

export function createCaptchaChallenge(userId: string | undefined, triggeredReason: string, answer = "7"): CaptchaChallengeDto {
  return {
    id: createId("cap"),
    userId,
    triggeredReason,
    status: "PENDING",
    timestamp: now(),
    answer
  };
}

export function createAlert(alertType: string, severity: AdminAlertDto["severity"], description: string, relatedUserId?: string): AdminAlertDto {
  return {
    id: createId("alt"),
    alertType,
    severity,
    relatedUserId,
    description,
    createdAt: now()
  };
}

export function createExperimentRun(runName: string, scenarioType: string, notes?: string): ExperimentRunDto {
  return {
    id: createId("exp"),
    runName,
    scenarioType,
    startedAt: now(),
    notes,
    successCount: 0,
    failureCount: 0,
    blockedCount: 0,
    captchaCount: 0
  };
}

export function createSecurityLog(
  eventType: string,
  endpoint: string,
  riskScore: number,
  message: string,
  identity: IdentityContext,
  userId?: string
): SecurityLogDto {
  return {
    id: createId("log"),
    userId,
    eventType,
    endpoint,
    riskScore,
    ipLabel: identity.ipLabel,
    deviceFingerprint: identity.deviceFingerprint,
    userAgentLabel: identity.userAgentLabel,
    message,
    timestamp: now()
  };
}
