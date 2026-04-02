import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import { readState } from "../../lib/store";

type PageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function TransfersPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [state, params] = await Promise.all([readState(), searchParams ?? Promise.resolve({ message: undefined })]);
  const rawMessage = params.message;
  const message = typeof rawMessage === "string" ? rawMessage : "";
  const tickets = state.tickets.filter((ticket) => ticket.ownerUserId === user.id);

  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-ink">Ticket Transfers</h1>
          <p className="mt-2 text-slate-600">Transfer tickets to another local test user and watch anomaly detection react.</p>
          {message ? <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm">{message}</p> : null}
        </div>
        <div className="grid gap-4">
          {tickets.length === 0 ? (
            <section className="rounded-3xl bg-white p-6 shadow-sm text-slate-600">Book tickets first to test transfers.</section>
          ) : (
            tickets.map((ticket) => {
              const event = state.events.find((entry) => entry.id === ticket.eventId);
              return (
                <section key={ticket.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-ink">{event?.title ?? "Unknown event"}</h2>
                  <p className="mt-2 text-sm text-slate-600">Ticket ID: {ticket.id}</p>
                  <form action="/api/transfers" method="post" className="mt-4 flex flex-col gap-3 md:flex-row">
                    <input type="hidden" name="ticketId" value={ticket.id} />
                    <input
                      type="email"
                      name="toEmail"
                      required
                      placeholder="Recipient email"
                      className="flex-1 rounded-2xl border px-4 py-3"
                    />
                    <button className="rounded-2xl bg-accent px-5 py-3 font-semibold text-white">Transfer</button>
                  </form>
                </section>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
