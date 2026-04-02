import { readState } from "../lib/store";

export async function createTicketService() {
  return {
    async listTickets(userId?: string) {
      const state = await readState();
      return userId ? state.tickets.filter((ticket) => ticket.ownerUserId === userId) : state.tickets;
    }
  };
}
