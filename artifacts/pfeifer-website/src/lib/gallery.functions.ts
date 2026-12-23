import { spawn } from "node:child_process";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertStaffUser } from "@/lib/assert-staff";
import { withBase } from "@/lib/preview-base";
import {
  clampPhotosPerPage,
  DEFAULT_GALLERY_PHOTOS_PER_PAGE,
  GALLERY_SLUGS,
  galleryStem,
  isGalleryCategory,
  MAX_GALLERY_PHOTOS_PER_PAGE,
  MIN_GALLERY_PHOTOS_PER_PAGE,
  slugPart,
  type GalleryCategory,
} from "@/lib/gallery";
import {
  buildSeoAlt,
  buildSeoStemBase,
  CATEGORY_SEO_PROFILES,
  type PhotoMetaEntry,
} from "@/lib/gallery-seo";
import {
  pingGalleryMysql,
  readGallerySettings,
  readGlobalPhotosPerPage,
  writeGallerySettings,
  writeGlobalPhotosPerPage,
} from "@/lib/gallery-mysql";

const IMAGES = join(process.cwd(), "public/images");
const GALLERIES = join(IMAGES, "galleries");
const VIDEOS = join(process.cwd(), "public/videos");
const SCRIPT = join(process.cwd(), "scripts/process-gallery-photo.py");
const DEFAULT_OVERLAY = 55;
const MAX_VIDEO_BYTES = 18 * 1024 * 1024;

export type GalleryFile = {
  name: string;
  url: string;
  bytes: number;
  kind: "large" | "thumb" | "other";
};

export type GalleryFolder = {
  category: GalleryCategory;
  count: number;
  files: GalleryFile[];
  featured: string | null;
  order: string[];
  overlay: number;
  videoName: string | null;
  videoUrl: string | null;
  publicPath: string;
  meta?: Record<string, PhotoMetaEntry>;
};

export type GalleryAlbum = {
  category: string;
  featured: string | null;
  featuredUrl: string | null;
  overlay: number;
  videoUrl: string | null;
  photos: {
    src: string;
    fullSrc: string;
    alt: string;
    name: string;
    width?: number;
    height?: number;
    city?: string;
    style?: string;
    watermarked?: boolean;
  }[];
  photosPerPage?: number;
};

const PREFERENCES_FILE = join(GALLERIES, "preferences.json");

async function readLocalPhotosPerPage(): Promise<number> {
  try {
    const raw = JSON.parse(await readFile(PREFERENCES_FILE, "utf8")) as { photosPerPage?: unknown };
    return clampPhotosPerPage(raw.photosPerPage);
  } catch {
    return DEFAULT_GALLERY_PHOTOS_PER_PAGE;
  }
}

async function readPhotosPerPage(): Promise<number> {
  const remote = await readGlobalPhotosPerPage();
  if (remote !== null) return clampPhotosPerPage(remote);
  return readLocalPhotosPerPage();
}

async function writePhotosPerPage(value: number): Promise<number> {
  const clamped = clampPhotosPerPage(value);
  await mkdir(GALLERIES, { recursive: true });
  await writeFile(PREFERENCES_FILE, `${JSON.stringify({ photosPerPage: clamped }, null, 2)}\n`, "utf8");
  try {
    await writeGlobalPhotosPerPage(clamped);
  } catch {
    /* local preferences.json already persisted */
  }
  return clamped;
}

type Manifest = {
  featured?: string;
  order?: string[];
  overlay?: number;
  video?: string | null;
  meta?: Record<string, PhotoMetaEntry>;
};

function isPhotoLargeName(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower.startsWith(".") || lower.endsWith("-thumb.jpg") || lower.endsWith("-thumb.webp")) {
    return false;
  }
  return lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".webp");
}

function thumbNameFor(largeName: string): string {
  if (/\.webp$/i.test(largeName)) return largeName.replace(/\.webp$/i, "-thumb.webp");
  return largeName.replace(/\.jpe?g$/i, "-thumb.jpg");
}

async function dirHasPhotos(dir: string): Promise<boolean> {
  try {
    const names = await readdir(dir);
    return names.some(isPhotoLargeName);
  } catch {
    return false;
  }
}

