import type { AppState } from "@ticketing-lab/types";
import { createId } from "./ids";

export function buildRateLimitKey(scope: string, value: string) {
  return `${scope}:${value}`;
}

export function consumeRateLimit(state: AppState, keyName: string, keyValue: string, max: number, windowMs: number) {
  const windowStart = new Date(Date.now() - windowMs).toISOString();
  const existing = state.rateLimitCounters.find(
    (counter) => counter.keyName === keyName && counter.keyValue === keyValue
  );

  if (!existing || existing.windowStart < windowStart) {
    if (existing) {
      existing.counter = 1;
      existing.windowStart = new Date().toISOString();
    } else {
      state.rateLimitCounters.push({
        id: createId("rl"),
        keyName,
        keyValue,
        counter: 1,
        windowStart: new Date().toISOString()
      });
    }
    return { allowed: true, counter: 1 };
  }

  existing.counter += 1;
  return { allowed: existing.counter <= max, counter: existing.counter };
}
