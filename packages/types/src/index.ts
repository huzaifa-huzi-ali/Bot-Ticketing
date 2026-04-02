export type AccountStatus = "ACTIVE" | "SUSPENDED" | "BLOCKED";
export type BookingStatus = "PENDING" | "CONFIRMED" | "BLOCKED" | "FAILED";
export type TicketStatus = "AVAILABLE" | "BOOKED" | "TRANSFERRED" | "CANCELLED";
export type CaptchaStatus = "PENDING" | "PASSED" | "FAILED";
export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface UserDto {
  id: string;
  name: string;
  email: string;
  password: string;
  accountStatus: AccountStatus;
  createdAt: string;
}

export interface EventDto {
  id: string;
  title: string;
  venue: string;
  eventDate: string;
  totalTickets: number;
  availableTickets: number;
  price: number;
}

export interface TicketDto {
  id: string;
  eventId: string;
  ownerUserId: string;
  status: TicketStatus;
  bookedAt?: string;
  transferredAt?: string;
}

export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  quantity: number;
  bookingStatus: BookingStatus;
  createdAt: string;
  riskScore: number;
}

export interface TransferDto {
  id: string;
  ticketId: string;
  fromUserId: string;
  toUserId: string;
  createdAt: string;
}

export interface SessionDto {
  id: string;
  userId: string;
  sessionToken: string;
  deviceFingerprint: string;
  ipLabel: string;
  userAgentLabel: string;
  createdAt: string;
}

export interface SecurityLogDto {
  id: string;
  userId?: string;
  eventType: string;
  endpoint: string;
  riskScore: number;
  ipLabel: string;
  deviceFingerprint: string;
  userAgentLabel: string;
  message: string;
  timestamp: string;
}

export interface CaptchaChallengeDto {
  id: string;
  userId?: string;
  triggeredReason: string;
  status: CaptchaStatus;
  timestamp: string;
  answer: string;
}

export interface RateLimitCounterDto {
  id: string;
  keyName: string;
  keyValue: string;
  counter: number;
  windowStart: string;
}

export interface AdminAlertDto {
  id: string;
  alertType: string;
  severity: AlertSeverity;
  relatedUserId?: string;
  description: string;
  createdAt: string;
}

export interface ExperimentRunDto {
  id: string;
  runName: string;
  scenarioType: string;
  startedAt: string;
  endedAt?: string;
  notes?: string;
  successCount: number;
  failureCount: number;
  blockedCount: number;
  captchaCount: number;
}

export interface DashboardSnapshot {
  totalUsers: number;
  totalEvents: number;
  totalBookings: number;
  blockedBookings: number;
  totalTransfers: number;
  activeCaptchas: number;
  suspiciousUsers: Array<{ userId: string; score: number }>;
}

export interface IdentityContext {
  ipLabel: string;
  deviceFingerprint: string;
  userAgentLabel: string;
}

export interface AuthResult {
  ok: boolean;
  message: string;
  user?: UserDto;
  sessionToken?: string;
}

export interface BookingJobPayload {
  bookingId: string;
  userId: string;
  eventId: string;
}

export interface RiskScoreJobPayload {
  userId: string;
  eventType: string;
}

export interface AlertJobPayload {
  alertType: string;
  severity: AlertSeverity;
  userId?: string;
}

export interface BotScenarioJobPayload {
  scenarioId: string;
  runName: string;
  concurrency: number;
}

export interface ExperimentSummary {
  run: ExperimentRunDto;
  logsCaptured: number;
}

export interface AppState {
  users: UserDto[];
  events: EventDto[];
  tickets: TicketDto[];
  bookings: BookingDto[];
  transfers: TransferDto[];
  sessions: SessionDto[];
  securityLogs: SecurityLogDto[];
  captchaChallenges: CaptchaChallengeDto[];
  rateLimitCounters: RateLimitCounterDto[];
  adminAlerts: AdminAlertDto[];
  experimentRuns: ExperimentRunDto[];
}
