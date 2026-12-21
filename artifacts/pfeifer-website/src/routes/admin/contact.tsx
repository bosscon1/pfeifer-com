import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Image as ImageIcon, Mail, RotateCcw } from "lucide-react";
import { AdminAnalyticsCard } from "@/components/admin-analytics-card";
import { AdminShell } from "@/components/admin-shell";
import { AdminTurnstileCard } from "@/components/admin-turnstile-card";
import { notifySiteContactUpdated } from "@/components/site-contact-provider";
import { WatermarkOverlay } from "@/components/watermark-overlay";
import { SITE } from "@/data/site";
import { showAdminToast } from "@/lib/admin-toast";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  isLivePfeiferHost,
  phpLoadPublicSiteContact,
  phpSaveSiteContact,
} from "@/lib/php-bridge";
import {
  clampWatermarkOpacity,
  clampWatermarkSize,
  defaultSiteContact,
  withDerivedContact,
  type SiteContact,
} from "@/lib/site-contact";
import { getAdminSiteContact, saveAdminSiteContact } from "@/lib/site-contact.functions";

export const Route = createFileRoute("/admin/contact")({
  head: () => ({
    meta: [
      { title: "Office contact & admin email | Site admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminContact,
});

function AdminContact() {
  const { user, isPending } = useCurrentUserState();
  const [form, setForm] = useState<SiteContact>(defaultSiteContact);
  const [activeEmail, setActiveEmail] = useState(SITE.email);
  const [activeCcEmails, setActiveCcEmails] = useState("");
  const [quickEmail, setQuickEmail] = useState(SITE.email);
  const [quickCcEmails, setQuickCcEmails] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "saving" | "saved" | "err">("loading");
  const [message, setMessage] = useState("");
  const liveHost = isLivePfeiferHost();

  useEffect(() => {
    if (!liveHost && (isPending || !user)) return;
    let live = true;
    const loader = liveHost
      ? phpLoadPublicSiteContact().then((raw) => (raw ? withDerivedContact(raw) : defaultSiteContact()))
      : getAdminSiteContact();

    void loader
      .then((row) => {
        if (!live) return;
        setForm(row);
        setActiveEmail(row.email);
        setActiveCcEmails(row.ccEmails);
        setQuickEmail(row.email);
        setQuickCcEmails(row.ccEmails);
        setStatus("ready");
      })
      .catch(() => {
        if (!live) return;
        setStatus("err");
        setMessage("Sign in again to edit office details.");
      });
    return () => {
      live = false;
    };
  }, [isPending, user, liveHost]);

  function setField<K extends keyof SiteContact>(key: K, value: SiteContact[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === "email" && typeof value === "string") {
      setQuickEmail(value);
    }
    if (key === "ccEmails" && typeof value === "string") {
      setQuickCcEmails(value);
    }
    setStatus("ready");
  }

  async function persistContact(next: {
    phone: string;
    email: string;
    ccEmails: string;
    addressLine: string;
    cityLine: string;
    hours: string;
    serviceArea: string;
    watermarkText: string;
    watermarkSize: number;
    watermarkOpacity: number;
  }, successText: string) {
    setStatus("saving");
    setMessage("");
    try {
      const saved = liveHost
        ? withDerivedContact(await phpSaveSiteContact(next))
        : await saveAdminSiteContact({ data: next });
      setForm(saved);
      setActiveEmail(saved.email);
      setActiveCcEmails(saved.ccEmails);
      setQuickEmail(saved.email);
      setQuickCcEmails(saved.ccEmails);
      notifySiteContactUpdated(saved);
      setStatus("saved");
      setMessage(successText);
      showAdminToast(successText);
    } catch (err) {
      setStatus("err");
      setMessage(err instanceof Error ? err.message : "Could not save.");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const ccTrimmed = form.ccEmails.trim();
    await persistContact(
      {
        phone: form.phone,
        email: form.email,
        ccEmails: ccTrimmed,
        addressLine: form.addressLine,
        cityLine: form.cityLine,
        hours: form.hours,
        serviceArea: form.serviceArea,
        watermarkText: form.watermarkText.trim(),
        watermarkSize: clampWatermarkSize(form.watermarkSize),
        watermarkOpacity: clampWatermarkOpacity(form.watermarkOpacity),
      },
      ccTrimmed
        ? `Saved. Forms email ${form.email.trim()} (CC: ${ccTrimmed}).`
        : `Saved. All public pages and contact forms now use ${form.email.trim()}.`,
    );
  }

  async function onQuickEmailSave(e: FormEvent) {
    e.preventDefault();
    const trimmed = quickEmail.trim();
    if (!trimmed) return;
    const ccTrimmed = quickCcEmails.trim();
    await persistContact(
      {
        phone: form.phone,
        email: trimmed,
        ccEmails: ccTrimmed,
        addressLine: form.addressLine,
        cityLine: form.cityLine,
        hours: form.hours,
        serviceArea: form.serviceArea,
        watermarkText: form.watermarkText.trim(),
        watermarkSize: clampWatermarkSize(form.watermarkSize),
        watermarkOpacity: clampWatermarkOpacity(form.watermarkOpacity),
      },
      ccTrimmed
        ? `Saved email routing: ${trimmed} (CC: ${ccTrimmed}).`
        : `Active admin email updated to ${trimmed}.`,
    );
  }

  async function onResetDefaultEmail() {
    await persistContact(
      {
        phone: form.phone,
        email: SITE.email,
        ccEmails: quickCcEmails.trim(),
        addressLine: form.addressLine,
        cityLine: form.cityLine,
        hours: form.hours,
        serviceArea: form.serviceArea,
        watermarkText: form.watermarkText.trim(),
        watermarkSize: clampWatermarkSize(form.watermarkSize),
        watermarkOpacity: clampWatermarkOpacity(form.watermarkOpacity),
      },
      `Restored admin email back to ${SITE.email}.`,
    );
  }

  async function onWatermarkSave(e: FormEvent) {
    e.preventDefault();
    const wmText = form.watermarkText.trim();
    await persistContact(
      {
        phone: form.phone,
        email: form.email,
        ccEmails: form.ccEmails.trim(),
        addressLine: form.addressLine,
        cityLine: form.cityLine,
        hours: form.hours,
        serviceArea: form.serviceArea,
        watermarkText: wmText,
        watermarkSize: clampWatermarkSize(form.watermarkSize),
        watermarkOpacity: clampWatermarkOpacity(form.watermarkOpacity),
      },
      wmText
        ? `Saved gallery watermark (“${wmText}”).`
        : "Cleared gallery watermark overlay.",
    );
  }

  async function onWatermarkClear() {
    await persistContact(
      {
        phone: form.phone,
        email: form.email,
        ccEmails: form.ccEmails.trim(),
        addressLine: form.addressLine,
        cityLine: form.cityLine,
        hours: form.hours,
        serviceArea: form.serviceArea,
        watermarkText: "",
        watermarkSize: clampWatermarkSize(form.watermarkSize),
        watermarkOpacity: clampWatermarkOpacity(form.watermarkOpacity),
      },
      "Cleared gallery watermark overlay.",
    );
  }

  const isOverridden = activeEmail.toLowerCase() !== SITE.email.toLowerCase();

  return (
    <AdminShell title="Contact and office">
      <p className="max-w-2xl text-sm text-muted">
        Manage the active admin email and office details displayed in the header bar, footer,
        contact page, and form submissions.
      </p>

      {/* Active Admin Email & Form Recipient Troubleshooting Card */}
      <section className="mt-6 max-w-2xl border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center bg-pfeifer text-paper">
              <Mail className="size-5" />
            </div>
            <div>
              <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
                Active admin email &amp; form recipient
              </p>
              <p className="mt-1 font-display text-xl font-bold text-ink">{activeEmail}</p>
              {activeCcEmails ? (
                <p className="mt-1 text-xs text-muted">
                  <span className="font-semibold text-ink">CC:</span> {activeCcEmails}
                </p>
              ) : null}
            </div>
          </div>
          {isOverridden ? (
            <span className="inline-flex items-center gap-1.5 border border-amber-300 bg-amber-50 px-2.5 py-1 font-sans text-xs font-semibold text-amber-900">
              <AlertTriangle className="size-3.5" />
              Troubleshooting override active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-sans text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="size-3.5" />
              Default office email
            </span>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          Changing the primary email updates every public email link on the site and routes all
          contact/bid form requests sent through contact.php to that address. Add optional CC
          address(es) below to copy additional recipients on every website form email.
        </p>

        <form onSubmit={(e) => void onQuickEmailSave(e)} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              Primary recipient (To)
              <input
                type="email"
                required
                aria-label="Admin email address"
                value={quickEmail}
                onChange={(e) => {
                  setQuickEmail(e.target.value);
                  setForm((prev) => ({ ...prev, email: e.target.value }));
                }}
                placeholder="office@pfeiferbuild.com"
                className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 text-sm font-normal text-ink"
              />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              CC email(s) — optional
              <input
                type="text"
                aria-label="CC email addresses"
                value={quickCcEmails}
                onChange={(e) => {
                  setQuickCcEmails(e.target.value);
                  setForm((prev) => ({ ...prev, ccEmails: e.target.value }));
                }}
                placeholder="name@pfeiferbuild.com, another@example.com"
                className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 text-sm font-normal text-ink"
              />
            </label>
          </div>
          <p className="text-[11px] text-muted">
            Separate multiple CC addresses with commas. Leave blank to disable CC.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={status === "loading" || status === "saving"}
              className="min-h-11 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
            >
              {status === "saving" ? "Saving…" : "Save email & CC"}
            </button>
            {isOverridden ? (
              <button
                type="button"
                disabled={status === "loading" || status === "saving"}
                onClick={() => void onResetDefaultEmail()}
                className="inline-flex min-h-11 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold text-ink hover:bg-cream disabled:opacity-60"
              >
                <RotateCcw className="size-3.5" />
                Reset to {SITE.email}
              </button>
            ) : null}
          </div>
        </form>
      </section>

      {/* Gallery Photo Watermark Overlay Card */}
      <section className="mt-6 max-w-2xl border border-line bg-paper p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-pfeifer text-paper">
            <ImageIcon className="size-5" />
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
              Gallery photo watermark
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Display a faint centered text overlay across all gallery thumbnails and full-size
              lightbox photos. Leave the text blank to turn the watermark off.
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void onWatermarkSave(e)} className="mt-4 space-y-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            Watermark text
            <input
              type="text"
              maxLength={80}
              value={form.watermarkText}
              onChange={(e) => setField("watermarkText", e.target.value)}
              placeholder="© Pfeifer Building Company"
              className="mt-1 min-h-11 w-full border border-line bg-cream/60 px-3 text-sm font-normal text-ink"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              <span className="flex items-center justify-between">
                <span>Text size</span>
                <span className="font-mono text-pfeifer">{form.watermarkSize}px</span>
              </span>
              <input
                type="range"
                min={12}
                max={64}
                step={1}
                value={form.watermarkSize}
                onChange={(e) => setField("watermarkSize", Number(e.target.value))}
                className="mt-2 w-full accent-pfeifer"
              />
            </label>

            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              <span className="flex items-center justify-between">
                <span>Opacity</span>
                <span className="font-mono text-pfeifer">{form.watermarkOpacity}%</span>
              </span>
              <input
                type="range"
                min={5}
                max={80}
                step={1}
                value={form.watermarkOpacity}
                onChange={(e) => setField("watermarkOpacity", Number(e.target.value))}
                className="mt-2 w-full accent-pfeifer"
              />
            </label>
          </div>

          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-wide text-muted">
              Live preview (centered on gallery photo)
            </p>
            <div className="relative mt-2 aspect-16/10 max-w-md overflow-hidden border border-line bg-cream">
              <img
                src="/images/garage.jpg"
                alt="Sample gallery photo for watermark preview"
                className="size-full object-cover"
              />
              <WatermarkOverlay
                variant="lightbox"
                textOverride={form.watermarkText}
                sizeOverride={form.watermarkSize}
                opacityOverride={form.watermarkOpacity}
              />
              {!form.watermarkText.trim() ? (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/25 text-xs font-semibold uppercase tracking-wider text-paper">
                  Watermark off (text is blank)
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={status === "loading" || status === "saving"}
              className="min-h-11 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
            >
              {status === "saving" ? "Saving…" : "Save watermark"}
            </button>
            {form.watermarkText.trim() ? (
              <button
                type="button"
                disabled={status === "loading" || status === "saving"}
                onClick={() => void onWatermarkClear()}
                className="inline-flex min-h-11 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold text-ink hover:bg-cream disabled:opacity-60"
              >
                <RotateCcw className="size-3.5" />
                Clear watermark
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <AdminTurnstileCard ready={liveHost || (!isPending && Boolean(user))} />

      <AdminAnalyticsCard ready={liveHost || (!isPending && Boolean(user))} />

      <form className="mt-8 max-w-xl space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <Field label="Phone" value={form.phone} onChange={(v) => setField("phone", v)} />
        <Field label="Email" type="email" value={form.email} onChange={(v) => setField("email", v)} />
        <Field
          label="Street address"
          value={form.addressLine}
          onChange={(v) => setField("addressLine", v)}
        />
        <Field
          label="City, state, ZIP"
          value={form.cityLine}
          onChange={(v) => setField("cityLine", v)}
        />
        <Field label="Hours" value={form.hours} onChange={(v) => setField("hours", v)} />
        <label className="block text-sm font-medium">
          Service area sentence
          <textarea
            className="mt-1 min-h-24 w-full border border-line bg-paper px-3 py-2"
            value={form.serviceArea}
            onChange={(e) => setField("serviceArea", e.target.value)}
            required
          />
        </label>
        {form.updatedAt ? (
          <p className="text-xs text-muted">
            Last saved {form.updatedAt.replace("T", " ").slice(0, 19)}
            {form.updatedBy ? ` by ${form.updatedBy}` : ""}
          </p>
        ) : (
          <p className="text-xs text-muted">Using the default office details until you save.</p>
        )}
        {message ? (
          <p className={`text-sm ${status === "err" ? "text-danger" : "text-pfeifer"}`}>{message}</p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={status === "loading" || status === "saving"}
            className="min-h-12 bg-pfeifer px-6 font-sans text-sm font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
          >
            {status === "saving" ? "Saving…" : "Save office details"}
          </button>
          <Link to="/admin/" className="inline-flex min-h-12 items-center text-sm text-pfeifer">
            Back to dashboard
          </Link>
        </div>
      </form>
    </AdminShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        type={type}
        required
        className="mt-1 min-h-11 w-full border border-line bg-paper px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
