import { Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useSiteContact } from "@/components/site-contact-provider";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { PROJECT_TYPES } from "@/data/site";
import { trackFormSent } from "@/lib/ads-conversions";
import { recordClientError } from "@/lib/error-log";
import { isLivePfeiferHost, phpLoadPublicTurnstile } from "@/lib/php-bridge";
import { defaultPublicTurnstile, type PublicTurnstileConfig } from "@/lib/turnstile";
import { getPublicTurnstileConfig } from "@/lib/turnstile.functions";

export function BidForm({ variant = "default" }: { variant?: "default" | "blueGradient" }) {
  const isBlue = variant === "blueGradient";
  const labelClass = isBlue
    ? "block text-sm font-semibold text-paper"
    : "block text-sm font-semibold text-ink";
  const inputClass = isBlue
    ? "mt-1 min-h-11 w-full border border-white/30 bg-paper px-3 font-normal text-ink placeholder:text-muted/75 focus:border-sky-200 focus:outline-none"
    : "mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal";
  const textareaClass = isBlue
    ? "mt-1 w-full border border-white/30 bg-paper px-3 py-2 font-normal text-ink placeholder:text-muted/75 focus:border-sky-200 focus:outline-none"
    : "mt-1 w-full border border-line bg-cream px-3 py-2 font-normal";
  const contact = useSiteContact();
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [message, setMessage] = useState("");
  const [turnstile, setTurnstile] = useState<PublicTurnstileConfig>(defaultPublicTurnstile);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loader = isLivePfeiferHost()
      ? phpLoadPublicTurnstile()
      : getPublicTurnstileConfig().catch(() => null);
    void loader.then((cfg) => {
      if (active && cfg) setTurnstile(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  const turnstileActive = Boolean(turnstile.enabled && turnstile.siteKey);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!name || (!phone && !email)) {
      setStatus("err");
      setMessage("Please include your name and a phone number or email.");
      return;
    }

    if (turnstileActive) {
      const token = turnstileToken || String(data.get("cf-turnstile-response") ?? "").trim();
      if (!token) {
        setStatus("err");
        setMessage("Please wait for the human verification check to complete before sending.");
        return;
      }
      data.set("cf-turnstile-response", token);
    }

    setStatus("sending");
    setMessage("");

    if (isLivePfeiferHost()) {
      try {
        const res = await fetch("/contact.php", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        const text = await res.text();
        let body: { ok?: boolean; message?: string; error?: string } | null = null;
        try {
          body = JSON.parse(text) as { ok?: boolean; message?: string; error?: string };
        } catch {
          body = null;
        }
        if (!res.ok || !body?.ok) {
          const errMsg =
            body?.error ||
            `Could not send right now. Please call ${contact.phone} or email ${contact.email}.`;
          recordClientError({
            source: "manual",
            message: `/contact.php (${res.status}): ${errMsg}`,
          });
          setStatus("err");
          setMessage(errMsg);
          if (turnstileActive) {
            setTurnstileToken("");
            setTurnstileResetKey((k) => k + 1);
          }
          return;
        }
        trackFormSent();
        setStatus("ok");
        setMessage(
          body.message ||
            `Request sent — thank you! We’ve received your message and will follow up shortly.`,
        );
        form.reset();
        if (turnstileActive) {
          setTurnstileToken("");
          setTurnstileResetKey((k) => k + 1);
        }
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : "Network error sending contact form.";
        recordClientError({
          source: "manual",
          message: `/contact.php: ${errMsg}`,
        });
        setStatus("err");
        setMessage(
          `Request failed to send. Please call ${contact.phone} or email ${contact.email}.`,
        );
      }
      return;
    }

    // Preview workspace path (brief animation so staff can preview the sending state).
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    setStatus("ok");
    setMessage(
      `Request sent (preview mode — live site emails ${contact.email}${contact.ccEmails ? `, CC: ${contact.ccEmails}` : ""}). Call ${contact.phone} if you need us sooner.`,
    );
    form.reset();
    if (turnstileActive) {
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
    }
  }

  return (
    <form
      method="post"
      action="/contact.php"
      onSubmit={(e) => void onSubmit(e)}
      className={
        isBlue
          ? "relative overflow-hidden border border-white/20 bg-gradient-to-br from-[#00173b] via-pfeifer to-[#2d85eb] p-6 text-paper shadow-[0_18px_40px_rgba(0,42,102,0.18)] md:p-8"
          : "border border-line bg-paper p-6 md:p-8"
      }
      noValidate
    >
      {isBlue ? (
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_12%,rgba(186,230,253,0.28),transparent_50%)]"
          aria-hidden="true"
        />
      ) : null}
      <div className="relative">
      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Name
          <input
            name="name"
            required
            autoComplete="name"
            className={inputClass}
          />
        </label>
        <div>
          <label className={labelClass}>
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              className={inputClass}
            />
          </label>
        </div>
        <label className={labelClass}>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          City / neighborhood
          <input
            name="city"
            className={inputClass}
            placeholder="Peachtree City, Tyrone, Newnan…"
          />
        </label>
        <label className={labelClass}>
          Project type
          <select
            name="project_type"
            className={inputClass}
            defaultValue={PROJECT_TYPES[0]}
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <fieldset className={`text-sm font-semibold ${isBlue ? "text-paper" : "text-ink"}`}>
          <legend>Preferred contact</legend>
          <div className="mt-2 flex flex-wrap gap-4 font-normal">
            <label className="inline-flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="preferred"
                value="phone"
                defaultChecked
                className={isBlue ? "accent-sky-300" : "accent-pfeifer"}
              />
              Phone
            </label>
            <label className="inline-flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="preferred"
                value="email"
                className={isBlue ? "accent-sky-300" : "accent-pfeifer"}
              />
              Email
            </label>
            <label className="inline-flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="preferred"
                value="text"
                className={isBlue ? "accent-sky-300" : "accent-pfeifer"}
              />
              Text
            </label>
          </div>
        </fieldset>
        <label className={`${labelClass} sm:col-span-2`}>
          Message
          <textarea
            name="message"
            rows={5}
            className={textareaClass}
            placeholder="What do you want built, and where?"
          />
        </label>
      </div>

      {turnstileActive ? (
        <div className="mt-5">
          <TurnstileWidget
            siteKey={turnstile.siteKey}
            resetKey={turnstileResetKey}
            onToken={(tok) => {
              setTurnstileToken(tok);
              if (tok) setTurnstileError("");
            }}
            onError={(err) => setTurnstileError(err)}
          />
          {turnstileError ? (
            <p className={`mt-1 text-xs ${isBlue ? "text-red-200" : "text-red-700"}`}>
              {turnstileError}
            </p>
          ) : null}
        </div>
      ) : null}

      <p className={`mt-6 text-xs leading-relaxed ${isBlue ? "text-sky-100/90" : "text-muted"}`}>
        By pressing Send request, you agree to be contacted by Pfeifer Building Company by phone,
        text message, and/or email about your request. Message and data rates may apply. Reply STOP
        to stop texts. Pfeifer does not sell your information. See our{" "}
        <Link to="/privacy-policy/" className="font-semibold text-inherit underline">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link to="/terms-of-service/" className="font-semibold text-inherit underline">
          Terms of Service
        </Link>
        .
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className={
            isBlue
              ? "inline-flex min-h-12 items-center gap-2 bg-paper px-6 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer shadow-sm transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-75"
              : "inline-flex min-h-12 items-center gap-2 bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:cursor-not-allowed disabled:opacity-75"
          }
        >
          {status === "sending" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Sending…</span>
            </>
          ) : (
            <span>Send request</span>
          )}
        </button>

        {status === "ok" ? (
          <div
            role="status"
            className="inline-flex items-start gap-2 border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
            <span>{message}</span>
          </div>
        ) : null}

        {status === "err" ? (
          <div
            role="alert"
            className="inline-flex items-start gap-2 border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-900"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" />
            <span>{message}</span>
          </div>
        ) : null}
      </div>
      </div>
    </form>
  );
}
