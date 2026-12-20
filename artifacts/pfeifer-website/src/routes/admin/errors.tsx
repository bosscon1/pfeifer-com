import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Check, Copy, RefreshCw, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import {
  clearClientErrorLog,
  formatErrorReport,
  getClientErrorLog,
  subscribeClientErrorLog,
  type ClientErrorEntry,
} from "@/lib/error-log";
import { isLivePfeiferHost, phpFetchErrorLog, type PhpErrorLogResult } from "@/lib/php-bridge";

export const Route = createFileRoute("/admin/errors")({
  head: () => ({
    meta: [
      { title: "Error log | Site admin | Pfeifer Building Company" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminErrorsPage,
});

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

function AdminErrorsPage() {
  const [clientErrors, setClientErrors] = useState<ClientErrorEntry[]>([]);
  const [phpLog, setPhpLog] = useState<PhpErrorLogResult | null>(null);
  const [loadingPhp, setLoadingPhp] = useState(false);
  const [copied, setCopied] = useState(false);
  const liveHost = isLivePfeiferHost();

  const refresh = useCallback(async () => {
    setClientErrors(getClientErrorLog());
    if (!liveHost) return;
    setLoadingPhp(true);
    try {
      const res = await phpFetchErrorLog();
      setPhpLog(res);
    } finally {
      setLoadingPhp(false);
    }
  }, [liveHost]);

  useEffect(() => {
    void refresh();
    return subscribeClientErrorLog(() => {
      setClientErrors(getClientErrorLog());
    });
  }, [refresh]);

  async function handleCopyReport() {
    const report = formatErrorReport({
      clientErrors,
      phpLines: phpLog?.lines,
      phpSource: phpLog?.source,
    });
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this error report:", report);
    }
  }

  return (
    <AdminShell title="Error log">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted">
          Recent browser errors{liveHost ? " and SiteGround PHP server log entries" : ""} are
          collected here. Click <strong>Copy error report</strong> to paste them directly into chat.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyReport()}
            className="inline-flex min-h-10 items-center gap-2 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-pfeifer-dark"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            <span>{copied ? "Copied report" : "Copy error report"}</span>
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loadingPhp}
            className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-cream disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${loadingPhp ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          {clientErrors.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                clearClientErrorLog();
                setClientErrors([]);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted transition-colors hover:border-danger hover:text-danger"
            >
              <Trash2 className="size-3.5" />
              <span>Clear browser log</span>
            </button>
          ) : null}
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl text-ink">
            Browser &amp; page errors ({clientErrors.length})
          </h2>
          <Link to="/admin/" className="text-xs font-semibold text-pfeifer no-underline hover:underline">
            ← Back to dashboard
          </Link>
        </div>

        {clientErrors.length === 0 ? (
          <div className="mt-4 border border-line bg-paper p-6 text-sm text-muted">
            No browser errors have been recorded on this device yet. Any uncaught page errors or
            failed requests will automatically appear here.
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {clientErrors.map((err) => (
              <li key={err.id} className="border border-line bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-danger">
                    <AlertTriangle className="size-3.5" />
                    <span>{err.source}</span>
                  </span>
                  <span>
                    {formatTimestamp(err.timestamp)} · <code className="text-ink">{err.url}</code> ·{" "}
                    <span>{err.gitSha}</span>
                  </span>
                </div>
                <p className="mt-2 break-words font-mono text-xs text-ink">{err.message}</p>
                {err.detail ? (
                  <details className="mt-2">
                    <summary className="cursor-pointer font-sans text-xs font-semibold text-pfeifer">
                      Stack / details
                    </summary>
                    <pre className="mt-2 overflow-x-auto border border-line bg-cream p-3 font-mono text-[11px] leading-relaxed text-ink">
                      {err.detail}
                    </pre>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {liveHost ? (
        <section className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl text-ink">SiteGround PHP server log</h2>
            {phpLog?.source ? (
              <span className="font-mono text-xs text-muted">{phpLog.source}</span>
            ) : null}
          </div>

          {loadingPhp ? (
            <div className="mt-4 h-24 animate-pulse border border-line bg-paper" />
          ) : phpLog?.error ? (
            <div className="mt-4 border border-danger bg-paper p-4 text-sm text-danger">
              {phpLog.error}
            </div>
          ) : phpLog && phpLog.lines.length > 0 ? (
            <pre className="mt-4 max-h-96 overflow-auto border border-line bg-charcoal p-4 font-mono text-[11px] leading-relaxed text-paper">
              {phpLog.lines.join("\n")}
            </pre>
          ) : (
            <div className="mt-4 border border-line bg-paper p-6 text-sm text-muted">
              {phpLog?.note || "No server error entries found."}
            </div>
          )}
        </section>
      ) : null}
    </AdminShell>
  );
}
