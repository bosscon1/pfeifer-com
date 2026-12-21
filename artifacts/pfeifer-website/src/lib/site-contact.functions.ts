import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { assertStaffUser } from "@/lib/assert-staff";
import {
  clampWatermarkOpacity,
  clampWatermarkSize,
  DEFAULT_WATERMARK_OPACITY,
  DEFAULT_WATERMARK_SIZE,
  defaultSiteContact,
  withDerivedContact,
  type SiteContact,
} from "@/lib/site-contact";

const SETTINGS_ID = "default";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeCcEmailsInput(raw: string): string {
  const parts = raw
    .replace(/[\r\n]+/g, " ")
    .split(/[,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const addr of parts) {
    if (!EMAIL_RE.test(addr)) {
      throw new Error(`Invalid CC email address: ${addr}`);
    }
    const key = addr.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      valid.push(addr);
    }
  }
  return valid.join(", ");
}

const contactInput = z.object({
  phone: z.string().min(7).max(40),
  email: z.string().email().max(120),
  ccEmails: z.string().max(400).optional().default(""),
  addressLine: z.string().min(4).max(120),
  cityLine: z.string().min(4).max(120),
  hours: z.string().min(4).max(200),
  serviceArea: z.string().min(8).max(240),
  watermarkText: z.string().max(80).optional().default(""),
  watermarkSize: z.number().int().min(12).max(64).optional().default(DEFAULT_WATERMARK_SIZE),
  watermarkOpacity: z.number().int().min(5).max(80).optional().default(DEFAULT_WATERMARK_OPACITY),
});

type SettingsRow = {
  phone: string;
  email: string;
  cc_emails?: string | null;
  address_line: string;
  city_line: string;
  hours: string;
  service_area: string;
  watermark_text?: string | null;
  watermark_size?: number | null;
  watermark_opacity?: number | null;
  updated_at: string | Date;
  updated_by: string;
};

function fromRow(row: SettingsRow): SiteContact {
  return withDerivedContact({
    phone: row.phone,
    email: row.email,
    ccEmails: row.cc_emails ?? "",
    addressLine: row.address_line,
    cityLine: row.city_line,
    hours: row.hours,
    serviceArea: row.service_area,
    watermarkText: row.watermark_text ?? "",
    watermarkSize: row.watermark_size ?? DEFAULT_WATERMARK_SIZE,
    watermarkOpacity: row.watermark_opacity ?? DEFAULT_WATERMARK_OPACITY,
    updatedAt: row.updated_at ? String(row.updated_at) : null,
    updatedBy: row.updated_by || null,
  });
}

let extraColumnsReady = false;
async function ensureExtraColumns(sql: Awaited<ReturnType<typeof getSql>>) {
  if (extraColumnsReady) return;
  try {
    await sql`alter table site_settings add column if not exists cc_emails text not null default ''`;
    await sql`alter table site_settings add column if not exists watermark_text text not null default ''`;
    await sql`alter table site_settings add column if not exists watermark_size integer not null default 24`;
    await sql`alter table site_settings add column if not exists watermark_opacity integer not null default 25`;
    extraColumnsReady = true;
  } catch {
    // Table may not exist yet in fresh environments; let readSettings handle fallback.
  }
}

async function readSettings(): Promise<SiteContact> {
  const sql = await getSql();
  await ensureExtraColumns(sql);
  const rows = await sql<SettingsRow>`
    select phone, email, cc_emails, address_line, city_line, hours, service_area,
           watermark_text, watermark_size, watermark_opacity, updated_at, updated_by
    from site_settings
    where id = ${SETTINGS_ID}
    limit 1
  `;
  if (!rows[0]) return defaultSiteContact();
  return fromRow(rows[0]);
}

export const getPublicSiteContact = createServerFn({ method: "GET" }).handler(
  async () => readSettings(),
);

export const getAdminSiteContact = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaffUser(context.userId);
    return readSettings();
  });

export const saveAdminSiteContact = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(contactInput)
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    const ccClean = normalizeCcEmailsInput(data.ccEmails ?? "");
    const wmText = (data.watermarkText ?? "").trim().slice(0, 80);
    const wmSize = clampWatermarkSize(data.watermarkSize);
    const wmOpacity = clampWatermarkOpacity(data.watermarkOpacity);
    const sql = await getSql();
    await ensureExtraColumns(sql);
    await sql`
      insert into site_settings (
        id, phone, email, cc_emails, address_line, city_line, hours, service_area,
        watermark_text, watermark_size, watermark_opacity, updated_at, updated_by
      ) values (
        ${SETTINGS_ID},
        ${data.phone.trim()},
        ${data.email.trim()},
        ${ccClean},
        ${data.addressLine.trim()},
        ${data.cityLine.trim()},
        ${data.hours.trim()},
        ${data.serviceArea.trim()},
        ${wmText},
        ${wmSize},
        ${wmOpacity},
        now(),
        ${context.userId}
      )
      on conflict (id) do update set
        phone = excluded.phone,
        email = excluded.email,
        cc_emails = excluded.cc_emails,
        address_line = excluded.address_line,
        city_line = excluded.city_line,
        hours = excluded.hours,
        service_area = excluded.service_area,
        watermark_text = excluded.watermark_text,
        watermark_size = excluded.watermark_size,
        watermark_opacity = excluded.watermark_opacity,
        updated_at = now(),
        updated_by = excluded.updated_by
    `;
    return readSettings();
  });
