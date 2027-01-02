import { Link } from "@tanstack/react-router";
import { ArrowRight, CreditCard } from "lucide-react";

export function FinancingSection() {
  return (
    <section
      className="border-y border-line bg-cream py-12 md:py-14"
      aria-labelledby="financing-heading"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-6 border border-line border-l-4 border-l-pfeifer bg-paper p-6 shadow-sm md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:p-8">
          <div className="flex size-14 items-center justify-center bg-pfeifer-light text-pfeifer">
            <CreditCard className="size-7" aria-hidden="true" />
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-pfeifer">
              Flexible project planning
            </p>
            <h2 id="financing-heading" className="mt-2 font-display text-2xl text-ink">
              Financing for your project
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Pfeifer offers financing through third-party financing services. Contact our team to
              ask about current options and details for your project.
            </p>
            <Link
              to="/financing/"
              className="mt-2 inline-block text-sm font-semibold text-pfeifer underline hover:text-pfeifer-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pfeifer"
            >
              Learn more about financing options
            </Link>
          </div>
          <Link
            to="/contact/"
            className="inline-flex min-h-12 items-center justify-center gap-2 border border-pfeifer px-5 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline transition-colors hover:bg-pfeifer hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pfeifer"
          >
            Ask about financing
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
