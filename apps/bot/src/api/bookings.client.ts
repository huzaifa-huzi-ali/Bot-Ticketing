import type { BookingDto, EventDto } from "@ticketing-lab/types";
import type { BotHttpClient, BotIdentity } from "./http.client";

export async function listEvents(client: BotHttpClient, identity: BotIdentity) {
  const payload = await client.request<{ events: EventDto[] }>("/api/events", { identity });
  return payload.events;
}

export async function createBooking(client: BotHttpClient, identity: BotIdentity, eventId: string, quantity: number) {
  return client.request<{ booking: BookingDto; captchaRequired?: boolean; message: string }>("/api/bookings", {
    method: "POST",
    identity,
    body: { eventId, quantity }
  });
}