async function resolveStore(category: string): Promise<{ dir: string; urlBase: string }> {
  const direct = { dir: join(IMAGES, category), urlBase: `/images/${category}` };
  const nested = { dir: join(GALLERIES, category), urlBase: `/images/galleries/${category}` };
  if (await dirHasPhotos(direct.dir)) return direct;
  if (await dirHasPhotos(nested.dir)) return nested;
  return nested;
}

async function ensureFolders() {
  for (const cat of GALLERY_SLUGS) {
    await mkdir(join(GALLERIES, cat), { recursive: true });
  }
}

function kindOf(name: string): GalleryFile["kind"] {
  const lower = name.toLowerCase();
  if (lower.endsWith("-thumb.jpg") || lower.endsWith("-thumb.webp")) return "thumb";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".webp")) return "large";
  return "other";
}

async function readFileManifest(dir: string): Promise<Manifest> {
  try {
    const raw = JSON.parse(await readFile(join(dir, "gallery.json"), "utf8")) as Manifest;
    const overlay = clampOverlay(raw.overlay);
    const video =
      raw.video === null || raw.video === ""
        ? null
        : typeof raw.video === "string"
          ? raw.video
          : undefined;
    const meta =
      raw.meta && typeof raw.meta === "object" && !Array.isArray(raw.meta) ? raw.meta : undefined;
    return {
      featured: typeof raw.featured === "string" ? raw.featured : undefined,
      order: Array.isArray(raw.order) ? raw.order.filter((n) => typeof n === "string") : undefined,
      overlay,
      video,
      meta,
    };
  } catch {
    return { overlay: DEFAULT_OVERLAY };
  }
}

async function readManifest(category: string, dir: string): Promise<Manifest> {
  const file = await readFileManifest(dir);
  const remote = await readGallerySettings(category);
  if (!remote) return file;
  return {
    featured: remote.featured ?? file.featured,
    order: remote.order ?? file.order,
    overlay: remote.overlay ?? file.overlay,
    video: remote.video !== undefined ? remote.video : file.video,
    meta: file.meta,
  };
}

function clampOverlay(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULT_OVERLAY;
  return Math.max(0, Math.min(80, Math.round(n)));
}

async function writeManifest(category: string, dir: string, patch: Manifest) {
  const prev = await readManifest(category, dir);
  const next: Manifest = {
    featured: patch.featured !== undefined ? patch.featured : prev.featured,
    order: patch.order !== undefined ? patch.order : prev.order,
    overlay: patch.overlay !== undefined ? clampOverlay(patch.overlay) : prev.overlay,
    video: patch.video !== undefined ? patch.video : prev.video,
    meta: patch.meta !== undefined ? patch.meta : prev.meta,
  };
  const out: Record<string, unknown> = {};
  if (next.featured) out.featured = next.featured;
  if (next.order) out.order = next.order;
  if (typeof next.overlay === "number") out.overlay = next.overlay;
  if (next.video === null) out.video = null;
  else if (next.video) out.video = next.video;
  if (next.meta && Object.keys(next.meta).length > 0) out.meta = next.meta;
  await writeGallerySettings(category, next);
  await writeFile(join(dir, "gallery.json"), `${JSON.stringify(out, null, 2)}\n`);
}

async function videoExists(name: string): Promise<boolean> {
  try {
    const info = await stat(join(VIDEOS, name));
    return info.isFile();
  } catch {
    return false;
  }
}

async function resolveVideo(
  category: string,
  declared?: string | null,
): Promise<{ name: string; url: string } | null> {
  if (declared === null) return null;
  const names = [declared, `hero-${category}.mp4`, category === "porches" ? "hero-porch.mp4" : undefined];
  const seen = new Set<string>();
  for (const name of names) {
    if (!name || seen.has(name)) continue;
    seen.add(name);
    if (name.includes("/") || name.includes("\\") || name.startsWith(".")) continue;
    if (!name.endsWith(".mp4")) continue;
    if (await videoExists(name)) return { name, url: withBase(`/videos/${name}`) };
  }
  return null;
}

function sortLarges(names: string[], order?: string[]): string[] {
  const larges = names.filter((n) => kindOf(n) === "large").sort();
  if (!order?.length) return larges;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of order) {
    if (larges.includes(name) && !seen.has(name)) {
      out.push(name);
      seen.add(name);
    }
  }
  for (const name of larges) {
    if (!seen.has(name)) out.push(name);
  }
  return out;
}

