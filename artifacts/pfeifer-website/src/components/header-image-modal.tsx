import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, Check, CheckCircle2, Image as ImageIcon, RotateCcw, Upload, X } from "lucide-react";
import { FocalPointPicker } from "@/components/focal-point-picker";
import { GalleryPhotoPicker } from "@/components/gallery-photo-picker";
import type { ActiveStaff } from "@/components/staff-admin-bar";
import { showAdminToast } from "@/lib/admin-toast";
import type { GalleryCategory } from "@/lib/gallery";
import {
  loadGalleryAlbum,
  saveGalleryAlbum,
  saveGalleryHero,
  uploadGalleryPhotos,
  type GalleryAlbum,
} from "@/lib/gallery.functions";
import { notifyGalleryUpdated } from "@/lib/gallery-routes";
import {
  fetchPageHeroes,
  normalizeHeroPath,
  notifyPageHeroUpdated,
} from "@/lib/page-heroes";
import {
  resetPageHero,
  updatePageHeroOverlay,
  uploadPageHero,
  type PageHeroOverride,
} from "@/lib/page-heroes.functions";
import {
  phpLoadPublicGalleryAlbum,
  phpResetPageHero,
  phpSaveGallerySettings,
  phpUpdatePageHeroOverlay,
  phpUploadGalleryPhotos,
  phpUploadPageHero,
} from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

