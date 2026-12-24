import { matchNearestServiceTown, type ServiceAreaTown } from "@/lib/gallery-seo";

export type ExtractedExif = {
  lat: number | null;
  lng: number | null;
  town: ServiceAreaTown | null;
  distanceMiles: number | null;
  takenAt: string | null;
  orientation: number;
};

function readAscii(view: DataView, offset: number, length: number): string {
  let out = "";
  const end = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < end; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out;
}

function readRational(view: DataView, offset: number, little: boolean): number {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, little);
  const den = view.getUint32(offset + 4, little);
  return den === 0 ? 0 : num / den;
}

function dmsToDecimal(deg: number, min: number, sec: number, ref: string): number | null {
  if (!Number.isFinite(deg) || !Number.isFinite(min) || !Number.isFinite(sec)) return null;
  let val = deg + min / 60 + sec / 3600;
  if (ref === "S" || ref === "W") val = -val;
  if (!Number.isFinite(val) || Math.abs(val) > 180) return null;
  return val;
}

/**
 * Lightweight browser-side EXIF parser for JPEG files.
 * Extracts GPS coordinates (matched to nearest GA service-area town),
 * DateTimeOriginal, and Orientation from the first 128 KB without any external package.
 */
export async function extractExifFromFile(file: File): Promise<ExtractedExif> {
  const empty: ExtractedExif = {
    lat: null,
    lng: null,
    town: null,
    distanceMiles: null,
    takenAt: null,
    orientation: 1,
  };

  try {
    const slice = file.slice(0, 131072);
    const buffer = await slice.arrayBuffer();
    const view = new DataView(buffer);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return empty;
    }

    let offset = 2;
    let tiffStart = -1;
    while (offset + 4 < view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint8(offset + 1);
      offset += 2;
      if (marker === 0xda || marker === 0xd9) break;
      const segLen = view.getUint16(offset, false);
      if (segLen < 2) break;
      if (marker === 0xe1 && readAscii(view, offset + 2, 4) === "Exif") {
        tiffStart = offset + 8;
        break;
      }
      offset += segLen;
    }

    if (tiffStart < 0 || tiffStart + 8 > view.byteLength) return empty;
    const byteOrder = view.getUint16(tiffStart, false);
    const little = byteOrder === 0x4949;
    if (!little && byteOrder !== 0x4d4d) return empty;

    const firstIfdOffset = view.getUint32(tiffStart + 4, little);
    const ifd0 = tiffStart + firstIfdOffset;
    if (ifd0 + 2 > view.byteLength) return empty;

    let orientation = 1;
    let exifIfdOffset = -1;
    let gpsIfdOffset = -1;
    let takenAt: string | null = null;

    const ifd0Entries = view.getUint16(ifd0, little);
    for (let i = 0; i < ifd0Entries; i++) {
      const entry = ifd0 + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const tag = view.getUint16(entry, little);
      if (tag === 0x0112) {
        orientation = view.getUint16(entry + 8, little) || 1;
      } else if (tag === 0x8769) {
        exifIfdOffset = tiffStart + view.getUint32(entry + 8, little);
      } else if (tag === 0x8825) {
        gpsIfdOffset = tiffStart + view.getUint32(entry + 8, little);
      }
    }

    if (exifIfdOffset > 0 && exifIfdOffset + 2 <= view.byteLength) {
      const count = view.getUint16(exifIfdOffset, little);
      for (let i = 0; i < count; i++) {
        const entry = exifIfdOffset + 2 + i * 12;
        if (entry + 12 > view.byteLength) break;
        const tag = view.getUint16(entry, little);
        if (tag === 0x9003 || tag === 0x9004) {
          const valCount = view.getUint32(entry + 4, little);
          const valOff = tiffStart + view.getUint32(entry + 8, little);
          const rawDate = readAscii(view, valOff, valCount).trim();
          const m = rawDate.match(/^(\d{4}):(\d{2}):(\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?/);
          if (m) {
            takenAt = m[4]
              ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}`
              : `${m[1]}-${m[2]}-${m[3]}`;
            break;
          }
        }
      }
    }

    let lat: number | null = null;
    let lng: number | null = null;
    if (gpsIfdOffset > 0 && gpsIfdOffset + 2 <= view.byteLength) {
      let latRef = "N";
      let lngRef = "E";
      let latNums: [number, number, number] | null = null;
      let lngNums: [number, number, number] | null = null;

      const count = view.getUint16(gpsIfdOffset, little);
      for (let i = 0; i < count; i++) {
        const entry = gpsIfdOffset + 2 + i * 12;
        if (entry + 12 > view.byteLength) break;
        const tag = view.getUint16(entry, little);
        if (tag === 0x0001) {
          latRef = readAscii(view, entry + 8, 2).toUpperCase();
        } else if (tag === 0x0003) {
          lngRef = readAscii(view, entry + 8, 2).toUpperCase();
        } else if (tag === 0x0002) {
          const valOff = tiffStart + view.getUint32(entry + 8, little);
          latNums = [
            readRational(view, valOff, little),
            readRational(view, valOff + 8, little),
            readRational(view, valOff + 16, little),
          ];
        } else if (tag === 0x0004) {
          const valOff = tiffStart + view.getUint32(entry + 8, little);
          lngNums = [
            readRational(view, valOff, little),
            readRational(view, valOff + 8, little),
            readRational(view, valOff + 16, little),
          ];
        }
      }

      if (latNums && lngNums) {
        lat = dmsToDecimal(latNums[0], latNums[1], latNums[2], latRef);
        lng = dmsToDecimal(lngNums[0], lngNums[1], lngNums[2], lngRef);
      }
    }

    const matched = lat !== null && lng !== null ? matchNearestServiceTown(lat, lng) : null;
    return {
      lat,
      lng,
      town: matched?.town ?? null,
      distanceMiles: matched ? Math.round(matched.distanceMiles * 10) / 10 : null,
      takenAt,
      orientation,
    };
  } catch {
    return empty;
  }
}

export type EncodedWebpVariant = {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
};

export type BakeWatermarkOptions = {
  text: string;
  size: number;
  opacity: number;
};

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not encode image data."));
    reader.readAsDataURL(blob);
  });
}

async function loadOrientedSource(file: File): Promise<{
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // fall back to HTMLImageElement
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode that image file."));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

function drawCenteredWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  watermark: BakeWatermarkOptions,
): void {
  const text = watermark.text.trim();
  if (!text) return;
  // Scale font proportionally relative to an 800px lightbox reference width so
  // 1600px large WebPs and 800px thumbnails look consistent at display size.
  const baseScale = width / 800;
  let fontPx = Math.max(12, Math.round(watermark.size * baseScale));
  const maxWidth = width * 0.86;
  ctx.save();
  ctx.font = `600 ${fontPx}px "Inter", system-ui, -apple-system, sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    fontPx = Math.max(10, Math.floor((fontPx * maxWidth) / measured));
    ctx.font = `600 ${fontPx}px "Inter", system-ui, -apple-system, sans-serif`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = Math.max(0.05, Math.min(0.8, watermark.opacity / 100));
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = Math.max(4, Math.round(fontPx * 0.25));
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = Math.max(1, Math.round(fontPx * 0.06));
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, width / 2, height / 2);
  ctx.restore();
}

function renderVariant(
  source: ImageBitmap | HTMLImageElement,
  srcW: number,
  srcH: number,
  maxEdge: number,
  quality: number,
  rotateDeg: number,
  watermark?: BakeWatermarkOptions,
  mime: "image/webp" | "image/jpeg" = "image/webp",
): Promise<EncodedWebpVariant> {
  const normalizedRot = ((rotateDeg % 360) + 360) % 360;
  const swapped = normalizedRot === 90 || normalizedRot === 270;
  const baseW = swapped ? srcH : srcW;
  const baseH = swapped ? srcW : srcH;

  const scale = Math.min(1, maxEdge / Math.max(baseW, baseH));
  const outW = Math.max(1, Math.round(baseW * scale));
  const outH = Math.max(1, Math.round(baseH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas image processing is unavailable in this browser.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  if (normalizedRot !== 0) {
    ctx.rotate((normalizedRot * Math.PI) / 180);
  }
  const drawW = swapped ? outH : outW;
  const drawH = swapped ? outW : outH;
  ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (watermark && watermark.text.trim()) {
    drawCenteredWatermark(ctx, outW, outH, watermark);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not encode that image."));
          return;
        }
        void blobToDataUrl(blob)
          .then((dataUrl) =>
            resolve({
              blob,
              dataUrl,
              width: outW,
              height: outH,
              bytes: blob.size,
            }),
          )
          .catch(reject);
      },
      mime,
      quality,
    );
  });
}

/**
 * Resize and encode a photo in the browser into EXIF-scrubbed WebP variants:
 * - large: 1600px long edge (quality 0.85)
 * - thumb: 800px long edge (quality 0.80)
 */
export async function encodeBatchWebpPair(
  file: File,
  rotateDeg = 0,
  watermark?: BakeWatermarkOptions,
): Promise<{ large: EncodedWebpVariant; thumb: EncodedWebpVariant }> {
  const loaded = await loadOrientedSource(file);
  try {
    const [large, thumb] = await Promise.all([
      renderVariant(loaded.source, loaded.width, loaded.height, 1600, 0.85, rotateDeg, watermark),
      renderVariant(loaded.source, loaded.width, loaded.height, 800, 0.8, rotateDeg, watermark),
    ]);
    return { large, thumb };
  } finally {
    loaded.cleanup();
  }
}

/** Compact 768px JPEG data URL (EXIF-free) sent to xAI for descriptions. */
export async function encodeAiPreviewJpeg(file: File, rotateDeg = 0): Promise<string> {
  const loaded = await loadOrientedSource(file);
  try {
    const preview = await renderVariant(
      loaded.source,
      loaded.width,
      loaded.height,
      768,
      0.78,
      rotateDeg,
      undefined,
      "image/jpeg",
    );
    return preview.dataUrl;
  } finally {
    loaded.cleanup();
  }
}

/** Recursively extract image files from dropped DataTransfer items (supports folders!). */
export async function extractDroppedImageFiles(dataTransfer: DataTransfer): Promise<File[]> {
  const out: File[] = [];
  const items = Array.from(dataTransfer.items ?? []);

  async function walkEntry(entry: FileSystemEntry): Promise<void> {
    if (entry.isFile) {
      await new Promise<void>((resolve) => {
        (entry as FileSystemFileEntry).file(
          (file) => {
            if (isSupportedImageFile(file)) out.push(file);
            resolve();
          },
          () => resolve(),
        );
      });
      return;
    }
    if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      await new Promise<void>((resolve) => {
        const readNext = () => {
          reader.readEntries(
            async (entries) => {
              if (!entries.length) {
                resolve();
                return;
              }
              for (const child of entries) {
                await walkEntry(child);
              }
              readNext();
            },
            () => resolve(),
          );
        };
        readNext();
      });
    }
  }

  let usedEntries = false;
  for (const item of items) {
    const entry = item.webkitGetAsEntry?.();
    if (entry) {
      usedEntries = true;
      await walkEntry(entry);
    }
  }

  if (!usedEntries) {
    for (const file of Array.from(dataTransfer.files ?? [])) {
      if (isSupportedImageFile(file)) out.push(file);
    }
  }
  return out;
}

export function isSupportedImageFile(file: File): boolean {
  if (file.type && /^image\/(jpeg|png|webp)$/i.test(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}