async function readFolder(category: GalleryCategory): Promise<GalleryFolder> {
  const store = await resolveStore(category);
  await mkdir(store.dir, { recursive: true });
  const names = (await readdir(store.dir)).filter((n) => !n.startsWith(".") && n !== "gallery.json");
  const manifest = await readManifest(category, store.dir);
  const ordered = sortLarges(names, manifest.order);
  const files: GalleryFile[] = [];
  for (const name of [...ordered, ...names.filter((n) => kindOf(n) !== "large").sort()]) {
    if (files.some((f) => f.name === name)) continue;
    const info = await stat(join(store.dir, name));
    if (!info.isFile()) continue;
    files.push({
      name,
      url: withBase(`${store.urlBase}/${name}`),
      bytes: info.size,
      kind: kindOf(name),
    });
  }
  const featured = manifest.featured && ordered.includes(manifest.featured) ? manifest.featured : ordered[0] ?? null;
  const video = await resolveVideo(category, manifest.video);
  return {
    category,
    count: ordered.length,
    files,
    featured,
    order: ordered,
    overlay: clampOverlay(manifest.overlay),
    videoName: video?.name ?? null,
    videoUrl: video?.url ?? null,
    publicPath: store.urlBase,
    meta: manifest.meta,
  };
}

function nextNumber(existing: string[], city: string, what: string): number {
  const prefix = galleryStem(city, what, 1).replace(/-01$/, "-");
  let max = 0;
  for (const name of existing) {
    if (!name.startsWith(prefix) || name.includes("-thumb.")) continue;
    const m = name.match(/-(\d+)\.(?:jpe?g|webp)$/i);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

function nextSeoNumber(existing: string[], stemBase: string): number {
  const prefix = `${stemBase}-`;
  let max = 0;
  for (const name of existing) {
    if (!name.startsWith(prefix) || name.includes("-thumb.")) continue;
    const m = name.match(/-(\d+)\.(?:jpe?g|webp)$/i);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

function decodeImage(raw: string): Buffer {
  const trimmed = raw.trim();
  const comma = trimmed.indexOf(",");
  const payload = trimmed.startsWith("data:") && comma >= 0 ? trimmed.slice(comma + 1) : trimmed;
  return Buffer.from(payload, "base64");
}

function runProcessor(src: string, large: string, thumb: string): Promise<{
  ok: boolean;
  error?: string;
  large?: { bytes: number; width: number; height: number };
  thumb?: { bytes: number; width: number; height: number };
}> {
  return new Promise((resolve) => {
    const child = spawn("python3", [SCRIPT, src, large, thumb], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (c) => {
      out += String(c);
    });
    child.stderr.on("data", (c) => {
      err += String(c);
    });
    child.on("close", () => {
      try {
        resolve(JSON.parse(out));
      } catch {
        resolve({ ok: false, error: err || out || "Processor failed." });
      }
    });
  });
}

function toAlbum(folder: GalleryFolder): GalleryAlbum {
  const larges = folder.order;
  const photos = larges.map((name) => {
    const thumb = thumbNameFor(name);
    const thumbFile = folder.files.find((f) => f.name === thumb);
    const largeFile = folder.files.find((f) => f.name === name);
    const meta = folder.meta?.[name];
    return {
      name,
      src: thumbFile?.url ?? largeFile?.url ?? "",
      fullSrc: largeFile?.url ?? "",
      alt: meta?.alt?.trim() || name.replace(/\.(?:jpe?g|webp)$/i, "").replace(/-/g, " "),
      ...(meta?.width ? { width: meta.width } : {}),
      ...(meta?.height ? { height: meta.height } : {}),
      ...(meta?.city ? { city: meta.city } : {}),
      ...(meta?.style ? { style: meta.style } : {}),
      ...(meta?.watermarked ? { watermarked: true } : {}),
    };
  });
  const featured = folder.featured;
  const featuredFile = folder.files.find((f) => f.name === featured);
  return {
    category: folder.category,
    featured,
    featuredUrl: featuredFile?.url ?? photos[0]?.fullSrc ?? null,
    overlay: folder.overlay,
    videoUrl: folder.videoUrl,
    photos,
  };
}

export const listGalleryFolders = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaffUser(context.userId);
    await ensureFolders();
    const folders: GalleryFolder[] = [];
    for (const category of GALLERY_SLUGS) {
      folders.push(await readFolder(category));
    }
    return folders;
  });

export const galleryMysqlStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaffUser(context.userId);
    return pingGalleryMysql();
  });

