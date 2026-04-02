import Link from "next/link";
import { getCurrentUser } from "../lib/auth";
import { summarizeMetrics } from "../lib/metrics";
import { readState } from "../lib/store";

export default async function HomePage() {
  const [user, state] = await Promise.all([getCurrentUser(), readState()]);
  const metrics = summarizeMetrics(state);

  return (
    <main className="min-h-screen bg-mist px-6 py-10 text-ink">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-signal">Local Lab</p>
          <h1 className="mt-3 text-4xl font-bold">Ticketing Bot Detection Lab</h1>
          <p className="mt-4 max-w-3xl text-slate-600">
            A fully local training environment for testing ticket-booking flows, abuse patterns, and defensive controls.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={user ? "/events" : "/login"} className="rounded-full bg-accent px-5 py-3 font-semibold text-white">
              {user ? "Open Event Marketplace" : "Login"}
            </Link>
            <Link href="/admin" className="rounded-full border border-slate-300 px-5 py-3 font-semibold">
              View Admin Dashboard
            </Link>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Users</p>
            <p className="mt-2 text-3xl font-bold">{metrics.totalUsers}</p>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Bookings</p>
            <p className="mt-2 text-3xl font-bold">{metrics.totalBookings}</p>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Active Captchas</p>
            <p className="mt-2 text-3xl font-bold">{metrics.activeCaptchas}</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Link href="/events" className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Ticket Marketplace</h2>
            <p className="mt-2 text-slate-600">Browse events, submit bookings, and observe local defense behavior.</p>
          </Link>
          <Link href="/transfers" className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Transfer Lab</h2>
            <p className="mt-2 text-slate-600">Move tickets between test accounts and inspect anomaly controls.</p>
          </Link>
        </section>
      </div>
    </main>
  );
}
