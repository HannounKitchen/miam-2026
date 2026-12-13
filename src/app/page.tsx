export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="mb-6 text-sm font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
        Hannoun&rsquo;s Kitchen
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight text-[var(--ink)] sm:text-6xl">
        La nouvelle cuisine
        <br />
        arrive bientôt
      </h1>
      <p className="mt-6 max-w-md text-base text-[var(--muted)]">
        127 recettes de cuisine familiale française, séfarade, ashkénaze et du
        Moyen-Orient. Le site fait peau neuve.
      </p>
      <div className="mt-10 h-px w-16 bg-[var(--accent)]" />
      <p className="mt-10 text-sm text-[var(--muted)]">
        En construction &middot; 2026
      </p>
    </main>
  );
}
