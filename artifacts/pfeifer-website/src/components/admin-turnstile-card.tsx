import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { showAdminToast } from "@/lib/admin-toast";
import {
  isLivePfeiferHost,
  phpLoadAdminTurnstile,
  phpSaveTurnstile,
  phpVerifyTurnstile,
} from "@/lib/php-bridge";
import {
  defaultAdminTurnstile,
  type AdminTurnstileConfig,
  type TurnstileVerifyResult,
} from "@/lib/turnstile";
import {
  getAdminTurnstileConfig,
  saveAdminTurnstileConfig,
  verifyAdminTurnstileConfig,
} from "@/lib/turnstile.functions";

export function AdminTurnstileCard({ ready }: { ready: boolean }) {
  const liveHost = isLivePfeiferHost();
  const [saved, setSaved] = useState<AdminTurnstileConfig>(defaultAdminTurnstile);
  const [enabled, setEnabled] = useState(false);
  const [siteKey, setSiteKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [busy, setBusy] = useState<"idle" | "saving" | "verifying">("idle");
  const [error, setError] = useState("");
  const [testToken, setTestToken] = useState("");
  const [widgetError, setWidgetError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [verifyResult, setVerifyResult] = useState<TurnstileVerifyResult | null>(null);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    const loader = liveHost ? phpLoadAdminTurnstile() : getAdminTurnstileConfig().catch(() => null);
    void loader.then((cfg) => {
      if (!active || !cfg) return;
      setSaved(cfg);
      setEnabled(cfg.enabled);
      setSiteKey(cfg.siteKey);
    });
    return () => {
      active = false;
    };
  }, [ready, liveHost]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy("saving");
    setError("");
    setVerifyResult(null);
    try {
      const payload = {
        enabled,
        siteKey: siteKey.trim(),
        ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}),
      };
      const next = liveHost
        ? await phpSaveTurnstile(payload)
        : await saveAdminTurnstileConfig({ data: payload });
      setSaved(next);
      setEnabled(next.enabled);
      setSiteKey(next.siteKey);
      setSecretKey("");
      setTestToken("");
      setResetKey((k) => k + 1);
      showAdminToast(
        next.enabled
          ? "Cloudflare Turnstile enabled on website contact forms."
          : "Cloudflare Turnstile settings saved.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save Turnstile settings.");
    } finally {
      setBusy("idle");
    }
  }

  async function onVerify() {
    setBusy("verifying");
    setError("");
    setVerifyResult(null);
    try {
      const payload = {
        ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}),
        ...(testToken ? { token: testToken } : {}),
      };
      const res = liveHost
        ? await phpVerifyTurnstile(payload)
        : await verifyAdminTurnstileConfig({ data: payload });
      setVerifyResult(res);
      if (res.verified) {
        showAdminToast("Cloudflare Turnstile credentials verified.");
      }
      if (testToken) {
        setTestToken("");
        setResetKey((k) => k + 1);
      }
    } catch (err) {
      setVerifyResult({
        ok: false,
        verified: false,
        error: err instanceof Error ? err.message : "Verification request failed.",
      });
    } finally {
      setBusy("idle");
    }
  }

  const trimmedSiteKey = siteKey.trim();
  const hasAnySecret = Boolean(secretKey.trim() || saved.hasSecret);

  return (
    <section className="mt-6 max-w-2xl border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-pfeifer text-paper">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
              Form spam protection (Cloudflare Turnstile)
            </p>
            <p className="mt-1 font-display text-xl font-bold text-ink">
              {saved.enabled && saved.siteKey && saved.hasSecret
                ? "Active on contact forms"
                : saved.siteKey || saved.hasSecret
                  ? "Credentials saved (disabled)"
                  : "Not configured"}
            </p>
          </div>
        </div>
        {saved.enabled && saved.siteKey && saved.hasSecret ? (
          <span className="inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-sans text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="size-3.5" />
            Protected
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 border border-line bg-cream px-2.5 py-1 font-sans text-xs font-semibold text-muted">
            Inactive
          </span>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        Free, invisible anti-spam verification from Cloudflare. Create a free Turnstile widget at{" "}
        <a
          href="https://dash.cloudflare.com/?to=/:account/turnstile"
          target="_blank"
          rel="noreferrer"
          className="text-pfeifer underline"
        >
          Cloudflare Turnstile
        </a>
        , add your domain (e.g. pfeiferbuild.com), then paste your Site Key and Secret Key below.
        The Secret Key is stored server-side only and never sent to website visitors.
      </p>

      <form onSubmit={(e) => void onSave(e)} className="mt-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            Site Key (public)
            <input
              type="text"
              value={siteKey}
              onChange={(e) => {
                setSiteKey(e.target.value);
                setTestToken("");
                setWidgetError("");
              }}
              placeholder="0x4AAAAAAA..."
              className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 font-mono text-xs font-normal text-ink"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            Secret Key (server-only)
            <input
              type="password"
              autoComplete="new-password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder={
                saved.hasSecret ? `Saved (${saved.secretMask}) — leave blank to keep` : "0x4AAAAAAA..."
              }
              className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 font-mono text-xs font-normal text-ink"
            />
          </label>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="size-4 accent-pfeifer"
          />
          <span>Require Cloudflare Turnstile verification on website contact forms</span>
        </label>

        {trimmedSiteKey ? (
          <div className="border border-line bg-cream/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink">
              Live widget test (for verifying credentials)
            </p>
            <p className="mt-1 text-xs text-muted">
              Wait for the green check below, then click <strong>Verify credentials</strong> to test
              both your Site Key and Secret Key against Cloudflare.
            </p>
            <div className="mt-3">
              <TurnstileWidget
                siteKey={trimmedSiteKey}
                resetKey={resetKey}
                onToken={(tok) => {
                  setTestToken(tok);
                  if (tok) setWidgetError("");
                }}
                onError={(err) => setWidgetError(err)}
              />
            </div>
            {widgetError ? (
              <p className="mt-2 text-xs text-red-700">{widgetError}</p>
            ) : testToken ? (
              <p className="mt-2 text-xs font-medium text-emerald-800">
                Test token ready — click Verify credentials to confirm with Cloudflare.
              </p>
            ) : null}
          </div>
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

        {verifyResult ? (
          <div
            role={verifyResult.verified ? "status" : "alert"}
            className={`flex items-start gap-2 border px-3.5 py-2.5 text-xs ${
              verifyResult.verified
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : verifyResult.secretValid
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-red-300 bg-red-50 text-red-900"
            }`}
          >
            {verifyResult.verified ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
            )}
            <span>{verifyResult.message || verifyResult.error}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy !== "idle"}
            className="inline-flex min-h-11 items-center gap-2 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
          >
            {busy === "saving" ? <Loader2 className="size-3.5 animate-spin" /> : null}
            <span>{busy === "saving" ? "Saving…" : "Save Turnstile settings"}</span>
          </button>
          <button
            type="button"
            disabled={busy !== "idle" || !hasAnySecret}
            onClick={() => void onVerify()}
            className="inline-flex min-h-11 items-center gap-2 border border-line bg-paper px-4 font-sans text-xs font-bold uppercase tracking-wide text-ink hover:bg-cream disabled:opacity-50"
          >
            {busy === "verifying" ? <Loader2 className="size-3.5 animate-spin" /> : null}
            <span>{busy === "verifying" ? "Verifying…" : "Verify credentials"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
