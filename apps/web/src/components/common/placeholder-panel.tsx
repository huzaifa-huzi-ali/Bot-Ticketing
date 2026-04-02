type PlaceholderPanelProps = {
  title: string;
  description: string;
};

export function PlaceholderPanel({ title, description }: PlaceholderPanelProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6 py-12 text-ink">
      <section className="w-full max-w-2xl rounded-3xl bg-white p-10 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-signal">Bootstrap module</p>
        <h1 className="mt-4 text-3xl font-bold">{title}</h1>
        <p className="mt-3 text-slate-600">{description}</p>
      </section>
    </main>
  );
}
