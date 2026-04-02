import type { BookingDto } from "@ticketing-lab/types";
import { getCurrentUser, getIdentityContext } from "../lib/auth";
import { getPendingCaptcha, shouldTriggerCaptcha } from "../lib/captcha";
import { consumeRateLimit } from "../lib/rate-limit";
import { calculateRiskScoreForUser } from "../lib/risk-engine";
import {
  createAlert,
  createBooking,
  createCaptchaChallenge,
  createSecurityLog,
  createTicket,
  readState,
  updateState
} from "../lib/store";

type BookingResult = {
  booking: BookingDto;
  captchaRequired?: boolean;
  message: string;
};

export async function createBookingService() {
  return {
    async enqueueBooking(eventId: string, quantity: number): Promise<BookingResult> {
      const actor = await getCurrentUser();
      if (!actor) {
        throw new Error("Authentication required");
      }

      const identity = await getIdentityContext();

      return updateState((state) => {
        const event = state.events.find((entry) => entry.id === eventId);
        if (!event) {
          throw new Error("Event not found.");
        }

        const limit = consumeRateLimit(state, "booking", actor.id, 5, 60_000);
        const riskScore = calculateRiskScoreForUser(state, actor, identity);
        const pendingCaptcha = getPendingCaptcha(state, actor.id);

        if (!limit.allowed) {
          const booking = createBooking(actor.id, eventId, quantity, riskScore + 20, "BLOCKED");
          state.bookings.push(booking);
          state.securityLogs.push(
            createSecurityLog("booking_blocked", "/api/bookings", riskScore + 20, "Booking blocked by rate limiting.", identity, actor.id)
          );
          state.adminAlerts.push(
            createAlert("REQUEST_SPIKE", "HIGH", "Booking rate limit triggered.", actor.id)
          );
          return { booking, message: "Booking blocked by rate limiting." };
        }

        if (pendingCaptcha || shouldTriggerCaptcha(riskScore)) {
          const challenge = pendingCaptcha ?? createCaptchaChallenge(actor.id, "Suspicious booking behavior");
          if (!pendingCaptcha) {
            state.captchaChallenges.push(challenge);
            state.adminAlerts.push(
              createAlert("CAPTCHA_VOLUME", "MEDIUM", "Captcha challenge triggered for booking flow.", actor.id)
            );
          }
          const booking = createBooking(actor.id, eventId, quantity, riskScore, "BLOCKED");
          state.bookings.push(booking);
          state.securityLogs.push(
            createSecurityLog("booking_captcha", "/api/bookings", riskScore, "Captcha required before booking.", identity, actor.id)
          );
          return {
            booking,
            captchaRequired: true,
            message: "Captcha required before booking can continue."
          };
        }

        const existingConfirmedForEvent = state.bookings
          .filter((entry) => entry.userId === actor.id && entry.eventId === eventId && entry.bookingStatus === "CONFIRMED")
          .reduce((sum, entry) => sum + entry.quantity, 0);

        if (existingConfirmedForEvent + quantity > 4) {
          const booking = createBooking(actor.id, eventId, quantity, riskScore + 10, "BLOCKED");
          state.bookings.push(booking);
          state.securityLogs.push(
            createSecurityLog("booking_blocked", "/api/bookings", riskScore + 10, "Per-user event cap reached.", identity, actor.id)
          );
          return { booking, message: "Per-user booking cap reached for this event." };
        }

        if (event.availableTickets < quantity) {
          const booking = createBooking(actor.id, eventId, quantity, riskScore + 10, "FAILED");
          state.bookings.push(booking);
          state.securityLogs.push(
            createSecurityLog("booking_failed", "/api/bookings", riskScore + 10, "Insufficient ticket inventory.", identity, actor.id)
          );
          return { booking, message: "Not enough tickets available." };
        }

        event.availableTickets -= quantity;
        const booking = createBooking(actor.id, eventId, quantity, riskScore, "CONFIRMED");
        state.bookings.push(booking);

        for (let index = 0; index < quantity; index += 1) {
          state.tickets.push(createTicket(actor.id, event.id));
        }
        state.securityLogs.push(
          createSecurityLog("booking_success", "/api/bookings", riskScore, "Booking confirmed.", identity, actor.id)
        );

        return { booking, message: "Booking confirmed." };
      });
    },
    async listBookings() {
      const state = await readState();
      return state.bookings;
    }
  };
}
