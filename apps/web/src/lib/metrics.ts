import type { AppState, DashboardSnapshot } from "@ticketing-lab/types";
import { getSuspiciousUsers } from "./risk-engine";

export function summarizeMetrics(state: AppState): DashboardSnapshot {
  return {
    totalUsers: state.users.length,
    totalEvents: state.events.length,
    totalBookings: state.bookings.length,
    blockedBookings: state.bookings.filter((booking) => booking.bookingStatus === "BLOCKED").length,
    totalTransfers: state.transfers.length,
    activeCaptchas: state.captchaChallenges.filter((challenge) => challenge.status === "PENDING").length,
    suspiciousUsers: getSuspiciousUsers(state)
  };
}
