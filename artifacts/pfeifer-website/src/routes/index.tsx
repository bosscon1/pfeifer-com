import { responsiveImage } from "@/lib/responsive-image";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { CtaBand } from "@/components/cta-band";
import { HeroVideo } from "@/components/hero-video";
import { FinancingSection } from "@/components/financing-section";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { ReviewBanner } from "@/components/review-banner";
import { ServiceFaqSection } from "@/components/service-page";
import { PRIORITY_CITIES, SERVICES, SITE, TEAM } from "@/data/site";
import { orderedFaqs } from "@/lib/faq";
import { useFaqs } from "@/lib/faq-store";
import { withBase } from "@/lib/preview-base";
import { routeHead } from "@/lib/seo";
import { loadGalleryAlbum } from "@/lib/gallery.functions";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbums } from "@/lib/php-bridge";

const TRUST_POINTS = [
  "Building and remodeling since 1997",
  "Licensed general contractor with $3 million in liability insurance",
  "500+ construction permits pulled in Fayette and Coweta Counties in the last 10 years",
  "Trex Certified Pro",
  "Fixed-price and cost-plus contract options",
] as const;

const SERVICE_GALLERIES = [
  { href: "/decks-by-pfeifer/", category: "decks" },
  { href: "/kitchens/", category: "kitchens" },
  { href: "/bathroom-remodels/", category: "bathrooms" },
  { href: "/detached-garages/", category: "garages" },
  { href: "/home-addition-contractor/", category: "additions" },
  { href: "/basement-remodels/", category: "basements" },
  { href: "/commercial-buildings/", category: "commercial" },
  { href: "/covered-porches-by-pfeifer/", category: "porches" },
  { href: "/outdoor-living/", category: "outdoor-spaces" },
] as const;

export const Route = createFileRoute("/")({
  loader: async () => {
    const images = await Promise.all(
      SERVICE_GALLERIES.map(async ({ href, category }) => {
        try {
          const album = await loadGalleryAlbum({ data: { category } });
          return [href, album.featuredUrl] as const;
        } catch {
          // Match the category pages' fallback when gallery data is unavailable.
          return [href, null] as const;
        }
      }),
    );
    return { serviceImages: Object.fromEntries(images) };
  },
  head: () => {
    const base = routeHead({
      title: "Home Additions & Remodeling | Peachtree City, GA | Pfeifer",
      description:
        "Pfeifer Building Company builds home additions, detached garages, porches and decks and remodels kitchens and baths in Peachtree City, Tyrone and nearby towns.",
      path: "/",
      image: "/images/hero-porch.jpg",
    });
    return base;
  },
  component: Home,
});

