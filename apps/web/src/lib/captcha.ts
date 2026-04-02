import type { AppState } from "@ticketing-lab/types";

export function shouldTriggerCaptcha(riskScore: number, threshold = 50) {
  return riskScore >= threshold;
}

export function getPendingCaptcha(state: AppState, userId: string) {
  return state.captchaChallenges.find((challenge) => challenge.userId === userId && challenge.status === "PENDING");
}
