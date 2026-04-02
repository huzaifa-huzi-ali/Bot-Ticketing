import type { IdentityContext } from "@ticketing-lab/types";

export function normalizeIdentityLabels(labels: Partial<IdentityContext>): IdentityContext {
  return {
    ipLabel: labels.ipLabel ?? "ip-A",
    deviceFingerprint: labels.deviceFingerprint ?? "fingerprint-1",
    userAgentLabel: labels.userAgentLabel ?? "browser-default"
  };
}
