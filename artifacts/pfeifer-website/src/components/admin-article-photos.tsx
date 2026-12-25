import { useCallback, useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useSetInlinePhotosManifest } from "@/components/inline-photos-provider";
import { ARTICLES } from "@/data/articles";
import { aiPicks, chooseArticlePhotos, loadPickState, undoAiPicks } from "@/lib/article-photo-picks";
import { notifyPageHeroUpdated } from "@/lib/page-heroes";
import { isLivePfeiferHost } from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

export function AdminArticlePhotos() {
  const setManifest = useSetInlinePhotosManifest();
  const [selected, setSelected] = useState<string[]>([]);
  const [picks, setPicks] = useState<ReturnType<typeof aiPicks>>([]);
  const [busy, setBusy] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const live = isLivePfeiferHost();

  const refresh = useCallback(async () => {
    const state = await loadPickState();
    setPicks(aiPicks(state.manifest, state.heroes));
    setManifest(state.manifest);
    notifyPageHeroUpdated(state.heroes);
  }, [setManifest]);

  useEffect(() => {
    if (live) void refresh().catch(() => {});
  }, [live, refresh]);

  async function run(label: string, task: () => Promise<string[]>) {
    setBusy(label);
    setError("");
    setLog([]);
    try {
      setLog(await task());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    // Show whatever was saved, even when a run stopped partway.
    await refresh().catch(() => {});
    setBusy("");
  }

  const button =
    "min-h-10 border border-line px-3 font-sans text-xs font-bold uppercase tracking-wide hover:border-pfeifer disabled:opacity-40";

  return (
    <section className="mt-6 border border-line bg-paper p-5">
      <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
        Blog article photos
      </p>
      <h2 className="mt-1 font-display text-xl text-ink">Let xAI choose from your gallery</h2>
      <p className="mt-1 text-sm text-muted">
        Fills empty header and in-article photos, and puts them live right away. Photos already
        chosen are left alone, and nothing is added when no photo fits.
      </p>
      {!live ? (
        <p className="mt-3 text-sm font-semibold text-ink">Available on the SiteGround site only.</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={button}
              disabled={Boolean(busy)}
              onClick={() => setSelected(ARTICLES.map((a) => a.href))}
            >
              Select all
            </button>
            <button
              type="button"
              className={button}
              disabled={Boolean(busy)}
              onClick={() => setSelected([])}
            >
              Clear
            </button>
          </div>
          <div className="mt-2 max-h-64 overflow-y-auto border border-line p-2">
            {ARTICLES.map((a) => (
              <label key={a.href} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-pfeifer"
                  disabled={Boolean(busy)}
                  checked={selected.includes(a.href)}
                  onChange={(e) =>
                    setSelected((prev) =>
                      e.target.checked ? [...prev, a.href] : prev.filter((h) => h !== a.href),
                    )
                  }
                />
                {a.title}
              </label>
            ))}
          </div>
          <button
            type="button"
            className="mt-3 inline-flex min-h-11 items-center gap-2 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper disabled:opacity-40"
            disabled={Boolean(busy) || selected.length === 0}
            onClick={() =>
              void run("Starting…", () => chooseArticlePhotos(selected, setBusy))
            }
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            Choose article photos ({selected.length})
          </button>
          {busy ? <p className="mt-2 text-sm text-muted">{busy} Keep this page open.</p> : null}
          {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
          {log.length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-ink">
              {log.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}

          {picks.length > 0 ? (
            <div className="mt-5 border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg text-ink">Chosen by xAI</h3>
                <button
                  type="button"
                  className={button}
                  disabled={Boolean(busy)}
                  onClick={() => {
                    if (!window.confirm("Remove every photo that xAI chose?")) return;
                    void run("Removing…", async () => {
                      await undoAiPicks(picks);
                      return ["Removed all xAI choices."];
                    });
                  }}
                >
                  Undo all
                </button>
              </div>
              <ul className="mt-2">
                {picks.map((pick) => (
                  <li
                    key={pick.href}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2"
                  >
                    <a
                      href={withBase(pick.href)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-pfeifer"
                    >
                      {pick.title}
                    </a>
                    <div className="flex items-center gap-2">
                      {pick.images.map((src, i) => (
                        <img
                          key={`${src}-${i}`}
                          src={withBase(src)}
                          alt={i === 0 && pick.header ? "Header" : "In article"}
                          title={i === 0 && pick.header ? "Header" : "In article"}
                          loading="lazy"
                          className="h-12 w-16 object-cover"
                        />
                      ))}
                      <button
                        type="button"
                        className={button}
                        disabled={Boolean(busy)}
                        onClick={() =>
                          void run("Removing…", async () => {
                            await undoAiPicks([pick]);
                            return [`Removed xAI choices from ${pick.title}.`];
                          })
                        }
                      >
                        Undo
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
