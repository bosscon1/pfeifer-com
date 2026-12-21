import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useSiteContact } from "@/components/site-contact-provider";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { PROJECT_TYPES } from "@/data/site";
import { recordClientError } from "@/lib/error-log";
import { isLivePfeiferHost, phpLoadPublicTurnstile } from "@/lib/php-bridge";
import { defaultPublicTurnstile, type PublicTurnstileConfig } from "@/lib/turnstile";
import { getPublicTurnstileConfig } from "@/lib/turnstile.functions";

export function BidForm() {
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
      className="border border-line bg-paper p-6 md:p-8"
      noValidate
    >
      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-ink">
          Name
          <input
            name="name"
            required
            autoComplete="name"
            className="mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal"
          />
        </label>
        <div>
          <label className="block text-sm font-semibold text-ink">
            Phone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              className="mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal"
            />
          </label>
          <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
            <input
              type="checkbox"
              name="sms_consent"
              value="yes"
              defaultChecked
              className="mt-0.5 size-4 shrink-0 accent-pfeifer"
            />
            <span>
              I agree to receive text messages and phone calls from Pfeifer Building Company.
              Pfeifer does not sell your information for any reason, ever.
            </span>
          </label>
        </div>
        <label className="block text-sm font-semibold text-ink">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            className="mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          City / neighborhood
          <input
            name="city"
            className="mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal"
            placeholder="Peachtree City, Tyrone, Newnan…"
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          Project type
          <select
            name="project_type"
            className="mt-1 min-h-11 w-full border border-line bg-cream px-3 font-normal"
            defaultValue={PROJECT_TYPES[0]}
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="text-sm font-semibold text-ink">
          <legend>Preferred contact</legend>
          <div className="mt-2 flex flex-wrap gap-4 font-normal">
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="radio" name="preferred" value="phone" defaultChecked />
              Phone
            </label>
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="radio" name="preferred" value="email" />
              Email
            </label>
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="radio" name="preferred" value="text" />
              Text
            </label>
          </div>
        </fieldset>
        <label className="block text-sm font-semibold text-ink sm:col-span-2">
          Message
          <textarea
            name="message"
            rows={5}
            className="mt-1 w-full border border-line bg-cream px-3 py-2 font-normal"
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
            <p className="mt-1 text-xs text-red-700">{turnstileError}</p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-12 items-center gap-2 bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:cursor-not-allowed disabled:opacity-75"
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
    </form>
  );
}
