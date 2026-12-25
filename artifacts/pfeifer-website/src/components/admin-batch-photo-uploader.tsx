import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  RotateCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useSiteContact } from "@/components/site-contact-provider";
import { showAdminToast } from "@/lib/admin-toast";
import {
  encodeAiPreviewJpeg,
  encodeBatchWebpPair,
  extractDroppedImageFiles,
  extractExifFromFile,
  isSupportedImageFile,
  type BakeWatermarkOptions,
} from "@/lib/browser-image-prep";
import { CITIES } from "@/data/site";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/gallery";
import {
  buildSeoAlt,
  buildSeoFileName,
  buildSeoStemBase,
  CATEGORY_SEO_PROFILES,
} from "@/lib/gallery-seo";
import {
  describeBatchPhoto,
  uploadBatchWebpPhoto,
  type GalleryFolder,
} from "@/lib/gallery.functions";
import { isLivePfeiferHost, phpDescribePhoto, phpUploadBatchWebpPhoto } from "@/lib/php-bridge";

type QueueStatus = "queued" | "encoding" | "uploading" | "done" | "error";

type QueuedPhoto = {
  id: string;
  file: File;
  previewUrl: string;
  rotateDeg: number;
  city: string;
  citySource: "gps" | "batch" | "manual" | "none";
  gpsDistanceMiles: number | null;
  takenAt: string | null;
  feature: string;
  featureTouched: boolean;
  alt: string;
  altTouched: boolean;
  aiDescribed: boolean;
  status: QueueStatus;
  error?: string;
  savedName?: string;
  savedKb?: number;
};

type Props = {
  category: GalleryCategory;
  onCategoryChange: (next: GalleryCategory) => void;
  liveReady: boolean;
  onFolderUpdated: (folder: GalleryFolder) => void;
};