export const loadGalleryAlbum = createServerFn({ method: "GET" })
  .validator(z.object({ category: z.string() }))
  .handler(async ({ data }) => {
    if (!isGalleryCategory(data.category)) throw new Error("Unknown gallery.");
    const [folder, photosPerPage] = await Promise.all([readFolder(data.category), readPhotosPerPage()]);
    return { ...toAlbum(folder), photosPerPage };
  });

export const getGalleryPreferences = createServerFn({ method: "GET" }).handler(async () => {
  const photosPerPage = await readPhotosPerPage();
  return { photosPerPage };
});

export const saveGalleryPreferences = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      photosPerPage: z.number().int().min(MIN_GALLERY_PHOTOS_PER_PAGE).max(MAX_GALLERY_PHOTOS_PER_PAGE),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    const photosPerPage = await writePhotosPerPage(data.photosPerPage);
    return { photosPerPage };
  });

export const saveGalleryAlbum = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      featured: z.string().min(1),
      order: z.array(z.string()).min(1),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    const store = await resolveStore(data.category);
    const folder = await readFolder(data.category);
    const allowed = new Set(folder.files.filter((f) => f.kind === "large").map((f) => f.name));
    const order = data.order.filter((name) => allowed.has(name));
    const featured = allowed.has(data.featured) ? data.featured : order[0];
    if (!featured) throw new Error("No photos in that folder yet.");
    await writeManifest(data.category, store.dir, { featured, order });
    return toAlbum(await readFolder(data.category));
  });

export const deleteGalleryPhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      name: z.string().min(1).max(180),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    if (data.name.includes("/") || data.name.includes("\\") || data.name.startsWith(".")) {
      throw new Error("Invalid file name.");
    }
    if (
      !data.name.endsWith(".jpg") &&
      !data.name.endsWith(".jpeg") &&
      !data.name.endsWith(".webp")
    ) {
      throw new Error("Only gallery JPEGs and WebPs can be deleted here.");
    }
    const store = await resolveStore(data.category);
    const folder = await readFolder(data.category);
    const allowed = new Set(folder.files.map((f) => f.name));
    const largeName = data.name.endsWith("-thumb.webp")
      ? data.name.replace(/-thumb\.webp$/i, ".webp")
      : data.name.endsWith("-thumb.jpg")
        ? data.name.replace(/-thumb\.jpg$/i, ".jpg")
        : data.name;
    if (!allowed.has(largeName) && !allowed.has(data.name)) {
      throw new Error("That photo is not in this folder.");
    }
    const thumbName = thumbNameFor(largeName);
    for (const name of [largeName, thumbName]) {
      try {
        await unlink(join(store.dir, name));
      } catch {
        // already gone
      }
    }
    const order = folder.order.filter((n) => n !== largeName);
    const featured = folder.featured === largeName ? order[0] ?? null : folder.featured;
    const nextMeta = folder.meta ? { ...folder.meta } : undefined;
    if (nextMeta && largeName in nextMeta) delete nextMeta[largeName];
    await writeManifest(data.category, store.dir, {
      featured: featured ?? undefined,
      order,
      ...(nextMeta ? { meta: nextMeta } : {}),
    });
    return { folder: await readFolder(data.category), deleted: largeName };
  });

