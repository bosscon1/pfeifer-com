import { useSiteContact } from "@/components/site-contact-provider";
import { clampWatermarkOpacity, clampWatermarkSize } from "@/lib/site-contact";

export function WatermarkOverlay({
  variant = "thumbnail",
  textOverride,
  sizeOverride,
  opacityOverride,
}: {
  variant?: "thumbnail" | "lightbox";
  textOverride?: string;
  sizeOverride?: number;
  opacityOverride?: number;
}) {
  const contact = useSiteContact();
  const text = (textOverride ?? contact.watermarkText ?? "").trim();
  if (!text) return null;

  const baseSize = clampWatermarkSize(sizeOverride ?? contact.watermarkSize);
  const opacityPct = clampWatermarkOpacity(opacityOverride ?? contact.watermarkOpacity);
  const fontSize =
    variant === "thumbnail" ? Math.max(10, Math.round(baseSize * 0.72)) : baseSize;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden p-4"
    >
      <span
        className="max-w-full break-words text-center font-display font-semibold leading-tight tracking-[0.08em] text-white"
        style={{
          fontSize: `${fontSize}px`,
          opacity: opacityPct / 100,
          textShadow: "0 1px 4px rgba(0, 0, 0, 0.7), 0 0 12px rgba(0, 0, 0, 0.35)",
        }}
      >
        {text}
      </span>
    </span>
  );
}
