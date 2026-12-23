import { useEffect, useState, type FormEvent } from "react";
import { Image as ImageIcon, RotateCcw } from "lucide-react";
import { notifySiteContactUpdated } from "@/components/site-contact-provider";
import { WatermarkOverlay } from "@/components/watermark-overlay";
import { showAdminToast } from "@/lib/admin-toast";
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

export function AdminWatermarkCard({ ready }: { ready: boolean }) {
  const [form, setForm] = useState<SiteContact>(defaultSiteContact);
  const [status, setStatus] = useState<"loading" | "ready" | "saving" | "saved" | "err">("loading");
  const [message, setMessage] = useState("");
  const liveHost = isLivePfeiferHost();

  useEffect(() => {
    if (!ready) return;
    let live = true;
    const loader = liveHost
      ? phpLoadPublicSiteContact().then((raw) => (raw ? withDerivedContact(raw) : defaultSiteContact()))
      : getAdminSiteContact();

    void loader
      .then((row) => {
        if (!live) return;
        setForm(row);
        setStatus("ready");
      })
      .catch(() => {
        if (!live) return;
        setStatus("err");
        setMessage("Could not load watermark settings.");
      });
    return () => {
      live = false;
    };
  }, [ready, liveHost]);

  async function persist(
    patch: { watermarkText: string; watermarkSize: number; watermarkOpacity: number },
    successText: string,
  ) {
    setStatus("saving");
    setMessage("");
    const next = {
      phone: form.phone,
      email: form.email,
      ccEmails: form.ccEmails,
      addressLine: form.addressLine,
      cityLine: form.cityLine,
      hours: form.hours,
      serviceArea: form.serviceArea,
      watermarkText: patch.watermarkText,
      watermarkSize: clampWatermarkSize(patch.watermarkSize),
      watermarkOpacity: clampWatermarkOpacity(patch.watermarkOpacity),
    };
    try {
      const saved = liveHost
        ? withDerivedContact(await phpSaveSiteContact(next))
        : await saveAdminSiteContact({ data: next });
      setForm(saved);
      notifySiteContactUpdated(saved);
      setStatus("saved");
      setMessage(successText);
      showAdminToast(successText);
    } catch (err) {
      setStatus("err");
      setMessage(err instanceof Error ? err.message : "Could not save watermark settings.");
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    const cleaned = form.watermarkText.trim();
    await persist(
      {
        watermarkText: cleaned,
        watermarkSize: form.watermarkSize,
        watermarkOpacity: form.watermarkOpacity,
      },
      cleaned ? "Gallery watermark settings saved." : "Gallery watermark turned off.",
    );
  }

  async function onClear() {
    await persist(
      {
        watermarkText: "",
        watermarkSize: form.watermarkSize,
        watermarkOpacity: form.watermarkOpacity,
      },
      "Gallery watermark turned off.",
    );
  }

  return (
    <section className="mt-6 border border-line bg-paper p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center bg-pfeifer text-paper">
          <ImageIcon className="size-5" />
        </div>
        <div>
          <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Gallery photo watermark
          </p>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Sets the centered watermark text, size, and opacity used both as a live overlay on
            existing gallery photos and when baking the watermark directly into newly uploaded WebP
            files below. Leave text blank to turn it off.
          </p>
        </div>
      </div>

      <form onSubmit={(e) => void onSave(e)} className="mt-4 space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
              Watermark text
              <input
                type="text"
                maxLength={80}
                value={form.watermarkText}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, watermarkText: e.target.value }));
                  setStatus("ready");
                }}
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
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, watermarkSize: Number(e.target.value) }));
                    setStatus("ready");
                  }}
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
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, watermarkOpacity: Number(e.target.value) }));
                    setStatus("ready");
                  }}
                  className="mt-2 w-full accent-pfeifer"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={status === "loading" || status === "saving"}
                className="min-h-10 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-60"
              >
                {status === "saving" ? "Saving…" : "Save watermark"}
              </button>
              {form.watermarkText.trim() ? (
                <button
                  type="button"
                  disabled={status === "loading" || status === "saving"}
                  onClick={() => void onClear()}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold text-ink hover:bg-cream disabled:opacity-60"
                >
                  <RotateCcw className="size-3.5" />
                  Clear watermark
                </button>
              ) : null}
            </div>

            {message ? (
              <p className={`text-xs ${status === "err" ? "text-danger" : "text-pfeifer"}`}>
                {message}
              </p>
            ) : null}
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
        </div>
      </form>
    </section>
  );
}
