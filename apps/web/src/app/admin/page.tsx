import { readState } from "../../lib/store";
import { summarizeMetrics } from "../../lib/metrics";

export default async function AdminPage() {
  const state = await readState();
  const metrics = summarizeMetrics(state);

  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-ink">Admin Dashboard</h1>
              <p className="mt-2 text-slate-600">Observe bookings, suspicious users, captcha triggers, and alerts.</p>
            </div>
            <form action="/api/admin?action=reset" method="post">
              <button className="rounded-2xl border border-slate-300 px-4 py-2 font-semibold">Reset Lab State</button>
            </form>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Users</p><p className="mt-2 text-3xl font-bold">{metrics.totalUsers}</p></div>
          <div className="rounded-3xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Bookings</p><p className="mt-2 text-3xl font-bold">{metrics.totalBookings}</p></div>
          <div className="rounded-3xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Blocked</p><p className="mt-2 text-3xl font-bold">{metrics.blockedBookings}</p></div>
          <div className="rounded-3xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Transfers</p><p className="mt-2 text-3xl font-bold">{metrics.totalTransfers}</p></div>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-ink">Suspicious Users</h2>
            <div className="mt-4 space-y-3">
              {metrics.suspiciousUsers.length === 0 ? (
                <p className="text-slate-600">No suspicious users yet.</p>
              ) : (
                metrics.suspiciousUsers.map((entry) => (
                  <div key={entry.userId} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <span className="text-sm">{entry.userId}</span>
                    <strong>{entry.score}</strong>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-ink">Recent Alerts</h2>
            <div className="mt-4 space-y-3">
              {state.adminAlerts.slice(-8).reverse().map((alert) => (
                <div key={alert.id} className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="font-semibold">{alert.alertType}</p>
                  <p className="text-sm text-slate-600">{alert.description}</p>
                </div>
              ))}
              {state.adminAlerts.length === 0 ? <p className="text-slate-600">No alerts yet.</p> : null}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-ink">Recent Security Logs</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-slate-500">
                  <th className="pb-3 pr-4">Time</th>
                  <th className="pb-3 pr-4">Event</th>
                  <th className="pb-3 pr-4">Risk</th>
                  <th className="pb-3 pr-4">Message</th>
                </tr>
              </thead>
              <tbody>
                {state.securityLogs.slice(-15).reverse().map((log) => (
                  <tr key={log.id} className="border-t border-slate-100">
                    <td className="py-3 pr-4">{new Date(log.timestamp).toLocaleTimeString()}</td>
                    <td className="py-3 pr-4">{log.eventType}</td>
                    <td className="py-3 pr-4">{log.riskScore}</td>
                    <td className="py-3 pr-4">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
