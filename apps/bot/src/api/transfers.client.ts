import type { TicketDto, TransferDto } from "@ticketing-lab/types";
import type { BotHttpClient, BotIdentity } from "./http.client";

export async function transferTicket(client: BotHttpClient, identity: BotIdentity, ticketId: string, toEmail: string) {
  return client.request<{ ok: boolean; transfer: TransferDto }>("/api/transfers", {
    method: "POST",
    identity,
    body: { ticketId, toEmail }
  });
}

export async function listOwnTickets(client: BotHttpClient, identity: BotIdentity, userId: string) {
  const payload = await client.request<{ ok: boolean; tickets: TicketDto[] }>("/api/tickets", {
    identity
  });
  return payload.tickets.filter((ticket) => ticket.ownerUserId === userId);
}
