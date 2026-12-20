import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { assertStaffUser } from "@/lib/assert-staff";
import {
  isInlinePhotoSlotId,
  isSafeLocalImagePath,
  type InlinePhotoEntry,
  type InlinePhotoManifest,
} from "@/lib/inline-photos";

const IMAGES_DIR = join(process.cwd(), "public/images");
const INLINE_DIR = join(IMAGES_DIR, "inline");
const MANIFEST_PATH = join(INLINE_DIR, "manifest.json");
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type LibraryPhotoItem = {
  src: string;
  name: string;
  folder: string;
};

function detectImageExtension(buf: Buffer): "jpg" | "png" | "webp" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

function decodeDataUrl(raw: string): Buffer {
  const trimmed = raw.trim();
  const comma = trimmed.indexOf(",");
  const payload = trimmed.startsWith("data:") && comma >= 0 ? trimmed.slice(comma + 1) : trimmed;
  return Buffer.from(payload, "base64");
}

function diskPathForImageSrc(src: string): string | null {
  if (!isSafeLocalImagePath(src)) return null;
  const rel = src.replace(/^\/images\//, "");
  const full = resolve(IMAGES_DIR, rel);
  const root = resolve(IMAGES_DIR);
  if (full !== root && !full.startsWith(`${root}${sep}`)) return null;
  return full;
}

async function fileExists(path: string): Promise<boolean> {
  try {
    const info = await stat(path);
    return info.isFile();
  } catch {
    return false;
  }
}

async function readManifestFromDisk(): Promise<InlinePhotoManifest> {
  try {
    const raw = JSON.parse(await readFile(MANIFEST_PATH, "utf8")) as Record<string, unknown>;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const valid: InlinePhotoManifest = {};
    for (const [slotId, value] of Object.entries(raw)) {
      if (!isInlinePhotoSlotId(slotId) || !value || typeof value !== "object") continue;
      const entry = value as Partial<InlinePhotoEntry>;
      if (typeof entry.src !== "string" || !isSafeLocalImagePath(entry.src)) continue;
      const fullPath = diskPathForImageSrc(entry.src);
      if (!fullPath || !(await fileExists(fullPath))) continue;
      valid[slotId] = {
        src: entry.src,
        alt: typeof entry.alt === "string" && entry.alt.trim() ? entry.alt.trim() : undefined,
        updatedAt:
          typeof entry.updatedAt === "string" && entry.updatedAt
            ? entry.updatedAt
            : new Date().toISOString(),
        source: entry.source === "library" ? "library" : "upload",
        focusX:
          typeof entry.focusX === "number"
            ? Math.max(0, Math.min(100, Math.round(entry.focusX)))
            : undefined,
        focusY:
          typeof entry.focusY === "number"
            ? Math.max(0, Math.min(100, Math.round(entry.focusY)))
            : undefined,
      };
    }
    return valid;
  } catch {
    return {};
  }
}

async function writeManifestToDisk(manifest: InlinePhotoManifest): Promise<void> {
  await mkdir(INLINE_DIR, { recursive: true });
  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

async function removeUploadedFilesForSlot(slotId: string, keepExt?: string): Promise<void> {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (ext === keepExt) continue;
    try {
      await unlink(join(INLINE_DIR, `${slotId}.${ext}`));
    } catch {
      // file did not exist
    }
  }
}

function folderLabelForRelative(relDir: string): string {
  if (!relDir || relDir === ".") return "Site Photos";
  const cleaned = relDir.replace(/^galleries\//, "");
  return cleaned
    .split("/")
    .map((part) =>
      part
        .split("-")
        .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : ""))
        .join(" "),
    )
    .join(" / ");
}

