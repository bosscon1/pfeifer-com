import { createFileRoute } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import { routeHead } from "@/lib/seo";

const FEATURES = [
  {
    title: "Pre-shrunk",
    body: "Wood dries evenly to minimize the tendency of freshly treated lumber to shrink, cup and warp.",
  },
  {
    title: "Faster Install",
    body: "Excess moisture is removed, allowing immediate painting, staining or sealing.",
  },
  {
    title: "Lighter",
    body: "Weighs less than freshly treated lumber. Easier to handle, cut and install.",
  },
  {
    title: "Costs More",
    body: "This is a flexible section where you can share anything you want. It could be details or some information about feature four.",
  },
] as const;

export const Route = createFileRoute("/decking-and-handrails/")({
  head: () =>
    routeHead({
      title: "Decking | Pfeifer Building Company",
      description:
        "Kiln-Dried After Treatment (KDAT) wood and modern decking options from Pfeifer Building Company.",
      path: "/decking-and-handrails/",
    }),
  component: DeckingPage,
});

function DeckingPage() {
  return (
    <main>
      <PageHero
        image="/images/hero-deck.jpg"
        alt="Custom wood and composite decking"
        eyebrow="Materials"
        title="Decking"
        lede="They don’t make pressure treated wood like they used to. Arsenic is bad for humans but it sure was great for pressure treated wood. We don’t love modern pressure treated wood, but you still have some options."
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="font-display text-2xl text-ink">
          <a
            href="https://www.yellawood.com/resources/product-education/what-is-kdat/"
            target="_blank"
            rel="noreferrer"
            className="text-pfeifer no-underline hover:underline"
          >
            Kiln-Dried After Treatment (KDAT) Wood
          </a>
        </h2>
        <p className="mt-4 leading-relaxed text-muted">
          Dried to its original moisture content in a controlled environment, the wood dries evenly
          to minimize the natural tendency of freshly treated lumber to shrink, cup or warp.
        </p>

        <InlinePhotoPlaceholder
          slotId="decking-kdat-lumber"
          label="Kiln-Dried After Treatment (KDAT) Lumber photo"
          reference="2025/05/kdat-lumber-1024x576.jpg"
          aspect="16/9"
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <section key={f.title} className="border border-line bg-cream/60 p-5">
              <h3 className="font-display text-xl text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </section>
          ))}
        </div>
      </article>
      <CtaBand />
    </main>
  );
}