export const uploadGalleryPhotos = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      city: z.string().max(40).optional().default(""),
      what: z.string().min(2).max(48),
      files: z
        .array(
          z.object({
            name: z.string().min(1).max(180),
            data: z.string().min(32),
          }),
        )
        .min(1)
        .max(12),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    const what = slugPart(data.what);
    if (!what) throw new Error("Describe what the photos show.");
    const city = slugPart(data.city ?? "");
    await ensureFolders();
    const store = await resolveStore(data.category);
    const folder = await readFolder(data.category);
    let n = nextNumber(folder.files.map((f) => f.name), city, what);
    const results: {
      original: string;
      stem: string;
      largeUrl: string;
      thumbUrl: string;
      largeKb: number;
      thumbKb: number;
      error?: string;
    }[] = [];

    for (const file of data.files) {
      const stem = galleryStem(city, what, n);
      n += 1;
      const tmp = join(tmpdir(), `pfeifer-${Date.now()}-${n}-${file.name.replace(/[^\w.-]+/g, "")}`);
      const largePath = join(store.dir, `${stem}.jpg`);
      const thumbPath = join(store.dir, `${stem}-thumb.jpg`);
      try {
        await writeFile(tmp, decodeImage(file.data));
        const processed = await runProcessor(tmp, largePath, thumbPath);
        if (!processed.ok) {
          results.push({
            original: file.name,
            stem,
            largeUrl: "",
            thumbUrl: "",
            largeKb: 0,
            thumbKb: 0,
            error: processed.error || "Could not process that photo.",
          });
          continue;
        }
        results.push({
          original: file.name,
          stem,
          largeUrl: withBase(`${store.urlBase}/${stem}.jpg`),
          thumbUrl: withBase(`${store.urlBase}/${stem}-thumb.jpg`),
          largeKb: Math.round((processed.large?.bytes ?? 0) / 1024),
          thumbKb: Math.round((processed.thumb?.bytes ?? 0) / 1024),
        });
      } catch (err) {
        results.push({
          original: file.name,
          stem,
          largeUrl: "",
          thumbUrl: "",
          largeKb: 0,
          thumbKb: 0,
          error: err instanceof Error ? err.message : "Upload failed.",
        });
      }
    }

    return {
      category: data.category,
      folders: await Promise.all(GALLERY_SLUGS.map((c) => readFolder(c))),
      results,
    };
  });

export const saveGalleryHero = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      overlay: z.number().min(0).max(80),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    const store = await resolveStore(data.category);
    await mkdir(store.dir, { recursive: true });
    await writeManifest(data.category, store.dir, { overlay: clampOverlay(data.overlay) });
    return readFolder(data.category);
  });

export const uploadGalleryVideo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      name: z.string().min(1).max(180),
      data: z.string().min(32),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    const buf = decodeImage(data.data);
    if (buf.byteLength > MAX_VIDEO_BYTES) {
      throw new Error("Keep the hero video under 18 MB.");
    }
    if (buf.byteLength < 32) throw new Error("That file is empty.");
    await mkdir(VIDEOS, { recursive: true });
    const name = `hero-${data.category}.mp4`;
    await writeFile(join(VIDEOS, name), buf);
    const store = await resolveStore(data.category);
    await mkdir(store.dir, { recursive: true });
    await writeManifest(data.category, store.dir, { video: name });
    return readFolder(data.category);
  });

export const deleteGalleryVideo = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ category: z.string() }))
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");
    const name = `hero-${data.category}.mp4`;
    try {
      await unlink(join(VIDEOS, name));
    } catch {
      /* not uploaded, or already gone */
    }
    const store = await resolveStore(data.category);
    await mkdir(store.dir, { recursive: true });
    await writeManifest(data.category, store.dir, { video: null });
    return readFolder(data.category);
  });