function hasBlanks(item: QueuedPhoto): boolean {
  return !item.feature.trim() || !item.altTouched;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Only towns with their own service area page, so every photo has somewhere to show. */
const PHOTO_CITIES: readonly string[] = CITIES.map((c) => c.name);

/**
 * Give every photo without a GPS or hand-typed city the fallback city. When
 * rotating, step through the list in queue order, starting at the chosen city.
 */
function assignFallbackCities(
  rows: QueuedPhoto[],
  { city, rotate }: { city: string; rotate: boolean },
  category: GalleryCategory,
): QueuedPhoto[] {
  const start = Math.max(0, PHOTO_CITIES.indexOf(city));
  let turn = 0;
  return rows.map((row) => {
    if (row.citySource === "gps" || row.citySource === "manual") return row;
    const next = rotate
      ? PHOTO_CITIES[(start + turn++) % PHOTO_CITIES.length]!
      : city;
    if (row.status === "done") return row;
    return {
      ...row,
      city: next,
      citySource: next ? "batch" : "none",
      alt: row.altTouched ? row.alt : buildSeoAlt({ category, feature: row.feature, city: next }),
    };
  });
}

export function AdminBatchPhotoUploader({
  category,
  onCategoryChange,
  liveReady,
  onFolderUpdated,
}: Props) {
  const [defaultCity, setDefaultCity] = useState("");
  const [rotateCities, setRotateCities] = useState(false);
  // Latest fallback choice, for photos whose GPS read finishes after a change.
  const fallbackRef = useRef({ city: "", rotate: false });
  const [defaultFeature, setDefaultFeature] = useState("");
  const [bakeWatermark, setBakeWatermark] = useState(true);
  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiProgress, setAiProgress] = useState("");
  const [aiActiveId, setAiActiveId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState("");
  const [bannerNote, setBannerNote] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const siteContact = useSiteContact();
  const activeWatermarkText = siteContact.watermarkText.trim();
  const profile = CATEGORY_SEO_PROFILES[category];
  const liveHost = isLivePfeiferHost();

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  // Photos without GPS follow the fallback city controls.
  function applyFallback(city: string, rotate: boolean) {
    setDefaultCity(city);
    setRotateCities(rotate);
    fallbackRef.current = { city, rotate };
    setQueue((prev) => assignFallbackCities(prev, { city, rotate }, category));
  }

  function applyDefaultFeatureToBatch(nextFeature: string) {
    setDefaultFeature(nextFeature);
    setQueue((prev) =>
      prev.map((item) => {
        if (item.status === "done" || item.featureTouched) return item;
        return {
          ...item,
          feature: nextFeature,
          alt: item.altTouched
            ? item.alt
            : buildSeoAlt({ category, feature: nextFeature, city: item.city }),
        };
      }),
    );
  }

  function toggleChip(chip: string) {
    const parts = defaultFeature
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === chip.toLowerCase());
    const next = exists
      ? parts.filter((p) => p.toLowerCase() !== chip.toLowerCase()).join(", ")
      : [...parts, chip].join(", ");
    applyDefaultFeatureToBatch(next);
  }

  async function enqueueFiles(rawFiles: File[]) {
    setBannerError("");
    setBannerNote("");
    const valid = rawFiles.filter(isSupportedImageFile);
    const skipped = rawFiles.length - valid.length;
    if (skipped > 0) {
      setBannerNote(
        `Skipped ${skipped} unsupported file${skipped === 1 ? "" : "s"} (use JPEG, PNG, or WebP).`,
      );
    }
    if (valid.length === 0) return;

    const created: QueuedPhoto[] = valid.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      return {
        id: makeId(),
        file,
        previewUrl,
        rotateDeg: 0,
        city: "",
        citySource: "none",
        gpsDistanceMiles: null,
        takenAt: null,
        feature: defaultFeature,
        featureTouched: false,
        alt: buildSeoAlt({ category, feature: defaultFeature, city: "" }),
        altTouched: false,
        aiDescribed: false,
        status: "queued",
      };
    });

    setQueue((prev) =>
      assignFallbackCities([...prev, ...created], fallbackRef.current, category),
    );

    // Extract EXIF GPS + Date Taken asynchronously for every newly queued file
    await Promise.all(
      created.map(async (item) => {
        const exif = await extractExifFromFile(item.file);
        if (!exif.town && !exif.takenAt) return;
        setQueue((prev) =>
          prev.map((row) => {
            if (row.id !== item.id || row.status === "done") return row;
            const nextCity = exif.town ? exif.town.name : row.city;
            const nextCitySource = exif.town ? "gps" : row.citySource;
            return {
              ...row,
              city: nextCity,
              citySource: nextCitySource,
              gpsDistanceMiles: exif.distanceMiles,
              takenAt: exif.takenAt,
              alt: row.altTouched
                ? row.alt
                : buildSeoAlt({ category, feature: row.feature, city: nextCity }),
            };
          }),
        );
      }),
    );
    // Re-deal the rotation now that GPS photos have dropped out of it.
    setQueue((prev) => assignFallbackCities(prev, fallbackRef.current, category));
  }

  function removeItem(id: string) {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
  }

  function rotateItem(id: string) {
    setQueue((prev) =>
      prev.map((i) => (i.id === id ? { ...i, rotateDeg: (i.rotateDeg + 90) % 360 } : i)),
    );
  }

  function updateItem(id: string, patch: Partial<QueuedPhoto>) {
    setQueue((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function clearCompleted() {
    setQueue((prev) => {
      for (const item of prev) {
        if (item.status === "done") {
          URL.revokeObjectURL(item.previewUrl);
          previewUrlsRef.current.delete(item.previewUrl);
        }
      }
      return prev.filter((i) => i.status !== "done");
    });
  }

  function clearAll() {
    for (const item of queue) {
      URL.revokeObjectURL(item.previewUrl);
      previewUrlsRef.current.delete(item.previewUrl);
    }
    setQueue([]);
    setBannerError("");
    setBannerNote("");
  }

  // Detect if some photos have GPS town and others in the queue have no city yet
  const gpsSuggestion = useMemo(() => {
    const gpsCities = new Map<string, number>();
    let missingCount = 0;
    for (const item of queue) {
      if (item.status === "done") continue;
      if (item.citySource === "gps" && item.city) {
        gpsCities.set(item.city, (gpsCities.get(item.city) ?? 0) + 1);
      } else if (!item.city) {
        missingCount += 1;
      }
    }
    if (missingCount === 0 || gpsCities.size === 0) return null;
    // Only offer cities the fallback dropdown can hold.
    for (const city of gpsCities.keys()) {
      if (!PHOTO_CITIES.includes(city)) gpsCities.delete(city);
    }
    let topCity = "";
    let topCount = 0;
    for (const [city, count] of gpsCities.entries()) {
      if (count > topCount) {
        topCity = city;
        topCount = count;
      }
    }
    return topCity ? { city: topCity, missingCount } : null;
  }, [queue]);

  function applyGpsCityToRemaining(cityName: string) {
    applyFallback(cityName, rotateCities);
  }

  async function runAiDescribe() {
    const targets = queue.filter(
      (i) => (i.status === "queued" || i.status === "error") && hasBlanks(i),
    );
    if (targets.length === 0) {
      setBannerNote("Nothing to fill. Every waiting photo already has a tag and description.");
      return;
    }

    setAiBusy(true);
    setBannerError("");
    setBannerNote("");
    let completed = 0;

    try {
      // One photo at a time so each card visibly fills in.
      for (const item of targets) {
        setAiProgress(`Describing ${completed + 1} of ${targets.length}…`);
        setAiActiveId(item.id);
        const payload = {
          category,
          city: item.city,
          feature: item.feature,
          dataUrl: await encodeAiPreviewJpeg(item.file, item.rotateDeg),
        };
        const found = liveHost
          ? await phpDescribePhoto({ ...payload, style: profile.styleLabel })
          : await describeBatchPhoto({ data: payload });
        // Only fill blanks, judged against what is on the card now.
        setQueue((prev) =>
          prev.map((row) => {
            if (row.id !== item.id) return row;
            const fillFeature = !row.feature.trim() && Boolean(found.feature);
            const fillAlt = !row.altTouched && Boolean(found.alt);
            return {
              ...row,
              feature: fillFeature ? found.feature : row.feature,
              featureTouched: row.featureTouched || fillFeature,
              alt: fillAlt ? found.alt : row.alt,
              altTouched: row.altTouched || fillAlt,
              aiDescribed: row.aiDescribed || fillFeature || fillAlt,
            };
          }),
        );
        completed += 1;
      }
      const msg = `xAI described ${completed} photo${completed === 1 ? "" : "s"}. Review before uploading.`;
      setBannerNote(msg);
      showAdminToast(msg);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Describe with xAI failed.";
      setBannerError(`Stopped after ${completed} of ${targets.length}. ${reason}`);
    } finally {
      setAiBusy(false);
      setAiProgress("");
      setAiActiveId(null);
    }
  }

  async function uploadTargets(targets: QueuedPhoto[]) {
    if (targets.length === 0) return;
    setUploading(true);
    setBannerError("");
    setBannerNote("");

    // Upload in reverse order when prepending so the first item in the queue lands at #1 (newest first)
    const ordered = [...targets].reverse();
    let okCount = 0;
    let failCount = 0;
    const CONCURRENCY = 2;
    let cursor = 0;

    const watermarkToBake: BakeWatermarkOptions | undefined =
      bakeWatermark && activeWatermarkText
        ? {
            text: activeWatermarkText,
            size: siteContact.watermarkSize,
            opacity: siteContact.watermarkOpacity,
          }
        : undefined;

    async function worker() {
      while (cursor < ordered.length) {
        const current = ordered[cursor++];
        if (!current) break;
        updateItem(current.id, { status: "encoding", error: undefined });
        try {
          const { large, thumb } = await encodeBatchWebpPair(
            current.file,
            current.rotateDeg,
            watermarkToBake,
          );
          updateItem(current.id, { status: "uploading" });
          const effectiveAlt =
            current.alt.trim() ||
            buildSeoAlt({ category, feature: current.feature, city: current.city });
          const stemBase = buildSeoStemBase({
            category,
            feature: current.feature,
            city: current.city,
          });

          if (liveHost) {
            const res = await phpUploadBatchWebpPhoto({
              category,
              stemBase,
              city: current.city,
              style: profile.styleLabel,
              feature: current.feature,
              alt: effectiveAlt,
              largeBlob: large.blob,
              thumbBlob: thumb.blob,
              width: large.width,
              height: large.height,
              takenAt: current.takenAt ?? undefined,
              prepend: true,
              watermarked: Boolean(watermarkToBake),
            });
            onFolderUpdated(res.folder);
            updateItem(current.id, {
              status: "done",
              savedName: res.name,
              savedKb: Math.round(large.bytes / 1024),
            });
          } else {
            const res = await uploadBatchWebpPhoto({
              data: {
                category,
                city: current.city,
                feature: current.feature,
                alt: effectiveAlt,
                largeDataUrl: large.dataUrl,
                thumbDataUrl: thumb.dataUrl,
                width: large.width,
                height: large.height,
                takenAt: current.takenAt ?? undefined,
                prepend: true,
                watermarked: Boolean(watermarkToBake),
              },
            });
            onFolderUpdated(res.folder);
            updateItem(current.id, {
              status: "done",
              savedName: res.name,
              savedKb: res.largeKb,
            });
          }
          okCount += 1;
        } catch (err) {
          failCount += 1;
          updateItem(current.id, {
            status: "error",
            error: err instanceof Error ? err.message : "Upload failed.",
          });
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, ordered.length) }, () => worker()));

    setUploading(false);
    if (failCount === 0 && okCount > 0) {
      const msg = `Uploaded ${okCount} WebP photo${okCount === 1 ? "" : "s"} to the top of ${category}.`;
      setBannerNote(msg);
      showAdminToast(msg);
    } else if (okCount > 0 && failCount > 0) {
      setBannerError(`Uploaded ${okCount} photo${okCount === 1 ? "" : "s"}, ${failCount} failed. Click Retry failed.`);
    } else if (failCount > 0) {
      setBannerError(`${failCount} photo${failCount === 1 ? "" : "s"} failed to upload.`);
    }
  }

  const pendingItems = queue.filter((i) => i.status === "queued" || i.status === "error");
  const failedItems = queue.filter((i) => i.status === "error");
  const doneItems = queue.filter((i) => i.status === "done");
  const activeCount = queue.filter((i) => i.status === "encoding" || i.status === "uploading").length;
  const totalInRun = queue.length;
  const progressPct = totalInRun > 0 ? Math.round((doneItems.length / totalInRun) * 100) : 0;

  return (
    <section className="mt-6 border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
            Batch WebP uploader
          </p>
          <h2 className="mt-1 font-display text-2xl text-ink">
            Drop job photos &amp; optimize for local SEO
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
            Drag and drop as many photos (or a whole folder) as you like. EXIF GPS automatically
            detects Georgia towns, exact homeowner coordinates are scrubbed before upload, and
            photos are encoded to 1600px + 800px WebP and added newest-first.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 border border-line bg-cream px-2.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-ink">
          Style: <span className="text-pfeifer">{profile.styleLabel}</span>
        </span>
      </div>

      {/* Batch defaults bar */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink">
          Gallery category
          <select
            value={category}
            disabled={uploading || aiBusy}
            onChange={(e) => {
              const nextCat = e.target.value as GalleryCategory;
              onCategoryChange(nextCat);
              setQueue((prev) =>
                prev.map((row) =>
                  row.status === "done" || row.altTouched
                    ? row
                    : { ...row, alt: buildSeoAlt({ category: nextCat, feature: row.feature, city: row.city }) },
                ),
              );
            }}
            className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-sm font-normal text-ink"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <div className="text-xs font-semibold uppercase tracking-wide text-ink">
          <label className="block">
            City: auto from photo GPS
            <select
              value={defaultCity}
              disabled={uploading || aiBusy}
              onChange={(e) => applyFallback(e.target.value, rotateCities)}
              className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-sm font-normal text-ink"
            >
              <option value="">{rotateCities ? `No GPS: start at ${PHOTO_CITIES[0]}` : "No GPS: leave blank"}</option>
              {PHOTO_CITIES.map((city) => (
                <option key={city} value={city}>
                  No GPS: {rotateCities ? "start at" : "use"} {city}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 font-normal normal-case tracking-normal">
            <input
              type="checkbox"
              checked={rotateCities}
              disabled={uploading || aiBusy}
              onChange={(e) => applyFallback(defaultCity, e.target.checked)}
              className="size-4 accent-pfeifer"
            />
            Rotate cities for photos without GPS
          </label>
        </div>

        <label className="text-xs font-semibold uppercase tracking-wide text-ink">
          Style / material detail (optional)
          <input
            value={defaultFeature}
            disabled={uploading}
            onChange={(e) => applyDefaultFeatureToBatch(e.target.value)}
            placeholder="e.g. Composite, White Oak Island"
            className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-sm font-normal text-ink"
          />
        </label>
      </div>

      {/* Category-specific quick chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted">
          Quick tags:
        </span>
        {profile.quickChips.map((chip) => {
          const active = defaultFeature
            .split(",")
            .some((p) => p.trim().toLowerCase() === chip.toLowerCase());
          return (
            <button
              key={chip}
              type="button"
              disabled={uploading}
              onClick={() => toggleChip(chip)}
              className={`min-h-8 border px-2.5 font-sans text-xs transition-colors ${
                active
                  ? "border-pfeifer bg-pfeifer text-paper"
                  : "border-line bg-cream/60 text-ink hover:border-pfeifer"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Watermark bake-in toggle */}
      {activeWatermarkText ? (
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 border border-line bg-cream/40 px-3.5 py-2.5 text-xs text-ink">
          <input
            type="checkbox"
            checked={bakeWatermark}
            disabled={uploading}
            onChange={(e) => setBakeWatermark(e.target.checked)}
            className="mt-0.5 size-4 accent-pfeifer"
          />
          <span>
            <strong>Bake watermark (“{activeWatermarkText}”) into uploaded WebP files</strong>
            <span className="block text-muted">
              Permanently stamps the centered watermark at {siteContact.watermarkSize}px /{" "}
              {siteContact.watermarkOpacity}% opacity during browser optimization and skips the
              CSS overlay on those photos so they never double-watermark.
            </span>
          </span>
        </label>
      ) : null}

      {/* Drag & drop zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setDragActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragActive(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (uploading) return;
          void extractDroppedImageFiles(e.dataTransfer).then((dropped) => enqueueFiles(dropped));
        }}
        className={`mt-5 flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-6 py-8 text-center transition-colors ${
          dragActive
            ? "border-pfeifer bg-pfeifer/5"
            : "border-line bg-cream/40 hover:border-pfeifer/70 hover:bg-cream/70"
        } ${uploading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            e.target.value = "";
            void enqueueFiles(picked);
          }}
        />
        <Upload className="size-7 text-pfeifer" />
        <p className="mt-2 font-sans text-sm font-semibold text-ink">
          Drag &amp; drop job photos or a folder here, or click to browse
        </p>
        <p className="mt-1 text-xs text-muted">
          JPEG, PNG, or WebP · No 12-photo limit · Auto-resized to WebP (1600px + 800px thumb)
        </p>
      </div>

      {/* GPS batch suggestion banner */}
      {gpsSuggestion ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border border-pfeifer/30 bg-pfeifer/5 px-3.5 py-2.5 text-xs text-ink">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5 text-pfeifer" />
            GPS detected <strong>{gpsSuggestion.city}, GA</strong> on some photos, while{" "}
            {gpsSuggestion.missingCount} photo{gpsSuggestion.missingCount === 1 ? "" : "s"} had no
            GPS tag.
          </span>
          <button
            type="button"
            disabled={uploading}
            onClick={() => applyGpsCityToRemaining(gpsSuggestion.city)}
            className="border border-pfeifer bg-paper px-2.5 py-1 font-semibold text-pfeifer hover:bg-pfeifer hover:text-paper"
          >
            Apply {gpsSuggestion.city} to remaining ({gpsSuggestion.missingCount})
          </button>
        </div>
      ) : null}

      {/* Queue controls + progress */}
      {queue.length > 0 ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-ink">
                {queue.length} photo{queue.length === 1 ? "" : "s"} in queue
              </span>
              {doneItems.length > 0 ? (
                <span className="text-pfeifer">· {doneItems.length} uploaded</span>
              ) : null}
              {failedItems.length > 0 ? (
                <span className="text-danger">· {failedItems.length} failed</span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pendingItems.length > 0 ? (
                <button
                  type="button"
                  disabled={aiBusy || uploading}
                  onClick={() => void runAiDescribe()}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-pfeifer bg-paper px-3 font-sans text-xs font-bold uppercase tracking-wide text-pfeifer transition-colors hover:bg-pfeifer hover:text-paper disabled:opacity-50"
                >
                  {aiBusy ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="size-3.5" />
                  )}
                  <span>{aiBusy ? aiProgress || "Describing…" : "Describe with xAI"}</span>
                </button>
              ) : null}

              {failedItems.length > 0 && !uploading ? (
                <button
                  type="button"
                  onClick={() => void uploadTargets(failedItems)}
                  className="min-h-10 border border-danger px-3 font-sans text-xs font-bold uppercase tracking-wide text-danger hover:bg-danger hover:text-paper"
                >
                  Retry failed ({failedItems.length})
                </button>
              ) : null}

              {doneItems.length > 0 && !uploading ? (
                <button
                  type="button"
                  onClick={clearCompleted}
                  className="min-h-10 border border-line px-3 font-sans text-xs font-semibold text-ink hover:bg-cream"
                >
                  Clear completed
                </button>
              ) : null}

              {!uploading ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-10 items-center gap-1 border border-line px-2.5 font-sans text-xs text-muted hover:border-danger hover:text-danger"
                >
                  <X className="size-3.5" />
                  Clear all
                </button>
              ) : null}

              <button
                type="button"
                disabled={uploading || aiBusy || pendingItems.length === 0 || !liveReady}
                onClick={() => void uploadTargets(pendingItems)}
                className="inline-flex min-h-10 items-center gap-2 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-50"
              >
                {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                <span>
                  {uploading
                    ? `Uploading (${doneItems.length}/${totalInRun})…`
                    : `Upload ${pendingItems.length} WebP photo${pendingItems.length === 1 ? "" : "s"}`}
                </span>
              </button>
            </div>
          </div>

          {uploading || activeCount > 0 ? (
            <div>
              <div className="h-2 w-full overflow-hidden bg-cream">
                <div
                  className="h-full bg-pfeifer transition-all duration-200"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>
          ) : null}

          {/* Staging cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {queue.map((item, idx) => {
              const previewFilename =
                item.savedName ||
                buildSeoFileName({
                  category,
                  feature: item.feature,
                  city: item.city,
                  seq: idx + 1,
                  ext: "webp",
                });
              const isLocked = item.status === "encoding" || item.status === "uploading" || item.status === "done";

              return (
                <div
                  key={item.id}
                  className={`flex flex-col border bg-paper ${
                    item.status === "done"
                      ? "border-pfeifer/40 bg-pfeifer/[0.03]"
                      : item.status === "error"
                        ? "border-danger"
                        : "border-line"
                  }`}
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-cream">
                    <img
                      src={item.previewUrl}
                      alt={item.alt}
                      className="size-full object-cover transition-transform duration-200"
                      style={item.rotateDeg ? { transform: `rotate(${item.rotateDeg}deg)` } : undefined}
                    />
                    <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                      {item.citySource === "gps" && item.city ? (
                        <span
                          title={
                            item.gpsDistanceMiles !== null
                              ? `Matched from photo GPS (${item.gpsDistanceMiles} mi from town center). Exact GPS will be stripped on upload.`
                              : "Detected from EXIF GPS"
                          }
                          className="inline-flex items-center gap-1 bg-ink/80 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-paper"
                        >
                          <MapPin className="size-3 text-emerald-300" />
                          GPS: {item.city}
                        </span>
                      ) : null}
                      {item.aiDescribed ? (
                        <span className="inline-flex items-center gap-1 bg-pfeifer/90 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-paper">
                          <Sparkles className="size-2.5" />
                          AI
                        </span>
                      ) : null}
                    </div>
                    <div className="absolute right-2 top-2 flex gap-1">
                      {!isLocked ? (
                        <>
                          <button
                            type="button"
                            onClick={() => rotateItem(item.id)}
                            title="Rotate 90° clockwise"
                            className="flex size-7 items-center justify-center bg-ink/75 text-paper hover:bg-ink"
                          >
                            <RotateCw className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            title="Remove from queue"
                            className="flex size-7 items-center justify-center bg-ink/75 text-paper hover:bg-danger"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </>
                      ) : null}
                    </div>
                    {aiActiveId === item.id ? (
                      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-pfeifer/90 px-2 py-1 text-[11px] font-semibold text-paper">
                        <Loader2 className="size-3 animate-spin" />
                        <span>xAI is describing…</span>
                      </div>
                    ) : item.status !== "queued" ? (
                      <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-ink/80 px-2 py-1 text-[11px] font-semibold text-paper">
                        {item.status === "encoding" ? (
                          <>
                            <Loader2 className="size-3 animate-spin" />
                            <span>Optimizing WebP…</span>
                          </>
                        ) : item.status === "uploading" ? (
                          <>
                            <Loader2 className="size-3 animate-spin" />
                            <span>Uploading…</span>
                          </>
                        ) : item.status === "done" ? (
                          <>
                            <CheckCircle2 className="size-3 text-emerald-300" />
                            <span>Saved{item.savedKb ? ` (${item.savedKb} KB)` : ""}</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="size-3 text-red-300" />
                            <span className="truncate">{item.error || "Failed"}</span>
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-2.5 text-xs">
                    <p
                      className="truncate font-mono text-[11px] text-pfeifer"
                      title={previewFilename}
                    >
                      {previewFilename}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        value={item.city}
                        disabled={isLocked}
                        onChange={(e) => {
                          const nextCity = e.target.value;
                          updateItem(item.id, {
                            city: nextCity,
                            citySource: nextCity ? "manual" : "none",
                            alt: item.altTouched
                              ? item.alt
                              : buildSeoAlt({ category, feature: item.feature, city: nextCity }),
                          });
                        }}
                        placeholder="City"
                        aria-label="Photo city"
                        className="min-h-8 border border-line bg-cream/40 px-2 text-xs text-ink disabled:opacity-60"
                      />
                      <input
                        value={item.feature}
                        disabled={isLocked}
                        onChange={(e) => {
                          const nextFeature = e.target.value;
                          updateItem(item.id, {
                            feature: nextFeature,
                            featureTouched: true,
                            alt: item.altTouched
                              ? item.alt
                              : buildSeoAlt({ category, feature: nextFeature, city: item.city }),
                          });
                        }}
                        placeholder="Feature / material"
                        aria-label="Photo feature or material"
                        className="min-h-8 border border-line bg-cream/40 px-2 text-xs text-ink disabled:opacity-60"
                      />
                    </div>
                    <input
                      value={item.alt}
                      disabled={isLocked}
                      onChange={(e) =>
                        updateItem(item.id, { alt: e.target.value, altTouched: true })
                      }
                      placeholder="SEO alt text"
                      aria-label="SEO alt text"
                      className="min-h-8 border border-line bg-cream/40 px-2 text-[11px] text-muted focus:text-ink disabled:opacity-60"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {bannerNote ? <p className="mt-3 text-sm text-pfeifer">{bannerNote}</p> : null}
      {bannerError ? <p className="mt-3 text-sm text-danger">{bannerError}</p> : null}
    </section>
  );
}
