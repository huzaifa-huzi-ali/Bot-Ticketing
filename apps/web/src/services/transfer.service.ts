import { getCurrentUser, getIdentityContext } from "../lib/auth";
import { createTransfer, createAlert, createSecurityLog, readState, updateState } from "../lib/store";

export async function createTransferService() {
  return {
    async transferTicket(ticketId: string, toEmail: string) {
      const actor = await getCurrentUser();
      if (!actor) {
        throw new Error("Authentication required");
      }
      const identity = await getIdentityContext();

      return updateState((state) => {
        const ticket = state.tickets.find((entry) => entry.id === ticketId);
        if (!ticket || ticket.ownerUserId !== actor.id) {
          throw new Error("Ticket not found or not owned by current user.");
        }

        const recipient = state.users.find((user) => user.email.toLowerCase() === toEmail.toLowerCase());
        if (!recipient) {
          throw new Error("Recipient user not found.");
        }
        if (recipient.id === actor.id) {
          throw new Error("Transfer must target another user.");
        }

        const recentTransfers = state.transfers.filter(
          (transfer) => transfer.fromUserId === actor.id && Date.now() - new Date(transfer.createdAt).getTime() < 60 * 60_000
        ).length;

        if (recentTransfers >= 3) {
          const alert = createAlert("TRANSFER_ANOMALY", "HIGH", "Transfer limit exceeded for the last hour.", actor.id);
          state.adminAlerts.push(alert);
          state.securityLogs.push(
            createSecurityLog("transfer_blocked", "/api/transfers", 60, "Transfer limit exceeded.", identity, actor.id)
          );
          throw new Error("Transfer limit exceeded for the last hour.");
        }

        ticket.ownerUserId = recipient.id;
        ticket.status = "TRANSFERRED";
        ticket.transferredAt = new Date().toISOString();

        const transfer = createTransfer(ticket.id, actor.id, recipient.id);
        state.transfers.push(transfer);
        state.securityLogs.push(
          createSecurityLog("transfer_success", "/api/transfers", 10, "Ticket transferred.", identity, actor.id)
        );
        return transfer;
      });
    },
    async listTransfers() {
      const state = await readState();
      return state.transfers;
    }
  };
}
