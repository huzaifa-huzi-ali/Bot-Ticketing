import type { BotHttpClient, BotIdentity } from "./http.client";

export async function readAdminMetrics(client: BotHttpClient, identity: BotIdentity) {
  return client.request<{
    metrics: {
      totalUsers: number;
      totalBookings: number;
      blockedBookings: number;
      totalTransfers: number;
      activeCaptchas: number;
    };
  }>("/api/admin", { identity });
}

export async function getCaptcha(client: BotHttpClient, identity: BotIdentity) {
  return client.request<{ challenge: { id: string; status: string } | null }>("/api/captcha", { identity });
}

export async function solveCaptcha(client: BotHttpClient, identity: BotIdentity, answer = "7") {
  return client.request<{ ok: boolean; message: string }>("/api/captcha", {
    method: "POST",
    identity,
    body: { answer }
  });
}
