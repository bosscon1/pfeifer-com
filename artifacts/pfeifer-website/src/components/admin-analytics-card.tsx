import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, BarChart3, CheckCircle2, Loader2 } from "lucide-react";
import { showAdminToast } from "@/lib/admin-toast";
import {
  defaultSiteAnalytics,
  notifyAnalyticsUpdated,
  type SiteAnalyticsConfig,
} from "@/lib/analytics";
import { getAdminSiteAnalytics, saveAdminSiteAnalytics } from "@/lib/analytics.functions";
import {
  isLivePfeiferHost,
  phpLoadSiteAnalytics,
  phpSaveSiteAnalytics,
} from "@/lib/php-bridge";

export function AdminAnalyticsCard({ ready }: { ready: boolean }) {
  const liveHost = isLivePfeiferHost();
  const [saved, setSaved] = useState<SiteAnalyticsConfig>(defaultSiteAnalytics);
  const [gaMeasurementId, setGaMeasurementId] = useState("");
  const [gtmId, setGtmId] = useState("");
  const [siteVerification, setSiteVerification] = useState("");
  const [siteKitSnippet, setSiteKitSnippet] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    let active = true;
    const loader = liveHost
      ? phpLoadSiteAnalytics()
      : getAdminSiteAnalytics().catch(() => null);
    void loader.then((cfg) => {
      if (!active || !cfg) return;
      setSaved(cfg);
      setGaMeasurementId(cfg.gaMeasurementId);
      setGtmId(cfg.gtmId);
      setSiteVerification(cfg.siteVerification);
      setSiteKitSnippet(cfg.siteKitSnippet);
    });
    return () => {
      active = false;
    };
  }, [ready, liveHost]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        gaMeasurementId: gaMeasurementId.trim(),
        gtmId: gtmId.trim(),
        siteVerification: siteVerification.trim(),
        siteKitSnippet: siteKitSnippet.trim(),
      };
      const next = liveHost
        ? await phpSaveSiteAnalytics(payload)
        : await saveAdminSiteAnalytics({ data: payload });
      setSaved(next);
      setGaMeasurementId(next.gaMeasurementId);
      setGtmId(next.gtmId);
      setSiteVerification(next.siteVerification);
      setSiteKitSnippet(next.siteKitSnippet);
      notifyAnalyticsUpdated(next);
      showAdminToast("Google Site Kit & Analytics settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save Google Analytics settings.");
    } finally {
      setSaving(false);
    }
  }

  const isConfigured = Boolean(
    saved.gaMeasurementId || saved.gtmId || saved.siteVerification || saved.siteKitSnippet,
  );

  return (
    <section className="mt-6 max-w-2xl border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-pfeifer text-paper">
            <BarChart3 className="size-5" />
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
              Google Site Kit &amp; Google Analytics
            </p>
            <p className="mt-1 font-display text-xl font-bold text-ink">
              {saved.gaMeasurementId
                ? saved.gaMeasurementId
                : isConfigured
                  ? "Configured"
                  : "Not configured"}
            </p>
          </div>
        </div>
        {isConfigured ? (
          <span className="inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-sans text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="size-3.5" />
            Active on public pages
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 border border-line bg-cream px-2.5 py-1 font-sans text-xs font-semibold text-muted">
            Not configured
          </span>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Add your Google Analytics 4 Measurement ID, Google Tag Manager container ID, Search Console
        verification tag, or any custom Google Site Kit <code className="font-mono">&lt;head&gt;</code>{" "}
        snippet. Tags load automatically on all public pages and are excluded from /admin/.
      </p>

      <form onSubmit={(e) => void onSave(e)} className="mt-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            Google Analytics 4 ID
            <input
              type="text"
              value={gaMeasurementId}
              onChange={(e) => setGaMeasurementId(e.target.value)}
              placeholder="G-XXXXXXXXXX"
              className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 font-mono text-xs font-normal text-ink"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            Google Tag Manager ID (optional)
            <input
              type="text"
              value={gtmId}
              onChange={(e) => setGtmId(e.target.value)}
              placeholder="GTM-XXXXXXX"
              className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 font-mono text-xs font-normal text-ink"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
          Google Site Verification (meta tag or token)
          <input
            type="text"
            value={siteVerification}
            onChange={(e) => setSiteVerification(e.target.value)}
            placeholder='Paste full <meta name="google-site-verification" ...> or just the token'
            className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 font-mono text-xs font-normal text-ink"
          />
        </label>

        <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
          Google Site Kit / custom &lt;head&gt; snippet (optional)
          <textarea
            rows={5}
            value={siteKitSnippet}
            onChange={(e) => setSiteKitSnippet(e.target.value)}
            placeholder="<!-- Paste any additional Google Site Kit <script> or <meta> tags here -->"
            className="mt-1 w-full border border-line bg-cream/60 px-3 py-2 font-mono text-xs font-normal text-ink"
          />
        </label>

        {saved.updatedAt ? (
          <p className="text-xs text-muted">
            Last saved {saved.updatedAt.replace("T", " ").slice(0, 19)}
            {saved.updatedBy ? ` by ${saved.updatedBy}` : ""}
          </p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center gap-2 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          <span>{saving ? "Saving…" : "Save Google settings"}</span>
        </button>
      </form>
    </section>
  );
}
