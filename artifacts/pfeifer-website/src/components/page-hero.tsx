import { Link, useRouterState } from "@tanstack/react-router";
import { HeroPicture } from "@/components/hero-picture";
import { useSiteContact } from "@/components/site-contact-provider";
import { galleryForPathname } from "@/lib/gallery-routes";
import { usePageHeroOverride } from "@/lib/page-heroes";

export function PageHero({
  image,
  overlay = 55,
  alt = "",
  eyebrow,
  title,
  lede,
  showCtas = false,
  primaryCtaLabel = "Get a Free Quote",
  compact = false,
  financingLink = false,
}: {
  image: string;
  overlay?: number;
  alt?: string;
  eyebrow?: string;
  title: string;
  lede?: string;
  showCtas?: boolean;
  primaryCtaLabel?: string;
  /** Shorter on phones, so the buttons show without a long scroll. */
  compact?: boolean;
  financingLink?: boolean;
}) {
  const contact = useSiteContact();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isServicePage = Boolean(galleryForPathname(pathname));
  const customHero = usePageHeroOverride(pathname, !isServicePage);
  const effectiveImage = customHero?.url || image;
  const effectiveOverlay = typeof customHero?.overlay === "number" ? customHero.overlay : overlay;
  const focusX = typeof customHero?.focusX === "number" ? customHero.focusX : 50;
  const focusY = typeof customHero?.focusY === "number" ? customHero.focusY : 50;
  const wash = Math.max(0, Math.min(80, effectiveOverlay)) / 100;
  return (
    <section
      className={`relative overflow-hidden bg-charcoal ${compact ? "md:min-h-[70vh]" : "min-h-[70vh]"}`}
    >
      <HeroPicture
        src={effectiveImage}
        alt={customHero?.alt || alt}
        style={{ objectPosition: `${focusX}% ${focusY}%` }}
      />
      <div className="absolute inset-0" style={{ backgroundColor: `rgba(28, 31, 36, ${wash})` }} />
      <div
        className={`relative mx-auto flex max-w-4xl flex-col items-center justify-center px-4 text-center text-paper ${
          compact ? "pb-10 pt-32 md:min-h-[70vh] md:pb-16 md:pt-44" : "min-h-[70vh] pb-16 pt-44"
        }`}
      >
        {eyebrow && (
          <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-cream">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-display text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
          {title}
        </h1>
        {lede && <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream/90">{lede}</p>}
        {showCtas ? (
          <div
            className={`mt-8 flex flex-wrap justify-center gap-3 ${compact ? "max-md:w-full max-md:flex-col max-md:*:justify-center" : ""}`}
          >
            <Link
              to="/contact/"
              className="inline-flex min-h-12 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
            >
              {primaryCtaLabel}
            </Link>
            <a
              href={contact.phoneHref}
              className="inline-flex min-h-12 items-center border border-paper px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-paper hover:text-pfeifer"
            >
              Call {contact.phone}
            </a>
          </div>
        ) : null}
        {financingLink ? (
          <Link
            to="/financing/"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-paper underline underline-offset-4 hover:text-cream"
          >
            Financing available: see your options
          </Link>
        ) : null}
      </div>
    </section>
  );
}
