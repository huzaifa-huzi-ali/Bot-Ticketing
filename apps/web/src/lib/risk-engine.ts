import type { AppState, IdentityContext, UserDto } from "@ticketing-lab/types";

function withinMinutes(iso: string, minutes: number) {
  return Date.now() - new Date(iso).getTime() <= minutes * 60_000;
}

export function calculateRiskScoreForUser(state: AppState, user: UserDto, identity: IdentityContext) {
  const recentLogs = state.securityLogs.filter((log) => log.userId === user.id && withinMinutes(log.timestamp, 10));
  const recentFailures = recentLogs.filter((log) => log.eventType.endsWith("failed")).length;
  const recentTransfers = state.transfers.filter((transfer) => transfer.fromUserId === user.id && withinMinutes(transfer.createdAt, 60)).length;
  const sharedFingerprintUsers = new Set(
    state.sessions
      .filter((session) => session.deviceFingerprint === identity.deviceFingerprint)
      .map((session) => session.userId)
  );
  const rapidActions = recentLogs.length;

  let score = 0;
  if (rapidActions >= 6) score += 20;
  if (rapidActions >= 10) score += 15;
  if (sharedFingerprintUsers.size >= 2) score += 25;
  if (recentFailures >= 3) score += 10;
  if (recentTransfers >= 3) score += 20;

  return score;
}

export function getSuspiciousUsers(state: AppState) {
  return state.users
    .map((user) => {
      const sessions = state.sessions.filter((session) => session.userId === user.id);
      const identity = sessions.at(-1)
        ? {
            ipLabel: sessions.at(-1)!.ipLabel,
            deviceFingerprint: sessions.at(-1)!.deviceFingerprint,
            userAgentLabel: sessions.at(-1)!.userAgentLabel
          }
        : { ipLabel: "ip-A", deviceFingerprint: "fingerprint-1", userAgentLabel: "browser-default" };

      return {
        userId: user.id,
        score: calculateRiskScoreForUser(state, user, identity)
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 10);
}
