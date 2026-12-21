import { SITE } from "@/data/site";

export const DEFAULT_WATERMARK_SIZE = 24;
export const DEFAULT_WATERMARK_OPACITY = 25;

export function clampWatermarkSize(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULT_WATERMARK_SIZE;
  return Math.max(12, Math.min(64, Math.round(n)));
}

export function clampWatermarkOpacity(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULT_WATERMARK_OPACITY;
  return Math.max(5, Math.min(80, Math.round(n)));
}

export type SiteContact = {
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
  phoneHref: string;
  emailHref: string;
  mapsHref: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

export function phoneHrefFrom(phone: string) {
  return `tel:${phone.replace(/\D/g, "")}`;
}

export function emailHrefFrom(email: string) {
  return `mailto:${email.trim()}`;
}

export function mapsHrefFrom(addressLine: string, cityLine: string) {
  const q = encodeURIComponent(`${addressLine} ${cityLine}`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function defaultSiteContact(): SiteContact {
  return {
    phone: SITE.phone,
    email: SITE.email,
    ccEmails: "",
    addressLine: SITE.addressLine,
    cityLine: SITE.cityLine,
    hours: SITE.hours,
    serviceArea: SITE.serviceArea,
    watermarkText: "",
    watermarkSize: DEFAULT_WATERMARK_SIZE,
    watermarkOpacity: DEFAULT_WATERMARK_OPACITY,
    phoneHref: SITE.phoneHref,
    emailHref: SITE.emailHref,
    mapsHref: SITE.mapsHref,
    updatedAt: null,
    updatedBy: null,
  };
}

export function withDerivedContact(
  row: Omit<
    SiteContact,
    "phoneHref" | "emailHref" | "mapsHref" | "ccEmails" | "watermarkText" | "watermarkSize" | "watermarkOpacity"
  > & {
    ccEmails?: string | null;
    watermarkText?: string | null;
    watermarkSize?: number | null;
    watermarkOpacity?: number | null;
  },
): SiteContact {
  return {
    ...row,
    ccEmails: typeof row.ccEmails === "string" ? row.ccEmails.trim() : "",
    watermarkText: typeof row.watermarkText === "string" ? row.watermarkText.trim().slice(0, 80) : "",
    watermarkSize: clampWatermarkSize(row.watermarkSize),
    watermarkOpacity: clampWatermarkOpacity(row.watermarkOpacity),
    phoneHref: phoneHrefFrom(row.phone),
    emailHref: emailHrefFrom(row.email),
    mapsHref: mapsHrefFrom(row.addressLine, row.cityLine),
  };
}