function Home() {
  const homeFaqs = orderedFaqs(useFaqs())
    .filter((f) => f.onHome)
    .map((f) => ({ q: f.question, a: f.answer }));
  const { serviceImages: initialImages } = Route.useLoaderData();
  const [serviceImages, setServiceImages] = useState<Record<string, string | null>>(initialImages);

  useEffect(() => {
    if (!isLivePfeiferHost()) return;
    let active = true;
    void phpLoadPublicGalleryAlbums().then((albums) => {
      if (!active || !albums) return;
      const next: Record<string, string | null> = { ...initialImages };
      for (const { href, category } of SERVICE_GALLERIES) {
        const featured = albums[category]?.featuredUrl;
        if (featured) next[href] = featured;
      }
      setServiceImages(next);
    });
    return () => {
      active = false;
    };
  }, [initialImages]);
  return (
    <main>
      <section className="relative min-h-dvh overflow-hidden bg-charcoal">
        <HeroVideo src="/videos/hero-home.mp4" poster="/images/hero-porch.jpg" />
        <div className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/45 to-ink/30" />
        <div className="relative mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-4 pb-24 pt-28 text-center text-paper md:pb-20 md:pt-44">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-cream">
            Fayette & Coweta Counties · Since 1997
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Home Additions, Garages and Remodeling in Peachtree City, Tyrone and Nearby Towns
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/90 md:text-lg">
            Pfeifer Building Company is a licensed general contractor based in Tyrone, GA, building
            home additions, detached garages, covered porches and decks, and remodeling kitchens,
            bathrooms and basements across Fayette and Coweta counties since 1997.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/contact/"
              className="inline-flex min-h-12 items-center bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark"
            >
              Get a Free Quote
            </Link>
            <a
              href={SITE.phoneHref}
              className="inline-flex min-h-12 items-center border border-paper px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-paper hover:text-pfeifer"
            >
              Call {SITE.phone}
            </a>
            <a
              href={SITE.clientLoginUrl}
              className="inline-flex min-h-12 items-center border border-paper px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-paper hover:text-pfeifer"
            >
              Client Login
            </a>
          </div>
          <Link
            to="/financing/"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-paper underline underline-offset-4 hover:text-cream"
          >
            Financing available: see your options
          </Link>
        </div>
      </section>

      <section className="bg-paper py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-2 md:items-center">
          <InlinePhotoPlaceholder
            slotId="home-story"
            label="The Pfeifer Building Co. Story — Featured photo"
            reference="2025/02/IMG_2152025112250.png"
            className="my-0"
          />
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-pfeifer">
              Our Story
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink md:text-4xl">
              The Pfeifer Building Co. Story
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              Founded in 1997 by Homebuilders with a passion for home renovation, Pfeifer Building
              Company began its journey to redefine the home renovation and remodeling industry in
              Fayette and Coweta Counties, focusing on quality and customer service.
            </p>
            <Link
              to="/about/"
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline"
            >
              READ OUR STORY <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <FinancingSection />

      <section className="relative overflow-hidden border-y border-white/20 bg-gradient-to-r from-[#00173b] via-pfeifer to-[#2d85eb] py-16 text-paper">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(186,230,253,0.28),transparent_48%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-bold text-paper md:text-5xl">
              Our Services
            </h2>
            <p className="mt-3 text-paper/85">
              If your project category isn’t listed, no worries! Have a chat with us and we’ll let you
              know if we can tackle your project. Select a service below to explore our work.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <Link
                key={s.href}
                to={s.href}
                className="group overflow-hidden border border-white/20 bg-paper text-ink no-underline shadow-md"
              >
                <img
                  {...responsiveImage(serviceImages[s.href] || s.image, "(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw")}
                  alt={s.title}
                  width={1200}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="aspect-16/10 w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="font-display text-xl text-ink group-hover:text-pfeifer">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.blurb}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-pfeifer">
              Why Pfeifer
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink">
              Why Homeowners Choose Pfeifer
            </h2>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TRUST_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 border border-line bg-paper p-4 text-sm leading-relaxed text-ink"
              >
                <Check className="mt-0.5 size-4 shrink-0 text-pfeifer" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-white/15 bg-gradient-to-r from-[#171a1f] via-[#2c323c] to-[#525c6b] py-16 text-cream">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(226,232,240,0.18),transparent_48%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl text-paper">Numbers speak for themselves.</h2>
            <p className="mt-3 text-cream/75">
              Pfeifer Building Company has been around for a long time, and we’ll still be here for
              awhile. Choose the company you can trust to follow through with your next project.
            </p>
          </div>
          <div className="mt-10 grid gap-8 text-center sm:grid-cols-3">
            <div>
              <p className="font-display text-5xl text-paper">&gt;1500</p>
              <p className="mt-2 text-sm text-cream/75">
                Over 1500 satisfied customers in Fayette and Coweta Counties alone, and growing every
                day.
              </p>
            </div>
            <div>
              <p className="font-display text-5xl text-paper">98%</p>
              <p className="mt-2 text-sm text-cream/75">98% Customer satisfaction rate.</p>
            </div>
            <div>
              <p className="font-display text-5xl text-paper">500+</p>
              <p className="mt-2 text-sm text-cream/75">
                Construction Permits pulled by Pfeifer in Fayette and Coweta Counties, and that’s just
                in the last 10 years.
              </p>
            </div>
          </div>
        </div>
      </section>

      <ReviewBanner />

      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl text-ink">Meet The Pfeifer Team</h2>
            <p className="mt-3 text-muted">
              Our experienced team brings together a diverse range of skills and expertise to deliver
              exceptional results for your next construction or remodeling project. From creative
              visionaries like Duey Pfeifer to meticulous strategists like Brooks, we work seamlessly
              together to meet and exceed our clients’ expectations.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM.map((m) => (
              <article key={m.name} className="border border-line p-4">
                <InlinePhotoPlaceholder
                  slotId={m.homeSlotId}
                  label={`${m.shortName} portrait`}
                  reference={m.homePhotoReference}
                  aspect="1/1"
                  className="my-0"
                />
                <h3 className="mt-4 font-display text-xl text-ink">{m.shortName}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-pfeifer">
                  {m.role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{m.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-white/20 bg-gradient-to-r from-[#00173b] via-pfeifer to-[#2d85eb] py-16 text-paper">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(186,230,253,0.28),transparent_48%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl text-paper">Our process is simple.</h2>
            <p className="mt-3 text-paper/85">
              Experience a streamlined approach from start to finish. Building across Fayette and
              Coweta counties since 1997, we’ve smoothed the edges and ironed out the wrinkles in
              the process. It all starts with communication.
            </p>
          </div>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Initial Consultation",
                b: "Discuss your ideas and preferences with our Project Managers so we can begin to make a plan that fits your ideas.",
              },
              {
                n: "02",
                t: "Design & Planning",
                b: "Pfeifer will design your project, pull any necessary permits, and coordinate all aspects of the job.",
              },
              {
                n: "03",
                t: "Construction Phase",
                b: "Our skilled employees and contractors will order any materials, call in any inspections, install your project to spec, and get the job done.",
              },
            ].map((s) => (
              <li key={s.n} className="border border-white/20 bg-paper p-6 text-ink shadow-md">
                <p className="font-display text-2xl text-pfeifer">{s.n}</p>
                <h3 className="mt-2 font-display text-xl text-ink">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl text-ink">Recent Covered Porch (before and after)</h2>
            <p className="mt-2 text-muted">
              Recent Deck and Covered Porch renovation in Peachtree City, GA
            </p>
          </div>
          <BeforeAfterSlider
            before={{
              slotId: "home-porch-before",
              label: "Recent Covered Porch — Before photo",
              reference: "2025/10/20250916_124852-scaled.jpg",
            }}
            after={{
              slotId: "home-porch-after",
              label: "Recent Covered Porch — After photo",
              reference: "2025/10/20251021_090428-scaled.jpg",
            }}
            className="mt-8"
            gridClassName="grid gap-4 md:grid-cols-2"
            sliderClassName="mx-auto max-w-4xl"
          />
        </div>
      </section>

      <section className="border-t border-line bg-pfeifer-light/45 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-pfeifer">
              Fayette & Coweta Counties
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink">Where We Work</h2>
            <p className="mt-2 text-base text-muted">
              Based in Tyrone, GA, we build and remodel across Fayette and Coweta counties.
            </p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRIORITY_CITIES.map((city) => (
              <li key={city.href}>
                <Link
                  to={city.href}
                  className="group flex min-h-12 items-center justify-between border border-line bg-paper px-5 py-3 text-sm font-semibold text-ink no-underline transition-colors hover:border-pfeifer hover:text-pfeifer"
                >
                  <span>{city.name}, GA</span>
                  <ArrowRight className="size-4 shrink-0 text-pfeifer transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 text-center">
            <Link
              to="/service-area/"
              className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline hover:underline"
            >
              <span>See our full service area</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {homeFaqs.length > 0 ? (
        <ServiceFaqSection
          band={{
            eyebrow: "FAQ",
            heading: "Common Questions",
            intro:
              "Straight answers about our service area, permitting, licensing, and fixed-price or cost-plus contracts.",
            ctaHeading: "Have a project in mind?",
            ctaBody:
              "Send us your town, project type, and a few details — we’ll give you an honest answer on scope and next steps.",
            secondaryLink: {
              href: "/frequently-asked-questions/",
              label: "Read all frequently asked questions",
            },
            faqs: homeFaqs,
          }}
        />
      ) : null}

      <CtaBand clientLogin />
    </main>
  );
}
