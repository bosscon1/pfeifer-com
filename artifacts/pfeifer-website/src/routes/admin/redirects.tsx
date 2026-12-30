import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin-shell";
import { parseHtaccessRedirects, type BuiltInRedirect } from "@/lib/htaccess-redirects";
import { showAdminToast } from "@/lib/admin-toast";
import {
  isLivePfeiferHost,
  phpRedirectAction,
  phpRedirectOverview,
  phpSetBuiltInRedirect,
  type RedirectOverview,
} from "@/lib/php-bridge";
import { isHiddenPath, listLivePaths, normalizePath, suggestDestination } from "@/lib/url-paths";
import { withBase } from "@/lib/preview-base";
import htaccess from "../../../public/.htaccess?raw";

const BUILT_IN = parseHtaccessRedirects(htaccess);
const PAGES = listLivePaths();
/** Addresses the server can redirect: no spaces or unusual characters. */
const REDIRECTABLE = /^\/[a-z0-9_./-]*$/;

export const Route = createFileRoute("/admin/redirects")({
  head: () => ({
    meta: [
      { title: "404s and redirects | Site admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminRedirects,
});

function when(iso: string | undefined): string {
  return iso
    ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : "—";
}

const headCell = "px-3 py-2 font-semibold";
const actionButton =
  "min-h-11 px-3 font-sans text-xs font-bold uppercase tracking-wide disabled:opacity-40";

function AdminRedirects() {
  const liveHost = isLivePfeiferHost();
  const [data, setData] = useState<RedirectOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState("");

  async function load(task: () => Promise<RedirectOverview>, done?: string): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      const next = await task();
      setData(next);
      if (done) showAdminToast(done);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (liveHost) void load(phpRedirectOverview);
  }, [liveHost]);

  const publish = (from: string, to: string) =>
    load(() => phpRedirectAction({ action: "redirect", from, to }), "Redirect published.");

  async function setBuiltIn(from: string, to: string | null) {
    await load(
      async () => {
        await phpSetBuiltInRedirect({ from, to });
        return phpRedirectOverview();
      },
      to ? "Redirect changed." : "Original redirect restored.",
    );
  }

  const published = (data?.rows ?? [])
    .filter((r) => r.status === "published" && r.source !== "htaccess" && r.toPath)
    .sort((a, b) => (data?.used[b.fromPath]?.hits ?? 0) - (data?.used[a.fromPath]?.hits ?? 0));
  const changes = new Map(
    (data?.rows ?? []).flatMap((r) =>
      r.source === "edited" && r.toPath ? [[r.fromPath, r.toPath]] : [],
    ),
  );
  const manualPath = manual.trim() ? normalizePath(manual) : "";
  const manualProblem = !manualPath
    ? ""
    : manualPath === "/" || isHiddenPath(manualPath) || !REDIRECTABLE.test(manualPath)
      ? "That address cannot be redirected."
      : PAGES.includes(manualPath)
        ? "That address is already a page."
        : "";

  return (
    <AdminShell title="404s and redirects">
      {!liveHost ? (
        <p className="text-sm font-semibold text-ink">
          Missing pages and redirects are recorded on the live website. Open this page there.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mb-4 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl text-ink">
            Pages not found ({data?.notFound.length ?? 0})
          </h2>
          <button
            type="button"
            disabled={!liveHost || busy}
            onClick={() => void load(phpRedirectOverview)}
            className={`${actionButton} border border-line bg-paper`}
          >
            Refresh
          </button>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Addresses visitors or search engines asked for that do not exist, newest first. Pick a
          page and publish to send them there from now on. It is fine to dismiss junk addresses.
        </p>
        <div className="mt-3 overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className={headCell}>Last seen</th>
                <th className={headCell}>Missing address</th>
                <th className={headCell}>Times</th>
                <th className={headCell}>Send visitors to</th>
              </tr>
            </thead>
            <tbody>
              {data && data.notFound.length > 0 ? (
                data.notFound.map((row) => (
                  <MissingRow
                    key={row.path}
                    row={row}
                    busy={busy}
                    onPublish={(to) => void publish(row.path, to)}
                    onDismiss={() =>
                      void load(() => phpRedirectAction({ action: "dismiss", from: row.path }))
                    }
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-muted">
                    {busy
                      ? "Loading…"
                      : data
                        ? "No missing pages recorded."
                        : liveHost
                          ? "The list could not be loaded."
                          : "Nothing to show here."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const to = String(new FormData(form).get("to") ?? "");
            if (!manualPath || manualProblem || !to) return;
            void publish(manualPath, to).then((ok) => {
              if (!ok) return;
              setManual("");
              form.reset();
            });
          }}
        >
          <p className="text-sm font-semibold text-ink">Redirect an address that is not listed</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              aria-label="Old address"
              placeholder="/old-page/"
              className="min-h-11 flex-1 border border-line bg-paper px-3 text-sm"
            />
            <PagePicker name="to" label="New page for that address" />
            <button
              type="submit"
              disabled={!liveHost || busy || !manualPath || Boolean(manualProblem)}
              className={`${actionButton} bg-pfeifer text-paper`}
            >
              Publish 301
            </button>
          </div>
          {manualProblem ? <p className="mt-1 text-sm text-danger">{manualProblem}</p> : null}
        </form>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl text-ink">Published redirects ({published.length})</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Redirects you have published or changed, most used first. Uses are counted by the live
          site and include search engines. A returning browser may remember a redirect for an hour
          without being counted again.
        </p>
        <div className="mt-3 overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className={headCell}>Old address</th>
                <th className={headCell}>Sends visitors to</th>
                <th className={headCell}>Times used</th>
                <th className={headCell}>Last used</th>
                <th className={headCell} aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {published.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-muted">
                    No redirects published yet.
                  </td>
                </tr>
              ) : (
                published.map((row) => (
                  <tr key={row.fromPath} className="border-t border-line align-top">
                    <td className="break-all px-3 py-3">
                      <code>{row.fromPath}</code>
                    </td>
                    <td className="break-all px-3 py-3">
                      <a
                        href={withBase(row.toPath!)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-pfeifer"
                      >
                        {row.toPath}
                      </a>
                    </td>
                    <td className="px-3 py-3">{data?.used[row.fromPath]?.hits ?? 0}</td>
                    <td className="px-3 py-3">{when(data?.used[row.fromPath]?.lastUsed)}</td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        disabled={busy}
                        className="text-xs text-muted underline"
                        onClick={() => {
                          const question =
                            row.source === "edited"
                              ? `Put the original redirect back for ${row.fromPath}?`
                              : `Remove the redirect for ${row.fromPath}?`;
                          if (window.confirm(question)) {
                            void load(() =>
                              phpRedirectAction({ action: "remove", from: row.fromPath }),
                            );
                          }
                        }}
                      >
                        {row.source === "edited" ? "Restore original" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <BuiltInRedirects
        changes={changes}
        livePaths={PAGES}
        canEdit={liveHost && !busy}
        onChange={(from, to) => void setBuiltIn(from, to)}
      />

      <p className="mt-6 text-sm">
        <Link to="/admin/" className="text-pfeifer">
          Back to dashboard
        </Link>
      </p>
    </AdminShell>
  );
}

function PagePicker({
  label,
  suggested,
  value,
  onChange,
  name,
}: {
  label: string;
  suggested?: string | null;
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
}) {
  return (
    <select
      name={name}
      aria-label={label}
      value={value}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      className="min-h-11 w-full max-w-xs border border-line bg-paper px-2 text-sm"
    >
      <option value="">Pick a page</option>
      {suggested ? <option value={suggested}>Suggested: {suggested}</option> : null}
      {PAGES.filter((p) => p !== suggested).map((p) => (
        <option key={p} value={p}>
          {p}
        </option>
      ))}
    </select>
  );
}

function MissingRow({
  row,
  busy,
  onPublish,
  onDismiss,
}: {
  row: RedirectOverview["notFound"][number];
  busy: boolean;
  onPublish: (to: string) => void;
  onDismiss: () => void;
}) {
  const [to, setTo] = useState("");
  const usable = REDIRECTABLE.test(row.path);
  return (
    <tr className="border-t border-line align-top">
      <td className="whitespace-nowrap px-3 py-3">{when(row.lastSeen)}</td>
      <td className="break-all px-3 py-3">
        <code>{row.path}</code>
      </td>
      <td className="px-3 py-3">{row.hits}</td>
      <td className="px-3 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {usable ? (
            <>
              <PagePicker
                label={`New page for ${row.path}`}
                suggested={suggestDestination(row.path, PAGES)}
                value={to}
                onChange={setTo}
              />
              <button
                type="button"
                disabled={busy || !to}
                onClick={() => onPublish(to)}
                className={`${actionButton} bg-pfeifer text-paper`}
              >
                Publish 301
              </button>
            </>
          ) : (
            <span className="text-xs text-muted">Unusual characters, cannot be redirected.</span>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onDismiss}
            className="text-xs text-muted underline"
          >
            Dismiss
          </button>
        </div>
      </td>
    </tr>
  );
}

function BuiltInRedirects({
  changes,
  livePaths,
  canEdit,
  onChange,
}: {
  changes: Map<string, string>;
  livePaths: string[];
  canEdit: boolean;
  onChange: (from: string, to: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const list = BUILT_IN.filter((r) =>
    `${r.from} ${changes.get(r.from) ?? r.to}`.toLowerCase().includes(wanted),
  );

  return (
    <details className="mt-10">
      <summary className="cursor-pointer font-display text-xl text-ink">
        Built-in redirects ({BUILT_IN.length})
      </summary>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        These come with the website. Pick a different page to change one; it takes effect right
        away and stays in place after site updates. “…” means anything after that point, and those
        cannot be changed here. Uses of built-in redirects are only counted once you have changed
        where one goes.
      </p>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search built-in redirects"
        placeholder="Search by old or new address"
        className="mt-3 min-h-11 w-full border border-line bg-paper px-3 text-sm"
      />
      <div className="mt-3 overflow-x-auto border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2 font-semibold">Old address</th>
              <th className="px-3 py-2 font-semibold">Sends visitors to</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-3 py-6 text-muted">
                  No redirects match.
                </td>
              </tr>
            ) : (
              list.map((r) => (
                <tr key={r.from} className="border-t border-line align-top">
                  <td className="break-all px-3 py-2">
                    <code>{r.from}</code>
                  </td>
                  <td className="px-3 py-2">
                    <Destination
                      redirect={r}
                      changedTo={changes.get(r.from)}
                      livePaths={livePaths}
                      canEdit={canEdit}
                      onChange={onChange}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Destination({
  redirect,
  changedTo,
  livePaths,
  canEdit,
  onChange,
}: {
  redirect: BuiltInRedirect;
  changedTo: string | undefined;
  livePaths: string[];
  canEdit: boolean;
  onChange: (from: string, to: string | null) => void;
}) {
  if (redirect.pattern) return <code className="break-all">{redirect.to}</code>;
  const current = changedTo ?? redirect.to;
  const options = [...new Set([redirect.to, current, ...livePaths])];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Destination for ${redirect.from}`}
        value={current}
        disabled={!canEdit}
        onChange={(e) =>
          onChange(redirect.from, e.target.value === redirect.to ? null : e.target.value)
        }
        className="min-h-11 w-full max-w-xs border border-line bg-paper px-2"
      >
        {options.map((path) => (
          <option key={path} value={path}>
            {path}
          </option>
        ))}
      </select>
      <a href={withBase(current)} target="_blank" rel="noreferrer" className="text-xs text-pfeifer">
        View page
      </a>
      {changedTo ? (
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onChange(redirect.from, null)}
          className="text-xs text-muted underline"
        >
          Changed. Restore {redirect.to}
        </button>
      ) : null}
    </div>
  );
}
