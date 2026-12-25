import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { showAdminToast } from "@/lib/admin-toast";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  FAQ_GROUPS,
  FAQ_TOWNS,
  faqsInGroup,
  type Faq,
  type FaqAction,
  type FaqInput,
} from "@/lib/faq";
import { changeFaqs, listAllFaqs } from "@/lib/faq.functions";
import { refreshFaqs } from "@/lib/faq-store";
import { isLivePfeiferHost, phpChangeFaqs, phpListAllFaqs } from "@/lib/php-bridge";

export const Route = createFileRoute("/admin/faqs")({
  head: () => ({
    meta: [{ title: "FAQs | Site admin" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminFaqs,
});

const field = "mt-1 w-full border border-line bg-paper px-3 py-2 text-sm text-ink";

function AdminFaqs() {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const liveHost = isLivePfeiferHost();
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [group, setGroup] = useState<string>("company");
  const [draft, setDraft] = useState<FaqInput | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!liveHost && (isPending || !userId)) return;
    let mounted = true;
    void (liveHost ? phpListAllFaqs() : listAllFaqs())
      .then((list) => {
        if (mounted) setFaqs(list);
      })
      .catch((err) => {
        if (mounted) setError(err instanceof Error ? err.message : "Could not load FAQs.");
      });
    return () => {
      mounted = false;
    };
  }, [isPending, userId, liveHost]);

  async function change(data: FaqAction, done: string) {
    setBusy(true);
    setError("");
    try {
      setFaqs(liveHost ? await phpChangeFaqs(data) : await changeFaqs({ data }));
      refreshFaqs();
      showAdminToast(done);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that change.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const items = faqsInGroup(faqs ?? [], group);

  function move(index: number, step: -1 | 1) {
    const ids = items.map((f) => f.id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    void change({ action: "reorder", ids }, "Order saved.");
  }

  function startNew() {
    setError("");
    setDraft({
      group,
      question: "",
      answer: "",
      linkHref: "",
      linkLabel: "",
      towns: [],
      onHome: false,
      showAll: false,
      published: true,
    });
  }

  async function save() {
    if (!draft) return;
    if (await change({ action: "save", faq: draft }, "FAQ saved.")) {
      setGroup(draft.group);
      setDraft(null);
    }
  }

  const editor = draft ? (
    <form
      className="space-y-4 border-2 border-pfeifer bg-paper p-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <label className="block text-sm font-semibold">
        Belongs to
        <select
          className={field}
          value={draft.group}
          onChange={(e) => setDraft({ ...draft, group: e.target.value })}
        >
          {FAQ_GROUPS.map((g) => (
            <option key={g.key} value={g.key}>
              {g.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Question
        <input
          className={field}
          required
          maxLength={300}
          value={draft.question}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
        />
      </label>
      <label className="block text-sm font-semibold">
        Answer
        <textarea
          className={field}
          required
          maxLength={3000}
          rows={5}
          value={draft.answer}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
        />
      </label>
      <label className="flex min-h-8 items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={draft.showAll}
          onChange={(e) => setDraft({ ...draft, showAll: e.target.checked })}
        />
        Show in all categories (every service page and About Us)
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Also show on</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <label className="flex min-h-8 items-center gap-2">
            <input
              type="checkbox"
              checked={draft.onHome}
              onChange={(e) => setDraft({ ...draft, onHome: e.target.checked })}
            />
            Home page
          </label>
          {FAQ_TOWNS.map((town) => (
            <label key={town.key} className="flex min-h-8 items-center gap-2">
              <input
                type="checkbox"
                checked={draft.towns.includes(town.key)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    towns: e.target.checked
                      ? [...draft.towns, town.key]
                      : draft.towns.filter((t) => t !== town.key),
                  })
                }
              />
              {town.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Link on the FAQ page (optional)
          <input
            className={field}
            maxLength={300}
            placeholder="/contact/"
            value={draft.linkHref}
            onChange={(e) => setDraft({ ...draft, linkHref: e.target.value })}
          />
        </label>
        <label className="block text-sm font-semibold">
          Link text
          <input
            className={field}
            maxLength={120}
            placeholder="Contact our office"
            value={draft.linkLabel}
            onChange={(e) => setDraft({ ...draft, linkLabel: e.target.value })}
          />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={draft.published}
          onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
        />
        Published
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 bg-pfeifer px-5 text-sm font-bold text-paper disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setDraft(null)}
          className="min-h-11 border border-line px-5 text-sm font-semibold"
        >
          Cancel
        </button>
      </div>
    </form>
  ) : null;

  return (
    <AdminShell title="FAQs">
      <p className="max-w-2xl text-sm text-muted">
        Every question belongs to Company or one service. It shows on the FAQ page and on that
        service page; Company questions also show on About Us (the first six).
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="block min-w-0 flex-1 text-sm font-semibold">
          Show questions for
          <select
            className={`${field} min-h-11`}
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              setDraft(null);
            }}
          >
            {FAQ_GROUPS.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label} ({faqsInGroup(faqs ?? [], g.key).length})
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={!faqs || busy}
          onClick={startNew}
          className="min-h-11 bg-pfeifer px-4 text-sm font-bold text-paper disabled:opacity-60"
        >
          Add question
        </button>
      </div>

      {error && !draft ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      {draft && !draft.id ? <div className="mt-4">{editor}</div> : null}

      <ul className="mt-6 space-y-3">
        {items.map((faq, index) =>
          draft?.id === faq.id ? (
            <li key={faq.id}>{editor}</li>
          ) : (
            <li key={faq.id} className="border border-line bg-paper p-4">
              <p className="font-semibold text-ink">{faq.question}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{faq.answer}</p>
              <p className="mt-2 text-xs text-pfeifer">
                {[
                  faq.published ? "" : "Hidden",
                  faq.showAll ? "All categories" : "",
                  faq.onHome ? "Home page" : "",
                  ...FAQ_TOWNS.filter((t) => faq.towns.includes(t.key)).map((t) => t.label),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                  className="flex size-10 items-center justify-center border border-line disabled:opacity-30"
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={busy || index === items.length - 1}
                  onClick={() => move(index, 1)}
                  className="flex size-10 items-center justify-center border border-line disabled:opacity-30"
                >
                  <ArrowDown className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setError("");
                    setDraft({ ...faq });
                  }}
                  className="min-h-10 border border-line px-4 font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Delete "${faq.question}"?`)) {
                      void change({ action: "delete", id: faq.id }, "FAQ deleted.");
                    }
                  }}
                  className="min-h-10 px-3 text-danger underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ),
        )}
      </ul>
      {faqs && items.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No questions here yet.</p>
      ) : null}
      {!faqs && !error ? <p className="mt-6 text-sm text-muted">Loading…</p> : null}

      <p className="mt-6 text-sm">
        <Link to="/admin/" className="text-pfeifer">
          Back to dashboard
        </Link>
      </p>
    </AdminShell>
  );
}
