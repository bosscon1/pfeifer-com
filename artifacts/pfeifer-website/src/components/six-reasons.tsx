import { REASONS } from "@/data/site";

export function SixReasons() {
  return (
    <section className="relative overflow-hidden border-b border-white/20 bg-gradient-to-br from-[#00265c] via-pfeifer to-[#1d6ad3] py-16 text-paper">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.14),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
          Why homeowners hire us
        </p>
        <h2 className="mt-2 font-display text-3xl text-paper">
          Six reasons to choose Pfeifer Building Company
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {REASONS.map((r) => (
            <article
              key={r.n}
              className="border border-white/20 bg-paper p-6 text-ink shadow-md"
            >
              <p className="font-display text-2xl text-pfeifer">{r.n}</p>
              <h3 className="mt-2 font-display text-xl text-ink">{r.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{r.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
