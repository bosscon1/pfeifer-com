import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertStaffUser } from "@/lib/assert-staff";
import { getSql } from "@/lib/db";
import { defaultSiteAnalytics, type SiteAnalyticsConfig } from "@/lib/analytics";

const SETTINGS_ID = "default";
const GA_RE = /^(G|GT|AW|DC)-[A-Z0-9]{4,20}$/;
const GTM_RE = /^GTM-[A-Z0-9]{4,20}$/;

function extractVerificationToken(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/content=["']([^"']+)["']/i);
  const token = (match ? match[1] : trimmed).replace(/[^a-zA-Z0-9._-]/g, "");
  return token.slice(0, 160);
}

let analyticsColReady = false;
async function ensureAnalyticsColumn(sql: Awaited<ReturnType<typeof getSql>>) {
  if (analyticsColReady) return;
  try {
    await sql`alter table site_settings add column if not exists analytics_json text not null default ''`;
    analyticsColReady = true;
  } catch {
    // Fresh environments may not have site_settings yet.
  }
}

async function readAnalytics(): Promise<SiteAnalyticsConfig> {
  try {
    const sql = await getSql();
    await ensureAnalyticsColumn(sql);
    const rows = await sql<{ analytics_json?: string | null }>`
      select analytics_json from site_settings where id = ${SETTINGS_ID} limit 1
    `;
    const raw = rows[0]?.analytics_json;
    if (!raw) return defaultSiteAnalytics();
    const parsed = JSON.parse(raw) as Partial<SiteAnalyticsConfig>;
    return {
      gaMeasurementId: typeof parsed.gaMeasurementId === "string" ? parsed.gaMeasurementId.trim() : "",
      gtmId: typeof parsed.gtmId === "string" ? parsed.gtmId.trim() : "",
      siteVerification: typeof parsed.siteVerification === "string" ? parsed.siteVerification.trim() : "",
      siteKitSnippet: typeof parsed.siteKitSnippet === "string" ? parsed.siteKitSnippet.trim() : "",
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
      updatedBy: typeof parsed.updatedBy === "string" ? parsed.updatedBy : null,
    };
  } catch {
    return defaultSiteAnalytics();
  }
}

export const getPublicSiteAnalytics = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteAnalyticsConfig> => readAnalytics(),
);

export const getAdminSiteAnalytics = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SiteAnalyticsConfig> => {
    await assertStaffUser(context.userId);
    return readAnalytics();
  });

const saveInput = z.object({
  gaMeasurementId: z.string().max(40).default(""),
  gtmId: z.string().max(40).default(""),
  siteVerification: z.string().max(400).default(""),
  siteKitSnippet: z.string().max(12000).default(""),
});

export const saveAdminSiteAnalytics = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(saveInput)
  .handler(async ({ data, context }): Promise<SiteAnalyticsConfig> => {
    await assertStaffUser(context.userId);
    const ga = data.gaMeasurementId.trim().toUpperCase();
    if (ga && !GA_RE.test(ga)) {
      throw new Error("Enter a valid Google Analytics Measurement ID (for example G-XXXXXXXXXX).");
    }
    const gtm = data.gtmId.trim().toUpperCase();
    if (gtm && !GTM_RE.test(gtm)) {
      throw new Error("Enter a valid Google Tag Manager ID (for example GTM-XXXXXXX).");
    }
    const next: SiteAnalyticsConfig = {
      gaMeasurementId: ga,
      gtmId: gtm,
      siteVerification: extractVerificationToken(data.siteVerification),
      siteKitSnippet: data.siteKitSnippet.trim().slice(0, 12000),
      updatedAt: new Date().toISOString(),
      updatedBy: context.userId,
    };
    const sql = await getSql();
    await ensureAnalyticsColumn(sql);
    await sql`
      update site_settings
      set analytics_json = ${JSON.stringify(next)}
      where id = ${SETTINGS_ID}
    `;
    return next;
  });