export function HeaderImageModal({
  staff,
  pathname,
  gallery,
  onClose,
}: {
  staff: ActiveStaff;
  pathname: string;
  gallery: { category: GalleryCategory; label: string } | null;
  onClose: () => void;
}) {
  const normalizedPath = normalizeHeroPath(pathname);
  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [customHero, setCustomHero] = useState<PageHeroOverride | null>(null);
  const [overlay, setOverlay] = useState(55);
  const [focusX, setFocusX] = useState(50);
  const [focusY, setFocusY] = useState(50);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setStatus("");

    if (gallery) {
      const req =
        staff.mode === "php"
          ? phpLoadPublicGalleryAlbum(gallery.category)
          : loadGalleryAlbum({ data: { category: gallery.category } });
      void req
        .then((data) => {
          if (!active) return;
          setAlbum(data);
          if (data && typeof data.overlay === "number") setOverlay(data.overlay);
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    } else {
      void fetchPageHeroes(true).then((map) => {
        if (!active) return;
        const hit = map[normalizedPath] ?? null;
        setCustomHero(hit);
        setOverlay(typeof hit?.overlay === "number" ? hit.overlay : 55);
        setFocusX(typeof hit?.focusX === "number" ? hit.focusX : 50);
        setFocusY(typeof hit?.focusY === "number" ? hit.focusY : 50);
        setLoading(false);
      });
    }

    return () => {
      active = false;
    };
  }, [gallery, normalizedPath, staff.mode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function selectGalleryPhoto(name: string) {
    if (!gallery || !album || busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const order = album.photos.map((p) => p.name);
      if (!order.includes(name)) order.unshift(name);
      if (staff.mode === "php") {
        await phpSaveGallerySettings({ category: gallery.category, featured: name, order });
        const refreshed = await phpLoadPublicGalleryAlbum(gallery.category);
        if (refreshed) setAlbum(refreshed);
      } else {
        const refreshed = await saveGalleryAlbum({
          data: { category: gallery.category, featured: name, order },
        });
        setAlbum(refreshed);
      }
      notifyGalleryUpdated(gallery.category);
      const msg = "Header image updated. The matching homepage service card updated too.";
      setStatus(msg);
      showAdminToast(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update header image.");
    } finally {
      setBusy(false);
    }
  }

  /** Sets the header of a page that has no gallery of its own. */
  async function savePageHero(file: File) {
    const settings = { path: normalizedPath, overlay, focusX: 50, focusY: 50 };
    const res =
      staff.mode === "php"
        ? await phpUploadPageHero({ ...settings, file })
        : await uploadPageHero({ data: { ...settings, data: await readAsDataUrl(file) } });
    setCustomHero(res.hero);
    setFocusX(typeof res.hero.focusX === "number" ? res.hero.focusX : 50);
    setFocusY(typeof res.hero.focusY === "number" ? res.hero.focusY : 50);
    notifyPageHeroUpdated(res.heroes);
  }

  // The header gets its own copy, so deleting the gallery photo later does not break it.
  async function usePhotoAsPageHero(photo: GalleryAlbum["photos"][number]) {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const url = photo.fullSrc || photo.src;
      const response = await fetch(withBase(url));
      if (!response.ok) throw new Error("Could not read that photo.");
      const blob = await response.blob();
      await savePageHero(new File([blob], photo.name, { type: blob.type }));
      const msg = "Header image updated. Click or drag on the preview below to adjust the focal point.";
      setStatus(msg);
      showAdminToast("Header image saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not set that header image.");
    } finally {
      setBusy(false);
    }
  }

  async function onUploadNew(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    setBusy(true);
    setError("");
    setStatus("");

    try {
      if (gallery) {
        let uploadedName = "";
        if (staff.mode === "php") {
          const res = await phpUploadGalleryPhotos({
            category: gallery.category,
            city: "",
            what: `${gallery.label.toLowerCase()} header`,
            files: [file],
          });
          const ok = res.results.find((r) => !r.error && r.name);
          if (!ok?.name) throw new Error(res.results[0]?.error || "Upload failed.");
          uploadedName = ok.name;
          const folder = res.folders.find((f) => f.category === gallery.category);
          const order = folder ? folder.order : [uploadedName];
          await phpSaveGallerySettings({ category: gallery.category, featured: uploadedName, order });
          const refreshed = await phpLoadPublicGalleryAlbum(gallery.category);
          if (refreshed) setAlbum(refreshed);
        } else {
          const res = await uploadGalleryPhotos({
            data: {
              category: gallery.category,
              city: "",
              what: `${gallery.label.toLowerCase()} header`,
              files: [{ name: file.name, data: await readAsDataUrl(file) }],
            },
          });
          const ok = res.results.find((r) => !r.error && (r.stem || r.largeUrl));
          if (!ok) throw new Error(res.results[0]?.error || "Upload failed.");
          uploadedName = ok.stem ? `${ok.stem}.jpg` : ok.largeUrl.split("/").pop() || "";
          if (!uploadedName) throw new Error("Upload succeeded, but file name was missing.");
          const folder = res.folders.find((f) => f.category === gallery.category);
          const order = folder ? folder.order : [uploadedName];
          const refreshed = await saveGalleryAlbum({
            data: { category: gallery.category, featured: uploadedName, order },
          });
          setAlbum(refreshed);
        }
        notifyGalleryUpdated(gallery.category);
        const msg = "Uploaded and set as this page's header image.";
        setStatus(msg);
        showAdminToast(msg);
      } else {
        await savePageHero(file);
        const msg = "Header image updated. Click or drag on the preview below to adjust the focal point.";
        setStatus(msg);
        showAdminToast("Header image saved.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload header image.");
    } finally {
      setBusy(false);
    }
  }

  async function saveOverlay() {
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      if (gallery) {
        if (staff.mode === "php") {
          await phpSaveGallerySettings({ category: gallery.category, overlay });
        } else {
          await saveGalleryHero({ data: { category: gallery.category, overlay } });
        }
        notifyGalleryUpdated(gallery.category);
        const msg = `Dark overlay saved at ${overlay}%.`;
        setStatus(msg);
        showAdminToast(msg);
      } else if (customHero) {
        if (staff.mode === "php") {
          const res = await phpUpdatePageHeroOverlay(normalizedPath, overlay, { focusX, focusY });
          setCustomHero(res.hero);
          notifyPageHeroUpdated(res.heroes);
        } else {
          const res = await updatePageHeroOverlay({
            data: { path: normalizedPath, overlay, focusX, focusY },
          });
          setCustomHero(res.hero);
          notifyPageHeroUpdated(res.heroes);
        }
        const msg = `Saved framing (${focusX}% × ${focusY}%) and dark overlay (${overlay}%).`;
        setStatus(msg);
        showAdminToast(msg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save overlay setting.");
    } finally {
      setBusy(false);
    }
  }

  async function onResetCustomHero() {
    if (gallery || busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      if (staff.mode === "php") {
        const res = await phpResetPageHero(normalizedPath);
        setCustomHero(res.hero);
        notifyPageHeroUpdated(res.heroes);
      } else {
        const res = await resetPageHero({ data: { path: normalizedPath } });
        setCustomHero(res.hero);
        notifyPageHeroUpdated(res.heroes);
      }
      setOverlay(55);
      setFocusX(50);
      setFocusY(50);
      const msg = "Restored the default header image for this page.";
      setStatus(msg);
      showAdminToast(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not restore default header image.");
    } finally {
      setBusy(false);
    }
  }

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Change header image"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs [@media(max-height:900px)]:items-start"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="flex max-h-[85svh] w-full max-w-2xl flex-col border border-line bg-paper text-ink shadow-xl">
        <div className="flex items-center justify-between border-b border-line bg-cream px-5 py-3.5">
          <div>
            <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-pfeifer">
              {gallery ? `${gallery.label} page` : normalizedPath}
            </p>
            <h2 className="font-display text-xl text-ink">Change header image</h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close header image dialog"
            className="inline-flex size-9 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-cream/60 p-4">
            <div className="min-w-0">
              <p className="font-sans text-sm font-semibold text-ink">Upload a new header photo</p>
              <p className="mt-0.5 text-xs text-muted">
                {gallery
                  ? "Adds the photo to this gallery and immediately sets it as the page header and homepage card."
                  : "Replaces the hero banner photo on this page immediately."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void onUploadNew(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-10 items-center gap-1.5 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
              >
                <Upload className="size-3.5" />
                <span>{busy ? "Saving..." : "Upload new photo"}</span>
              </button>
              {!gallery && customHero ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onResetCustomHero()}
                  className="inline-flex min-h-10 items-center gap-1.5 border border-line bg-paper px-3 font-sans text-xs font-semibold text-ink hover:bg-cream disabled:opacity-40"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reset default</span>
                </button>
              ) : null}
            </div>
          </div>

          {gallery || customHero ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper px-4 py-3">
              <label className="flex flex-1 items-center gap-3 text-xs font-semibold text-ink">
                <span className="shrink-0">Dark overlay: {overlay}%</span>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={5}
                  value={overlay}
                  disabled={busy}
                  onChange={(e) => setOverlay(Number(e.target.value))}
                  className="w-full accent-pfeifer"
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => void saveOverlay()}
                className="min-h-9 border border-line px-3 font-sans text-xs font-semibold uppercase tracking-wide text-ink hover:border-pfeifer hover:text-pfeifer disabled:opacity-40"
              >
                {gallery ? "Save overlay" : "Save framing & overlay"}
              </button>
            </div>
          ) : null}

          {!gallery && customHero ? (
            <FocalPointPicker
              src={withBase(customHero.url)}
              alt="Current custom page header"
              focusX={focusX}
              focusY={focusY}
              onChange={({ focusX: nextX, focusY: nextY }) => {
                setFocusX(nextX);
                setFocusY(nextY);
              }}
              aspect="banner"
              overlay={overlay}
              showViewportToggle
              disabled={busy}
            />
          ) : null}

          {gallery ? (
            <div>
              <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-muted">
                Or pick from this page&apos;s gallery
              </p>
              {loading ? (
                <p className="mt-3 text-sm text-muted">Loading gallery photos...</p>
              ) : album && album.photos.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {album.photos.map((photo) => {
                    const active = album.featured === photo.name;
                    return (
                      <button
                        key={photo.name}
                        type="button"
                        disabled={busy}
                        onClick={() => void selectGalleryPhoto(photo.name)}
                        className={`group relative overflow-hidden border-2 text-left transition-colors disabled:opacity-50 ${
                          active ? "border-pfeifer" : "border-transparent hover:border-pfeifer/60"
                        }`}
                      >
                        <img
                          src={withBase(photo.src)}
                          alt={photo.alt}
                          loading="lazy"
                          className="aspect-4/3 w-full object-cover"
                        />
                        {active ? (
                          <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 bg-pfeifer px-1.5 py-0.5 font-sans text-[0.65rem] font-bold uppercase text-paper shadow">
                            <Check className="size-3" />
                            Active
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 border border-line bg-cream/50 px-3 py-3 text-xs text-muted">
                  <ImageIcon className="size-4 shrink-0" />
                  <span>No uploaded photos in this gallery yet. Upload one above to set the header image.</span>
                </div>
              )}
            </div>
          ) : (
            <GalleryPhotoPicker disabled={busy} onPick={(photo) => void usePhotoAsPageHero(photo)} />
          )}

          {error ? (
            <div className="flex items-start gap-2 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {status ? (
            <div className="flex items-start gap-2 border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
              <span>{status}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end border-t border-line px-5 py-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-9 border border-line px-4 font-sans text-xs font-semibold uppercase tracking-wide text-ink hover:bg-cream disabled:opacity-40"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return dialog;
  return createPortal(dialog, document.body);
}
