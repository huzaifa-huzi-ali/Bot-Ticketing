export default async function LoginPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const params = (await searchParams) ?? {};
  const message = typeof params.message === "string" ? params.message : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6 py-12">
      <form action="/api/auth?action=login" method="post" className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-ink">Login</h1>
        <p className="mt-2 text-slate-600">Use `alice@ticketing-lab.local` / `Password123!` or any account you create.</p>
        {message ? <p className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p> : null}
        <div className="mt-6 space-y-4">
          <input name="email" type="email" required placeholder="Email" className="w-full rounded-2xl border px-4 py-3" />
          <input name="password" type="password" required placeholder="Password" className="w-full rounded-2xl border px-4 py-3" />
          <button className="w-full rounded-2xl bg-accent px-4 py-3 font-semibold text-white">Login</button>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Need a test account? <a href="/signup" className="font-semibold text-accent">Sign up</a>
        </p>
      </form>
    </main>
  );
}
