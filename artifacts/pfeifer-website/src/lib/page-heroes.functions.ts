import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertStaffUser } from "@/lib/assert-staff";

export type PageHeroOverride = {
  url: string;
  overlay?: number;
  focusX?: number;
  focusY?: number;
  alt?: string;
  /** Chosen by xAI, so it can be listed and undone. */
  ai?: boolean;
};

export type PageHeroMap = Record<string, PageHeroOverride>;

const HERO_DIR = join(process.cwd(), "public/images/page-heroes");
const HERO_MANIFEST = join(process.cwd(), "public/images/galleries/page-heroes.json");
const MAX_HERO_BYTES = 15 * 1024 * 1024;

function normalizePath(input: string): string {
  const clean = input.split("#")[0]!.split("?")[0]!.trim().replace(/\/+/g, "/");
  if (!clean.startsWith("/") || clean.includes("..")) {
    throw new Error("Invalid page path.");
  }
  const normalized = clean === "/" ? "/" : clean.endsWith("/") ? clean : `${clean}/`;
  if (normalized.length > 160 || !/^\/[a-zA-Z0-9/_-]*$/.test(normalized)) {
    throw new Error("Invalid page path.");
  }
  return normalized;
}

async function readManifest(): Promise<PageHeroMap> {
  try {
    const raw = JSON.parse(await readFile(HERO_MANIFEST, "utf8")) as unknown;
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as PageHeroMap) : {};
  } catch {
    return {};
  }
}

async function writeManifest(map: PageHeroMap): Promise<void> {
  await mkdir(join(process.cwd(), "public/images/galleries"), { recursive: true });
  await writeFile(HERO_MANIFEST, `${JSON.stringify(map, null, 2)}\n`, "utf8");
}

function decodeDataUrl(dataUrl: string): { buf: Buffer; ext: string } {
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!match) throw new Error("Upload a valid JPG, PNG, or WebP image.");
  const rawExt = match[1]!.toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const buf = Buffer.from(match[2]!, "base64");
  if (buf.byteLength === 0) throw new Error("That file is empty.");
  if (buf.byteLength > MAX_HERO_BYTES) throw new Error("Keep header images under 15 MB.");
  return { buf, ext };
}

export const loadPageHeroes = createServerFn({ method: "GET" }).handler(async () => {
  return readManifest();
});

export const uploadPageHero = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      path: z.string().min(1).max(160),
      data: z.string().min(32),
      overlay: z.number().min(0).max(80).optional(),
      focusX: z.number().min(0).max(100).optional(),
      focusY: z.number().min(0).max(100).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    const path = normalizePath(data.path);
    const { buf, ext } = decodeDataUrl(data.data);
    await mkdir(HERO_DIR, { recursive: true });
    const slug = path.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "home";
    const filename = `hero-${slug}-${randomBytes(6).toString("hex")}.${ext}`;
    await writeFile(join(HERO_DIR, filename), buf);

    const map = await readManifest();
    const overlay = typeof data.overlay === "number" ? Math.max(0, Math.min(80, Math.round(data.overlay))) : 55;
    const focusX = typeof data.focusX === "number" ? Math.max(0, Math.min(100, Math.round(data.focusX))) : 50;
    const focusY = typeof data.focusY === "number" ? Math.max(0, Math.min(100, Math.round(data.focusY))) : 50;
    map[path] = { url: `/images/page-heroes/${filename}`, overlay, focusX, focusY };
    await writeManifest(map);
    return { path, hero: map[path]!, heroes: map };
  });

export const updatePageHeroOverlay = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      path: z.string().min(1).max(160),
      overlay: z.number().min(0).max(80),
      focusX: z.number().min(0).max(100).optional(),
      focusY: z.number().min(0).max(100).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    const path = normalizePath(data.path);
    const map = await readManifest();
    if (map[path]) {
      const next: PageHeroOverride = {
        ...map[path]!,
        overlay: Math.max(0, Math.min(80, Math.round(data.overlay))),
      };
      if (typeof data.focusX === "number") {
        next.focusX = Math.max(0, Math.min(100, Math.round(data.focusX)));
      }
      if (typeof data.focusY === "number") {
        next.focusY = Math.max(0, Math.min(100, Math.round(data.focusY)));
      }
      map[path] = next;
      await writeManifest(map);
    }
    return { path, hero: map[path] ?? null, heroes: map };
  });

export const resetPageHero = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ path: z.string().min(1).max(160) }))
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    const path = normalizePath(data.path);
    const map = await readManifest();
    delete map[path];
    await writeManifest(map);
    return { path, hero: null, heroes: map };
  });
