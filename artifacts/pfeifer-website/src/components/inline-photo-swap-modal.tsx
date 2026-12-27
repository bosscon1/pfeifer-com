import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, FolderOpen, RotateCcw, Upload, X } from "lucide-react";
import { FocalPointPicker } from "@/components/focal-point-picker";
import { showAdminToast } from "@/lib/admin-toast";
import {
  getInlinePhotoSlot,
  notifyInlinePhotosUpdated,
  prepareInlinePhotoDataUrl,
  resolveInlinePhoto,
  type InlinePhotoManifest,
  type InlinePhotoSlotId,
} from "@/lib/inline-photos";
import {
  assignInlinePhoto,
  clearInlinePhoto,
  listLocalPhotoLibrary,
  uploadInlinePhoto,
  type LibraryPhotoItem,
} from "@/lib/inline-photos.functions";
import {
  isLivePfeiferHost,
  phpAssignInlinePhoto,
  phpListLibraryPhotos,
  phpResetInlinePhoto,
  phpUploadInlinePhoto,
} from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

type SwapMode = "upload" | "library";

export function InlinePhotoSwapModal({
  slotId,
  manifest,
  onUpdated,
  onClose,
  fallbackLabel,
  fallbackReference,
  fallbackAspect,
}: {
  slotId: InlinePhotoSlotId;
  manifest: InlinePhotoManifest;
  onUpdated: (next: InlinePhotoManifest) => void;
  onClose: () => void;
  fallbackLabel?: string;
  fallbackReference?: string;
  fallbackAspect?: "4/3" | "16/9" | "1/1";
}) {
  const slot = getInlinePhotoSlot(slotId, {
    label: fallbackLabel,
    reference: fallbackReference,
    aspect: fallbackAspect,
  });
  const resolved = resolveInlinePhoto(slotId, manifest, fallbackLabel);
  const hasOverride = Boolean(manifest[slotId]);

  const [mode, setMode] = useState<SwapMode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [alt, setAlt] = useState(resolved?.alt ?? slot?.label ?? "");
  const [focusX, setFocusX] = useState(typeof resolved?.focusX === "number" ? resolved.focusX : 50);
  const [focusY, setFocusY] = useState(typeof resolved?.focusY === "number" ? resolved.focusY : 50);
  const [library, setLibrary] = useState<LibraryPhotoItem[]>([]);
  const [libraryLoaded, setLibraryLoaded] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [selectedLibrarySrc, setSelectedLibrarySrc] = useState<string>(resolved?.src ?? "");
  const [busy, setBusy] = useState<"upload" | "library" | "clear" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (mode !== "library" || libraryLoaded) return;
    let active = true;
    const loader = isLivePfeiferHost() ? phpListLibraryPhotos() : listLocalPhotoLibrary();
    void loader
      .then((items) => {
        if (!active) return;
        setLibrary(items);
        setLibraryLoaded(true);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load site photos.");
        setLibraryLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [mode, libraryLoaded]);

  const filteredLibrary = useMemo(() => {
    const q = libraryQuery.trim().toLowerCase();
    if (!q) return library;
    return library.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        item.src.toLowerCase().includes(q),
    );
  }, [library, libraryQuery]);

  if (!slot) return null;

  function applyManifest(next: InlinePhotoManifest, message: string) {
    onUpdated(next);
    notifyInlinePhotosUpdated(next);
    setSuccess(message);
    setError("");
    showAdminToast(message);
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      setError("Please select a JPG, PNG, or WebP photo.");
      return;
    }
    setError("");
    setSuccess("");
    setFile(picked);
  }

  async function onSubmitUpload(e: FormEvent) {
    e.preventDefault();
    if (!file || busy) return;
    setBusy("upload");
    setError("");
    setSuccess("");
    try {
      if (isLivePfeiferHost()) {
        const res = await phpUploadInlinePhoto(slotId, file, alt.trim() || undefined, {
          focusX,
          focusY,
        });
        setFile(null);
        applyManifest(res.manifest, "Photo uploaded and updated live on the site.");
      } else {
        const dataUrl = await prepareInlinePhotoDataUrl(file);
        const res = await uploadInlinePhoto({
          data: {
            slotId,
            data: dataUrl,
            alt: alt.trim() || undefined,
            focusX,
            focusY,
          },
        });
        setFile(null);
        applyManifest(res.manifest, "Photo uploaded and updated on the page.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  }

  async function onSaveExistingFraming() {
    if (!resolved?.src || busy) return;
    setBusy("library");
    setError("");
    setSuccess("");
    try {
      const res = isLivePfeiferHost()
        ? await phpAssignInlinePhoto(slotId, resolved.src, alt.trim() || undefined, {
            focusX,
            focusY,
          })
        : await assignInlinePhoto({
            data: {
              slotId,
              src: resolved.src,
              alt: alt.trim() || undefined,
              focusX,
              focusY,
            },
          });
      applyManifest(res.manifest, `Saved focal point (${focusX}% × ${focusY}%).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save focal point.");
    } finally {
      setBusy(null);
    }
  }

  async function onAssignLibrary() {
    if (!selectedLibrarySrc || busy) return;
    setBusy("library");
    setError("");
    setSuccess("");
    try {
      const res = isLivePfeiferHost()
        ? await phpAssignInlinePhoto(slotId, selectedLibrarySrc, alt.trim() || undefined, {
            focusX,
            focusY,
          })
        : await assignInlinePhoto({
            data: {
              slotId,
              src: selectedLibrarySrc,
              alt: alt.trim() || undefined,
              focusX,
              focusY,
            },
          });
      applyManifest(res.manifest, "Photo assigned and updated on the page.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign that photo.");
    } finally {
      setBusy(null);
    }
  }

  async function onResetSlot() {
    if (busy) return;
    setBusy("clear");
    setError("");
    setSuccess("");
    try {
      const res = isLivePfeiferHost()
        ? await phpResetInlinePhoto(slotId)
        : await clearInlinePhoto({ data: { slotId } });
      setFile(null);
      setFocusX(50);
      setFocusY(50);
      applyManifest(
        res.manifest,
        slot?.defaultSrc
          ? "Restored to the curated default photo."
          : "Removed custom photo and restored placeholder.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset this slot.");
    } finally {
      setBusy(null);
    }
  }

  const dialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Swap photo for ${slot.label}`}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs [@media(max-height:900px)]:items-start"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="flex max-h-[85svh] w-full max-w-2xl flex-col border border-line bg-paper text-ink shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-line bg-cream px-5 py-4">
          <div className="min-w-0">
            <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-pfeifer">
              {slot.pageLabel} · Inline photo slot
            </p>
            <h2 className="mt-1 font-display text-xl text-ink">{slot.label}</h2>
            <p className="mt-1 break-all font-mono text-[11px] text-muted">
              Original WordPress reference: {slot.reference}
            </p>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={onClose}
            aria-label="Close photo swap dialog"
            className="inline-flex size-9 shrink-0 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => {
                setMode("upload");
                setError("");
              }}
              className={`inline-flex flex-1 items-center justify-center gap-2 border px-3 py-2 font-sans text-xs font-semibold uppercase tracking-wide ${
                mode === "upload"
                  ? "border-pfeifer bg-pfeifer text-paper"
                  : "border-line bg-paper text-ink hover:bg-cream"
              }`}
            >
              <Upload className="size-3.5" />
              Upload new photo
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => {
                setMode("library");
                setError("");
              }}
              className={`inline-flex flex-1 items-center justify-center gap-2 border px-3 py-2 font-sans text-xs font-semibold uppercase tracking-wide ${
                mode === "library"
                  ? "border-pfeifer bg-pfeifer text-paper"
                  : "border-line bg-paper text-ink hover:bg-cream"
              }`}
            >
              <FolderOpen className="size-3.5" />
              Choose from site library
            </button>
          </div>

          <label className="mt-4 block text-xs font-semibold text-ink">
            Photo description (alt text)
            <input
              type="text"
              maxLength={240}
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder={slot.label}
              className="mt-1 min-h-10 w-full border border-line bg-paper px-3 text-sm font-normal"
            />
          </label>

          {mode === "upload" ? (
            <form onSubmit={(e) => void onSubmitUpload(e)} className="mt-4 space-y-4">
              <div
                onClick={() => !busy && fileInputRef.current?.click()}
                className="cursor-pointer border-2 border-dashed border-line bg-cream/60 p-6 text-center transition-colors hover:border-pfeifer/60"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onFileChange}
                  className="hidden"
                />
                {previewUrl ? (
                  <p className="font-sans text-xs font-semibold text-pfeifer">
                    Selected: {file?.name} — click to pick a different photo
                  </p>
                ) : (
                  <>
                    <Upload className="mx-auto size-7 text-pfeifer" />
                    <p className="mt-2 font-sans text-sm font-semibold text-ink">
                      Click to choose a photo from your device
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      JPG, PNG, or WebP — automatically resized for fast loading (up to 1600px).
                    </p>
                  </>
                )}
              </div>

              {previewUrl || resolved?.src ? (
                <FocalPointPicker
                  src={previewUrl ?? withBase(resolved!.src)}
                  alt={alt || slot.label}
                  focusX={focusX}
                  focusY={focusY}
                  onChange={({ focusX: nextX, focusY: nextY }) => {
                    setFocusX(nextX);
                    setFocusY(nextY);
                  }}
                  aspect={slot.aspect}
                  disabled={busy !== null}
                />
              ) : null}

              <div className="sticky -bottom-5 -mx-5 flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper px-5 py-3">
                {hasOverride ? (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void onResetSlot()}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-line px-3 font-sans text-xs font-semibold uppercase tracking-wide text-danger hover:border-danger disabled:opacity-40"
                  >
                    <RotateCcw className="size-3.5" />
                    {busy === "clear" ? "Resetting…" : "Reset slot"}
                  </button>
                ) : (
                  <span className="text-xs text-muted">
                    {slot.defaultSrc ? "Currently using curated local photo." : "Currently placeholder."}
                  </span>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={onClose}
                    className="min-h-10 border border-line px-4 font-sans text-xs font-semibold uppercase tracking-wide text-ink hover:bg-cream disabled:opacity-40"
                  >
                    Close
                  </button>
                  {!file && resolved?.src ? (
                    <button
                      type="button"
                      disabled={busy !== null}
                      onClick={() => void onSaveExistingFraming()}
                      className="min-h-10 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
                    >
                      {busy === "library" ? "Saving…" : "Save framing"}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!file || busy !== null}
                      className="min-h-10 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
                    >
                      {busy === "upload" ? "Saving…" : "Save photo"}
                    </button>
                  )}
                </div>
              </div>
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <input
                type="search"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
                placeholder="Filter by folder or filename (e.g. garages, decks, porch)…"
                className="min-h-10 w-full border border-line bg-paper px-3 text-sm"
              />
              <div className="max-h-72 overflow-y-auto border border-line bg-cream/40 p-2">
                {!libraryLoaded ? (
                  <p className="p-4 text-center text-xs text-muted">Loading site photos…</p>
                ) : filteredLibrary.length === 0 ? (
                  <p className="p-4 text-center text-xs text-muted">No matching photos found.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {filteredLibrary.map((item) => {
                      const active = selectedLibrarySrc === item.src;
                      return (
                        <button
                          key={item.src}
                          type="button"
                          onClick={() => setSelectedLibrarySrc(item.src)}
                          className={`group overflow-hidden border bg-paper text-left transition-colors ${
                            active
                              ? "border-2 border-pfeifer ring-2 ring-pfeifer/20"
                              : "border-line hover:border-pfeifer/60"
                          }`}
                        >
                          <img
                            src={withBase(item.src)}
                            alt={item.name}
                            loading="lazy"
                            className="aspect-4/3 w-full object-cover"
                          />
                          <div className="px-2 py-1.5">
                            <p className="truncate font-sans text-[11px] font-semibold text-ink">
                              {item.folder}
                            </p>
                            <p className="truncate font-mono text-[10px] text-muted">{item.name}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedLibrarySrc ? (
                <FocalPointPicker
                  src={withBase(selectedLibrarySrc)}
                  alt={alt || slot.label}
                  focusX={focusX}
                  focusY={focusY}
                  onChange={({ focusX: nextX, focusY: nextY }) => {
                    setFocusX(nextX);
                    setFocusY(nextY);
                  }}
                  aspect={slot.aspect}
                  disabled={busy !== null}
                />
              ) : null}

              <div className="sticky -bottom-5 -mx-5 flex flex-wrap items-center justify-between gap-2 border-t border-line bg-paper px-5 py-3">
                {hasOverride ? (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void onResetSlot()}
                    className="inline-flex min-h-10 items-center gap-1.5 border border-line px-3 font-sans text-xs font-semibold uppercase tracking-wide text-danger hover:border-danger disabled:opacity-40"
                  >
                    <RotateCcw className="size-3.5" />
                    {busy === "clear" ? "Resetting…" : "Reset slot"}
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={onClose}
                    className="min-h-10 border border-line px-4 font-sans text-xs font-semibold uppercase tracking-wide text-ink hover:bg-cream disabled:opacity-40"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={!selectedLibrarySrc || busy !== null}
                    onClick={() => void onAssignLibrary()}
                    className="min-h-10 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
                  >
                    {busy === "library" ? "Saving…" : "Use selected photo"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {error ? (
            <div className="mt-4 flex items-start gap-2 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {success ? (
            <div className="mt-4 flex items-start gap-2 border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
              <span>{success}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return dialog;
  return createPortal(dialog, document.body);
}