async function collectLibraryPhotos(dir: string, acc: LibraryPhotoItem[]): Promise<void> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectLibraryPhotos(full, acc);
      continue;
    }
    if (!/\.(jpe?g|png|webp)$/i.test(entry.name)) continue;
    if (/-thumb\.(jpe?g|png|webp)$/i.test(entry.name)) continue;
    if (entry.name === "logo.png") continue;
    const rel = relative(IMAGES_DIR, full).split(sep).join("/");
    const parts = rel.split("/");
    const relDir = parts.length > 1 ? parts.slice(0, -1).join("/") : "";
    acc.push({
      src: `/images/${rel}`,
      name: entry.name,
      folder: folderLabelForRelative(relDir),
    });
  }
}

export const loadInlinePhotoManifest = createServerFn({ method: "GET" }).handler(async () =>
  readManifestFromDisk(),
);

export const listLocalPhotoLibrary = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaffUser(context.userId);
    const items: LibraryPhotoItem[] = [];
    await collectLibraryPhotos(IMAGES_DIR, items);
    items.sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));
    return items;
  });

export const uploadInlinePhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      slotId: z.string().min(1).max(80),
      data: z.string().min(32),
      alt: z.string().max(240).optional(),
      focusX: z.number().min(0).max(100).optional(),
      focusY: z.number().min(0).max(100).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isInlinePhotoSlotId(data.slotId)) {
      throw new Error("Unknown inline photo slot.");
    }
    const buf = decodeDataUrl(data.data);
    if (buf.byteLength === 0 || buf.byteLength > MAX_UPLOAD_BYTES) {
      throw new Error("Keep uploaded photos under 10 MB.");
    }
    const ext = detectImageExtension(buf);
    if (!ext) {
      throw new Error("Upload a valid JPG, PNG, or WebP image.");
    }

    await mkdir(INLINE_DIR, { recursive: true });
    await removeUploadedFilesForSlot(data.slotId, ext);
    const filename = `${data.slotId}.${ext}`;
    await writeFile(join(INLINE_DIR, filename), buf);

    const manifest = await readManifestFromDisk();
    const entry: InlinePhotoEntry = {
      src: `/images/inline/${filename}`,
      alt: data.alt?.trim() || undefined,
      updatedAt: new Date().toISOString(),
      source: "upload",
      focusX:
        typeof data.focusX === "number" ? Math.max(0, Math.min(100, Math.round(data.focusX))) : 50,
      focusY:
        typeof data.focusY === "number" ? Math.max(0, Math.min(100, Math.round(data.focusY))) : 50,
    };
    manifest[data.slotId] = entry;
    await writeManifestToDisk(manifest);
    return { manifest, entry };
  });

export const assignInlinePhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      slotId: z.string().min(1).max(80),
      src: z.string().min(1).max(240),
      alt: z.string().max(240).optional(),
      focusX: z.number().min(0).max(100).optional(),
      focusY: z.number().min(0).max(100).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isInlinePhotoSlotId(data.slotId)) {
      throw new Error("Unknown inline photo slot.");
    }
    const fullPath = diskPathForImageSrc(data.src);
    if (!fullPath || !(await fileExists(fullPath))) {
      throw new Error("That local photo could not be found.");
    }

    const manifest = await readManifestFromDisk();
    const entry: InlinePhotoEntry = {
      src: data.src,
      alt: data.alt?.trim() || undefined,
      updatedAt: new Date().toISOString(),
      source: "library",
      focusX:
        typeof data.focusX === "number" ? Math.max(0, Math.min(100, Math.round(data.focusX))) : 50,
      focusY:
        typeof data.focusY === "number" ? Math.max(0, Math.min(100, Math.round(data.focusY))) : 50,
    };
    manifest[data.slotId] = entry;
    await writeManifestToDisk(manifest);
    return { manifest, entry };
  });

export const clearInlinePhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      slotId: z.string().min(1).max(80),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    if (!isInlinePhotoSlotId(data.slotId)) {
      throw new Error("Unknown inline photo slot.");
    }
    await removeUploadedFilesForSlot(data.slotId);
    const manifest = await readManifestFromDisk();
    delete manifest[data.slotId];
    await writeManifestToDisk(manifest);
    return { manifest };
  });
