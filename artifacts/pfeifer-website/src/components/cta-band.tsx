import { Link } from "@tanstack/react-router";
import { SITE } from "@/data/site";

export function CtaBand({
  title = "Ready to talk through the job?",
  body = "Call the office or send the project type, city, and a few photos. We will tell you honestly if it is a fit.",
  contactLabel = "Request a bid",
  stacked = false,
  clientLogin = false,
}: {
  title?: string;
  body?: string;
  contactLabel?: string;
  /** Full-width, stacked buttons on phones. */
  stacked?: boolean;
  clientLogin?: boolean;
}) {
  return (
    <section className="relative overflow-hidden border-y border-white/20 bg-gradient-to-r from-[#00173b] via-pfeifer to-[#2d85eb] py-12 text-paper">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(186,230,253,0.28),transparent_48%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-3xl">{title}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/85">{body}</p>
        </div>
        <div className={`flex flex-wrap gap-3 ${stacked ? "max-md:w-full max-md:flex-col max-md:*:justify-center" : ""}`}>
          <a
            href={SITE.phoneHref}
            className="inline-flex min-h-12 items-center bg-paper px-5 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline"
          >
            Call {SITE.phone}
          </a>
          <Link
            to="/contact/"
            className="inline-flex min-h-12 items-center border border-paper px-5 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline"
          >
            {contactLabel}
          </Link>
          {clientLogin ? (
            <a
              href={SITE.clientLoginUrl}
              className="inline-flex min-h-12 items-center border border-paper px-5 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline"
            >
              Client Login
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
