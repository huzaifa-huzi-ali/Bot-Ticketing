import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import { readState } from "../../lib/store";

type PageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function EventsPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [state, params] = await Promise.all([readState(), searchParams ?? Promise.resolve({ message: undefined })]);
  const rawMessage = params.message;
  const message = typeof rawMessage === "string" ? rawMessage : "";

  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-ink">Events</h1>
            <p className="mt-2 text-slate-600">Welcome, {user.name}. Book tickets and observe the local defenses.</p>
          </div>
          <form action="/api/auth?action=logout" method="post">
            <button className="rounded-full border border-slate-300 px-4 py-2 font-semibold">Logout</button>
          </form>
        </div>
        {message ? <p className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">{message}</p> : null}
        <div className="grid gap-4 md:grid-cols-2">
          {state.events.map((event) => (
            <section key={event.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-semibold text-ink">{event.title}</h2>
              <p className="mt-1 text-slate-600">{event.venue}</p>
              <p className="mt-1 text-slate-600">{new Date(event.eventDate).toLocaleString()}</p>
              <p className="mt-4 text-sm text-slate-500">Available: {event.availableTickets} / {event.totalTickets}</p>
              <form action="/api/bookings" method="post" className="mt-5 space-y-3">
                <input type="hidden" name="eventId" value={event.id} />
                <input name="quantity" type="number" min="1" max="4" defaultValue="1" className="w-full rounded-2xl border px-4 py-3" />
                <button className="w-full rounded-2xl bg-accent px-4 py-3 font-semibold text-white">Book Ticket</button>
              </form>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
