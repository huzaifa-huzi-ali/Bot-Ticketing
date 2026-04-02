import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import { readState } from "../../lib/store";

type PageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function TicketsPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [state, params] = await Promise.all([readState(), searchParams ?? Promise.resolve({ message: undefined })]);
  const rawMessage = params.message;
  const message = typeof rawMessage === "string" ? rawMessage : "";
  const tickets = state.tickets.filter((ticket) => ticket.ownerUserId === user.id);

  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-ink">Your Tickets</h1>
          <p className="mt-2 text-slate-600">Review booked tickets and move to transfer testing when ready.</p>
          {message ? <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm">{message}</p> : null}
        </div>
        <div className="grid gap-4">
          {tickets.length === 0 ? (
            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-slate-600">No tickets booked yet.</p>
              <Link href="/events" className="mt-4 inline-block font-semibold text-accent">Browse events</Link>
            </section>
          ) : (
            tickets.map((ticket) => {
              const event = state.events.find((entry) => entry.id === ticket.eventId);
              return (
                <section key={ticket.id} className="rounded-3xl bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-ink">{event?.title ?? "Unknown event"}</h2>
                  <p className="mt-2 text-sm text-slate-600">Ticket ID: {ticket.id}</p>
                  <p className="text-sm text-slate-600">Status: {ticket.status}</p>
                </section>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
