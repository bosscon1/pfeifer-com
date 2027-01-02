import { readableAlt } from "@/lib/image-alt";
import { Link } from "@tanstack/react-router";
import { BeforeAfterSlider } from "@/components/before-after-slider";
import { CtaBand } from "@/components/cta-band";
import { InlinePhotoPlaceholder } from "@/components/inline-photo-placeholder";
import { PageHero } from "@/components/page-hero";
import type { Article, ArticleBlock } from "@/data/articles";
import { articleIso, articleTags, blogArticles, TAG_LABEL, type Tag } from "@/data/taxonomy";
import { articlePhotoSlotId } from "@/lib/inline-photos";

function renderBlock(block: ArticleBlock, idx: number, articleHref: string, projectName: string) {
  if (block.type === "heading") {
    const eyebrow = block.eyebrow ? (
      <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
        {block.eyebrow}
      </p>
    ) : null;
    if (block.level === 2) {
      return (
        <div key={idx} className="mt-10 first:mt-0">
          {eyebrow}
          <h2 className="mt-1 font-display text-2xl text-ink">{block.text}</h2>
        </div>
      );
    }
    if (block.level === 3) {
      return (
        <div key={idx} className="mt-8 first:mt-0">
          {eyebrow}
          <h3 className="mt-1 font-display text-xl text-ink">{block.text}</h3>
        </div>
      );
    }
    if (block.level === 4) {
      return (
        <div key={idx} className="mt-6 first:mt-0">
          {eyebrow}
          <h4 className="mt-1 font-sans text-lg font-bold text-ink">{block.text}</h4>
        </div>
      );
    }
    return (
      <div key={idx} className="mt-2">
        {eyebrow}
        <h5 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
          {block.text}
        </h5>
      </div>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p key={idx} className="mt-4 whitespace-pre-line leading-relaxed text-muted">
        {block.text}
      </p>
    );
  }

  if (block.type === "list") {
    return (
      <ul key={idx} className="mt-4 space-y-2.5 border-l-2 border-pfeifer/40 pl-5">
        {block.items.map((item, i) => (
          <li key={i} className="leading-relaxed text-muted">
            {item.lead ? <strong className="text-ink">{item.lead}</strong> : null}
            {item.lead && item.text ? " " : ""}
            {item.link && item.text.includes(item.link.text) ? (
              <>
                {item.text.split(item.link.text)[0]}
                <Link to={item.link.href} className="text-pfeifer underline hover:text-pfeifer-dark">
                  {item.link.text}
                </Link>
                {item.text.split(item.link.text).slice(1).join(item.link.text)}
              </>
            ) : (
              item.text
            )}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "photo") {
    return (
      <InlinePhotoPlaceholder
        key={idx}
        slotId={block.slotId ?? articlePhotoSlotId(articleHref, idx)}
        label={readableAlt(block.label) ?? projectName}
        reference={block.reference}
      />
    );
  }

  const [first, second] = block.photos;
  if (
    block.photos.length === 2 &&
    first?.label.startsWith("BEFORE") &&
    second?.label.startsWith("AFTER")
  ) {
    // Same slot ids as a plain pair, so photos already chosen carry over.
    return (
      <BeforeAfterSlider
        key={idx}
        className="my-8"
        before={{
          slotId: articlePhotoSlotId(articleHref, idx, 0),
          label: `${projectName} — before`,
          reference: first.reference,
        }}
        after={{
          slotId: articlePhotoSlotId(articleHref, idx, 1),
          label: `${projectName} — after`,
          reference: second.reference,
        }}
      />
    );
  }

  return (
    <div key={idx} className="my-8 grid gap-4 sm:grid-cols-2">
      {block.photos.map((photo, i) => (
        <InlinePhotoPlaceholder
          key={`${photo.reference}-${i}`}
          slotId={articlePhotoSlotId(articleHref, idx, i)}
          label={readableAlt(photo.label) ?? projectName}
          reference={photo.reference}
          className="my-0"
        />
      ))}
    </div>
  );
}

/** The nearest section heading above a block, used to name its photos. */
function headingBefore(blocks: ArticleBlock[], idx: number): string {
  for (let i = idx - 1; i >= 0; i--) {
    const block = blocks[i];
    if (block?.type === "heading" && block.level === 2) return block.text;
  }
  return "";
}

export function ArticlePage({ article }: { article: Article }) {
  const others = blogArticles()
    .filter((a) => a.href !== article.href)
    .slice(0, 4);
  const tags = articleTags(article);
  const iso = articleIso(article);

  return (
    <main>
      <PageHero
        image={article.image}
        alt={article.imageAlt}
        eyebrow={article.date}
        title={article.h1}
        lede={article.lede || undefined}
      />
      <article className="mx-auto max-w-3xl px-4 py-14">
        {tags.length > 0 && (
          <p className="mb-8 text-sm text-muted">
            <Link to="/$year/$month/" params={{ year: iso.slice(0, 4), month: iso.slice(5, 7) }} className="text-pfeifer no-underline hover:underline">
              {article.date}
            </Link>
            {" · "}
            {tags.map((t, i) => (
              <span key={t}>
                {i > 0 && " · "}
                <Link to="/blog/topic/$tag/" params={{ tag: t }} className="text-pfeifer no-underline hover:underline">
                  {TAG_LABEL[t as Tag] ?? t}
                </Link>
              </span>
            ))}
          </p>
        )}
        {article.blocks && article.blocks.length > 0 ? (
          <div>{article.blocks.map((block, idx) =>
              renderBlock(block, idx, article.href, headingBefore(article.blocks!, idx) || article.title),
            )}</div>
        ) : (
          article.sections.map((s) => (
            <section key={s.heading} className="mb-10">
              <h2 className="font-display text-2xl text-ink">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="mt-3 leading-relaxed text-muted">
                  {p}
                </p>
              ))}
            </section>
          ))
        )}
        {article.related.length > 0 && (
          <p className="mt-8 text-sm text-muted">
            Related:{" "}
            {article.related.map((r, i) => (
              <span key={r.href}>
                {i > 0 && " · "}
                <Link to={r.href} className="text-pfeifer no-underline hover:underline">
                  {r.label}
                </Link>
              </span>
            ))}
          </p>
        )}
        <nav className="mt-12 border-t border-line pt-8" aria-label="More articles">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pfeifer">
            From the shop notes
          </p>
          <ul className="mt-4 space-y-3">
            {others.map((a) => (
              <li key={a.href}>
                <Link to={a.href} className="text-ink no-underline hover:text-pfeifer">
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
      <CtaBand />
    </main>
  );
}
