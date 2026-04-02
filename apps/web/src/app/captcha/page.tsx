import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import { getPendingCaptcha } from "../../lib/captcha";
import { readState } from "../../lib/store";

type PageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function CaptchaPage({ searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [state, params] = await Promise.all([readState(), searchParams ?? Promise.resolve({ message: undefined })]);
  const rawMessage = params.message;
  const message = typeof rawMessage === "string" ? rawMessage : "";
  const challenge = getPendingCaptcha(state, user.id);

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6 py-12">
      <section className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-ink">Mock CAPTCHA Challenge</h1>
        <p className="mt-3 text-slate-600">
          This lab uses a safe local puzzle instead of a real CAPTCHA. Answer the challenge to continue booking.
        </p>
        {message ? <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm">{message}</p> : null}
        {challenge ? (
          <form action="/api/captcha" method="post" className="mt-6 space-y-4">
            <p className="rounded-2xl bg-amber-50 px-4 py-4 text-amber-900">
              Challenge: what is <strong>3 + 4</strong>?
            </p>
            <input name="answer" required placeholder="Your answer" className="w-full rounded-2xl border px-4 py-3" />
            <button className="w-full rounded-2xl bg-accent px-4 py-3 font-semibold text-white">Submit</button>
          </form>
        ) : (
          <p className="mt-6 text-slate-600">No pending challenge right now. You can go back to the event list.</p>
        )}
      </section>
    </main>
  );
}
