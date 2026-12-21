import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertStaffUser } from "@/lib/assert-staff";
import { getSql } from "@/lib/db";
import {
  defaultAdminTurnstile,
  defaultPublicTurnstile,
  type AdminTurnstileConfig,
  type PublicTurnstileConfig,
  type TurnstileVerifyResult,
} from "@/lib/turnstile";

const SETTINGS_ID = "default";

type StoredTurnstile = {
  enabled: boolean;
  siteKey: string;
  secretKey: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

function maskSecret(secret: string): string {
  const s = secret.trim();
  if (!s) return "";
  if (s.length <= 6) return "•".repeat(s.length);
  return "•".repeat(Math.min(12, s.length - 4)) + s.slice(-4);
}

let turnstileColReady = false;
async function ensureTurnstileColumn(sql: Awaited<ReturnType<typeof getSql>>) {
  if (turnstileColReady) return;
  try {
    await sql`alter table site_settings add column if not exists turnstile_json text not null default ''`;
    turnstileColReady = true;
  } catch {
    // Table may not exist yet in fresh environments.
  }
}

async function readStoredTurnstile(): Promise<StoredTurnstile> {
  const fallback: StoredTurnstile = {
    enabled: false,
    siteKey: "",
    secretKey: "",
    updatedAt: null,
    updatedBy: null,
  };
  try {
    const sql = await getSql();
    await ensureTurnstileColumn(sql);
    const rows = await sql<{ turnstile_json?: string | null }>`
      select turnstile_json from site_settings where id = ${SETTINGS_ID} limit 1
    `;
    const raw = rows[0]?.turnstile_json;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredTurnstile>;
    return {
      enabled: Boolean(parsed.enabled),
      siteKey: typeof parsed.siteKey === "string" ? parsed.siteKey.trim() : "",
      secretKey: typeof parsed.secretKey === "string" ? parsed.secretKey.trim() : "",
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
      updatedBy: typeof parsed.updatedBy === "string" ? parsed.updatedBy : null,
    };
  } catch {
    return fallback;
  }
}

function toAdminView(row: StoredTurnstile): AdminTurnstileConfig {
  return {
    enabled: row.enabled,
    siteKey: row.siteKey,
    hasSecret: row.secretKey.length > 0,
    secretMask: maskSecret(row.secretKey),
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  };
}

export const getPublicTurnstileConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicTurnstileConfig> => {
    const row = await readStoredTurnstile();
    if (!row.enabled || !row.siteKey || !row.secretKey) {
      return defaultPublicTurnstile();
    }
    return { enabled: true, siteKey: row.siteKey };
  },
);

export const getAdminTurnstileConfig = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AdminTurnstileConfig> => {
    await assertStaffUser(context.userId);
    try {
      return toAdminView(await readStoredTurnstile());
    } catch {
      return defaultAdminTurnstile();
    }
  });

const saveInput = z.object({
  enabled: z.boolean(),
  siteKey: z.string().max(200),
  secretKey: z.string().max(200).optional(),
  clearSecret: z.boolean().optional(),
});

export const saveAdminTurnstileConfig = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(saveInput)
  .handler(async ({ data, context }): Promise<AdminTurnstileConfig> => {
    await assertStaffUser(context.userId);
    const existing = await readStoredTurnstile();
    const siteKey = data.siteKey.trim();
    const secretKey = data.clearSecret
      ? ""
      : data.secretKey && data.secretKey.trim()
        ? data.secretKey.trim()
        : existing.secretKey;

    if (data.enabled && (!siteKey || !secretKey)) {
      throw new Error("Both a Site Key and a Secret Key are required before enabling Turnstile.");
    }

    const next: StoredTurnstile = {
      enabled: data.enabled,
      siteKey,
      secretKey,
      updatedAt: new Date().toISOString(),
      updatedBy: context.userId,
    };
    const sql = await getSql();
    await ensureTurnstileColumn(sql);
    await sql`
      update site_settings
      set turnstile_json = ${JSON.stringify(next)}
      where id = ${SETTINGS_ID}
    `;
    return toAdminView(next);
  });

const verifyInput = z.object({
  secretKey: z.string().max(200).optional(),
  token: z.string().max(4096).optional(),
});

export const verifyAdminTurnstileConfig = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(verifyInput)
  .handler(async ({ data, context }): Promise<TurnstileVerifyResult> => {
    await assertStaffUser(context.userId);
    const existing = await readStoredTurnstile();
    const secret = data.secretKey?.trim() || existing.secretKey;
    const token = data.token?.trim() || "";
    if (!secret) {
      return {
        ok: false,
        verified: false,
        error: "Enter and save your Cloudflare Turnstile Secret Key first.",
      };
    }

    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token || "pfeifer-admin-probe");

    try {
      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });
      const json = (await res.json()) as {
        success?: boolean;
        hostname?: string;
        challenge_ts?: string;
        "error-codes"?: string[];
      };
      const codes = Array.isArray(json["error-codes"]) ? json["error-codes"] : [];

      if (!token) {
        if (codes.includes("invalid-input-secret")) {
          return {
            ok: true,
            verified: false,
            secretValid: false,
            error:
              "Cloudflare rejected the Secret Key (invalid-input-secret). Double-check the Secret Key from your Turnstile widget.",
            errorCodes: codes,
          };
        }
        return {
          ok: true,
          verified: false,
          secretValid: true,
          message:
            "Secret Key was accepted by Cloudflare. Complete the Turnstile test box above and click Verify again to confirm your Site Key and domain too.",
          errorCodes: codes,
        };
      }

      if (json.success) {
        return {
          ok: true,
          verified: true,
          secretValid: true,
          hostname: json.hostname ?? null,
          challengeTs: json.challenge_ts ?? null,
          message: `Verified! Cloudflare accepted both your Site Key and Secret Key${json.hostname ? ` for ${json.hostname}` : ""}.`,
        };
      }

      return {
        ok: true,
        verified: false,
        secretValid: !codes.includes("invalid-input-secret"),
        error: `Cloudflare verification failed${codes.length ? ` (${codes.join(", ")})` : ""}.`,
        errorCodes: codes,
      };
    } catch (err) {
      return {
        ok: false,
        verified: false,
        error: err instanceof Error ? err.message : "Could not reach Cloudflare Turnstile.",
      };
    }
  });