function isWebpBuffer(buf: Buffer): boolean {
  return (
    buf.byteLength >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

export const uploadBatchWebpPhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      city: z.string().max(60).optional().default(""),
      feature: z.string().max(80).optional().default(""),
      alt: z.string().max(220).optional().default(""),
      largeDataUrl: z.string().min(32),
      thumbDataUrl: z.string().min(32),
      width: z.number().int().min(100).max(8000).optional(),
      height: z.number().int().min(100).max(8000).optional(),
      takenAt: z.string().max(40).optional(),
      prepend: z.boolean().optional().default(true),
      watermarked: z.boolean().optional().default(false),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");

    const largeBuf = decodeImage(data.largeDataUrl);
    const thumbBuf = decodeImage(data.thumbDataUrl);
    if (!isWebpBuffer(largeBuf) || !isWebpBuffer(thumbBuf)) {
      throw new Error("Expected WebP image data.");
    }
    if (largeBuf.byteLength > 8 * 1024 * 1024 || thumbBuf.byteLength > 3 * 1024 * 1024) {
      throw new Error("Encoded WebP photo is too large.");
    }

    await ensureFolders();
    const store = await resolveStore(data.category);
    await mkdir(store.dir, { recursive: true });
    const folder = await readFolder(data.category);

    const stemBase = buildSeoStemBase({
      category: data.category,
      feature: data.feature,
      city: data.city,
    });
    const seq = nextSeoNumber(
      folder.files.map((f) => f.name),
      stemBase,
    );
    const pad = String(seq).padStart(2, "0");
    const largeName = `${stemBase}-${pad}.webp`;
    const thumbName = `${stemBase}-${pad}-thumb.webp`;

    await writeFile(join(store.dir, largeName), largeBuf);
    await writeFile(join(store.dir, thumbName), thumbBuf);

    const profile = CATEGORY_SEO_PROFILES[data.category];
    const cleanAlt =
      data.alt.trim() ||
      buildSeoAlt({
        category: data.category,
        feature: data.feature,
        city: data.city,
      });

    const nextOrder = data.prepend
      ? [largeName, ...folder.order.filter((n) => n !== largeName)]
      : [...folder.order.filter((n) => n !== largeName), largeName];
    const nextMeta: Record<string, PhotoMetaEntry> = {
      ...(folder.meta ?? {}),
      [largeName]: {
        alt: cleanAlt,
        ...(data.city.trim() ? { city: data.city.trim() } : {}),
        style: profile.styleLabel,
        ...(data.feature.trim() ? { feature: data.feature.trim() } : {}),
        ...(data.width ? { width: data.width } : {}),
        ...(data.height ? { height: data.height } : {}),
        ...(data.takenAt ? { takenAt: data.takenAt } : {}),
        ...(data.watermarked ? { watermarked: true } : {}),
        uploadedAt: new Date().toISOString(),
      },
    };

    await writeManifest(data.category, store.dir, {
      order: nextOrder,
      featured: folder.featured ?? largeName,
      meta: nextMeta,
    });

    const updatedFolder = await readFolder(data.category);
    return {
      name: largeName,
      largeUrl: withBase(`${store.urlBase}/${largeName}`),
      thumbUrl: withBase(`${store.urlBase}/${thumbName}`),
      largeKb: Math.round(largeBuf.byteLength / 1024),
      thumbKb: Math.round(thumbBuf.byteLength / 1024),
      alt: cleanAlt,
      folder: updatedFolder,
    };
  });

export const describeBatchPhotos = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      category: z.string(),
      city: z.string().max(60).optional().default(""),
      photos: z
        .array(
          z.object({
            id: z.string().min(1).max(64),
            dataUrl: z.string().min(32),
            city: z.string().max(60).optional().default(""),
          }),
        )
        .min(1)
        .max(6),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isGalleryCategory(data.category)) throw new Error("Pick a gallery folder.");

    const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
    const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
    if (!baseURL || !apiKey) {
      throw new Error("AI Assist is not configured in this environment.");
    }

    const { default: OpenAI } = await import("openai");
    const openai = new OpenAI({ apiKey, baseURL });
    const profile = CATEGORY_SEO_PROFILES[data.category];

    const descriptions: Array<{ id: string; feature: string; alt: string }> = [];

    for (const item of data.photos) {
      const effectiveCity = (item.city || data.city || "").trim();
      const cityHint = effectiveCity ? `City: ${effectiveCity}, GA.` : "City: Fayette/Coweta County, GA.";
      const response = await openai.chat.completions.create({
        model: "gpt-6-luna",
        max_completion_tokens: 1024,
        messages: [
          {
            role: "system",
            content:
              "You write concise, factual local-SEO photo tags and alt text for Pfeifer Building Company, a residential and commercial builder in Georgia. Return ONLY valid JSON with keys \"feature\" (2 to 4 plain words describing the standout visible material or architectural detail, e.g. \"Composite Cable Railing\" or \"White Oak Island\") and \"alt\" (one natural sentence, 10 to 18 words, naming the project style, visible detail, city if given, and Pfeifer Building Company). No markdown fences.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Category/Style: ${profile.styleLabel}. ${cityHint} Describe this project photo as JSON {"feature":"...","alt":"..."}.`,
              },
              {
                type: "image_url",
                image_url: { url: item.dataUrl, detail: "low" },
              },
            ],
          },
        ],
      });

      const raw = (response.choices[0]?.message?.content ?? "").trim();
      let feature = "";
      let alt = "";
      try {
        const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
        const parsed = JSON.parse(cleaned) as { feature?: unknown; alt?: unknown };
        if (typeof parsed.feature === "string") feature = parsed.feature.trim().slice(0, 60);
        if (typeof parsed.alt === "string") alt = parsed.alt.trim().slice(0, 200);
      } catch {
        feature = "";
        alt = "";
      }

      descriptions.push({
        id: item.id,
        feature,
        alt:
          alt ||
          buildSeoAlt({
            category: data.category,
            feature,
            city: effectiveCity,
          }),
      });
    }

    return { descriptions };
  });
