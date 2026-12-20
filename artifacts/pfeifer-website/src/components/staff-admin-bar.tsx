import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Shield,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import { HeaderImageModal } from "@/components/header-image-modal";
import { signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { clearSiteAndBrowserCache } from "@/lib/clear-cache";
import { uploadGalleryPhotos } from "@/lib/gallery.functions";
import { galleryForPathname, notifyGalleryUpdated } from "@/lib/gallery-routes";
import {
  isLivePfeiferHost,
  phpBridgeSession,
  phpUploadGalleryPhotos,
  type PhpBridgeUser,
} from "@/lib/php-bridge";
import { isStaffEmail } from "@/lib/staff-email";

export type ActiveStaff = { email: string; name: string; mode: "php" | "preview" };

export function useStaffSession(): ActiveStaff | null {
  const { user, isPending } = useCurrentUserState();
  const [phpUser, setPhpUser] = useState<PhpBridgeUser | null>(null);
  const liveHost = isLivePfeiferHost();

  useEffect(() => {
    if (!liveHost) return;
    let active = true;
    void phpBridgeSession().then((u) => {
      if (active) setPhpUser(u);
    });
    return () => {
      active = false;
    };
  }, [liveHost]);

  if (liveHost) {
    return phpUser ? { email: phpUser.email, name: phpUser.name || phpUser.email, mode: "php" } : null;
  }
  if (!isPending && user && isStaffEmail(user.primaryEmail)) {
    return {
      email: user.primaryEmail || "",
      name: user.displayName || user.primaryEmail || "Staff",
      mode: "preview",
    };
  }
  return null;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type UploadMode = "single" | "batch";

export function StaffAdminBar({ staff }: { staff: ActiveStaff }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const gallery = galleryForPathname(pathname);

  const [modalMode, setModalMode] = useState<UploadMode | null>(null);
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const [photosMenuOpen, setPhotosMenuOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [city, setCity] = useState("");
  const [what, setWhat] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<{ saved: number; failed: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setModalMode(null);
    setHeaderModalOpen(false);
    setPhotosMenuOpen(false);
    setFiles([]);
    setError("");
    setSummary(null);
  }, [pathname]);

  useEffect(() => {
    if (!photosMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (photosMenuRef.current && !photosMenuRef.current.contains(e.target as Node)) {
        setPhotosMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhotosMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [photosMenuOpen]);

  useEffect(() => {
    if (!modalMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !uploading) setModalMode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalMode, uploading]);

  function openModal(mode: UploadMode) {
    setModalMode(mode);
    setFiles([]);
    setError("");
    setSummary(null);
    setProgressText("");
    setWhat(gallery ? gallery.label.toLowerCase() : "project photo");
  }

  function addFiles(incoming: FileList | File[]) {
    const list = Array.from(incoming).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      setError("Please select JPG, PNG, or WebP image files.");
      return;
    }
    setError("");
    setSummary(null);
    if (modalMode === "single") {
      setFiles([list[0]!]);
    } else {
      setFiles((prev) => {
        const seen = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
        const next = [...prev];
        for (const f of list) {
          const key = `${f.name}-${f.size}-${f.lastModified}`;
          if (!seen.has(key)) {
            seen.add(key);
            next.push(f);
          }
        }
        return next;
      });
    }
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
    }
    e.target.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }

  async function onUploadSubmit(e: FormEvent) {
    e.preventDefault();
    if (!gallery || files.length === 0 || uploading) return;
    const description = (what.trim() || gallery.label.toLowerCase()).slice(0, 48);
    const trimmedCity = city.trim().slice(0, 40);

    setUploading(true);
    setError("");
    setSummary(null);

    let saved = 0;
    const failed: string[] = [];
    const batchSize = 12;

    try {
      for (let start = 0; start < files.length; start += batchSize) {
        const chunk = files.slice(start, start + batchSize);
        const end = Math.min(files.length, start + chunk.length);
        setProgressText(
          files.length === 1
            ? `Uploading ${chunk[0]!.name}...`
            : `Uploading photos ${start + 1}–${end} of ${files.length}...`,
        );

        if (staff.mode === "php") {
          const res = await phpUploadGalleryPhotos({
            category: gallery.category,
            city: trimmedCity,
            what: description,
            files: chunk,
          });
          for (const row of res.results) {
            if (row.error) failed.push(`${row.original}: ${row.error}`);
            else saved += 1;
          }
        } else {
          const encoded = await Promise.all(
            chunk.map(async (file) => ({
              name: file.name,
              data: await readAsDataUrl(file),
            })),
          );
          const res = await uploadGalleryPhotos({
            data: {
              category: gallery.category,
              city: trimmedCity,
              what: description,
              files: encoded,
            },
          });
          for (const row of res.results) {
            if (row.error) failed.push(`${row.original}: ${row.error}`);
            else saved += 1;
          }
        }
      }

      setSummary({ saved, failed });
      if (saved > 0) {
        setFiles([]);
        notifyGalleryUpdated(gallery.category);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      setProgressText("");
    }
  }

  return (
    <>
      <div
        role="region"
        aria-label="Staff admin bar"
        className="fixed inset-x-0 top-0 z-[60] h-11 border-b border-white/15 bg-charcoal text-paper shadow-sm"
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4 text-xs">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/admin/"
              className="inline-flex shrink-0 items-center gap-1.5 font-sans font-bold uppercase tracking-[0.12em] text-paper no-underline transition-colors hover:text-sky-200"
              title="Go to admin dashboard"
            >
              <Shield className="size-3.5 text-sky-300" />
              <span className="hidden sm:inline">Pfeifer Admin</span>
              <span className="sm:hidden">Admin</span>
            </Link>

            <div ref={photosMenuRef} className="relative border-l border-white/15 pl-2 sm:pl-3">
              <button
                type="button"
                aria-expanded={photosMenuOpen}
                aria-haspopup="menu"
                onClick={() => setPhotosMenuOpen((open) => !open)}
                className={`inline-flex h-7 items-center gap-1.5 border px-2.5 font-sans text-xs font-bold uppercase tracking-[0.08em] text-paper transition-colors ${
                  photosMenuOpen
                    ? "border-sky-300/60 bg-pfeifer"
                    : "border-white/25 bg-white/10 hover:bg-white/20"
                }`}
              >
                <Images className="size-3.5" />
                <span>Photos</span>
                <ChevronDown
                  className={`size-3.5 transition-transform duration-150 ${
                    photosMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {photosMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Photo management options"
                  className="absolute left-2 top-full z-[70] mt-1.5 w-60 border border-white/15 bg-charcoal py-1.5 text-paper shadow-xl sm:left-3"
                >
                  {gallery ? (
                    <>
                      <div className="px-3 py-1 font-sans text-[0.65rem] font-bold uppercase tracking-[0.14em] text-paper/60">
                        {gallery.label} gallery
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPhotosMenuOpen(false);
                          openModal("single");
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-paper transition-colors hover:bg-pfeifer"
                      >
                        <Upload className="size-3.5 shrink-0 text-sky-300" />
                        <span>Upload photo</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPhotosMenuOpen(false);
                          openModal("batch");
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-paper transition-colors hover:bg-pfeifer"
                      >
                        <Images className="size-3.5 shrink-0 text-sky-300" />
                        <span>Batch upload</span>
                      </button>
                      <div className="my-1 border-t border-white/15" />
                    </>
                  ) : null}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setPhotosMenuOpen(false);
                      setHeaderModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-paper transition-colors hover:bg-pfeifer"
                  >
                    <ImageIcon className="size-3.5 shrink-0 text-sky-300" />
                    <span>Header image</span>
                  </button>

                  <Link
                    to="/admin/photos/"
                    role="menuitem"
                    onClick={() => setPhotosMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-paper no-underline transition-colors hover:bg-pfeifer"
                  >
                    <Images className="size-3.5 shrink-0 text-sky-300" />
                    <span>All galleries &amp; page photos</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              disabled={clearingCache}
              onClick={() => {
                setClearingCache(true);
                void clearSiteAndBrowserCache().finally(() => setClearingCache(false));
              }}
              title="Purge SiteGround and browser cache and reload the latest website files"
              className="inline-flex h-7 items-center gap-1 border border-white/25 bg-white/10 px-2 font-sans text-xs font-semibold text-paper transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${clearingCache ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{clearingCache ? "Clearing..." : "Clear cache"}</span>
            </button>
            <Link
              to="/admin/"
              className="inline-flex items-center gap-1 text-paper/85 no-underline hover:text-paper"
            >
              <LayoutDashboard className="size-3.5" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span className="hidden text-paper/60 lg:inline">{staff.email}</span>
            {staff.mode === "php" ? (
              <a
                href="/api/bridge/logout.php"
                className="inline-flex items-center gap-1 text-paper/85 no-underline hover:text-paper"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1 text-paper/85 hover:text-paper"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {headerModalOpen ? (
        <HeaderImageModal
          staff={staff}
          pathname={pathname}
          gallery={gallery}
          onClose={() => setHeaderModalOpen(false)}
        />
      ) : null}

      {modalMode && gallery ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Upload photos to ${gallery.label}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !uploading) setModalMode(null);
          }}
        >
          <div className="w-full max-w-xl border border-line bg-paper text-ink shadow-xl">
            <div className="flex items-center justify-between border-b border-line bg-cream px-5 py-3.5">
              <div>
                <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-pfeifer">
                  {gallery.label} gallery
                </p>
                <h2 className="font-display text-xl text-ink">
                  {modalMode === "single" ? "Upload a single photo" : "Batch upload photos"}
                </h2>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => setModalMode(null)}
                aria-label="Close upload dialog"
                className="inline-flex size-9 items-center justify-center text-muted hover:text-ink disabled:opacity-40"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={(e) => void onUploadSubmit(e)} className="space-y-4 p-5">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    setModalMode("single");
                    setFiles((prev) => prev.slice(0, 1));
                  }}
                  className={`flex-1 border px-3 py-2 font-sans text-xs font-semibold uppercase tracking-wide ${
                    modalMode === "single"
                      ? "border-pfeifer bg-pfeifer text-paper"
                      : "border-line bg-paper text-ink hover:bg-cream"
                  }`}
                >
                  Single photo
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setModalMode("batch")}
                  className={`flex-1 border px-3 py-2 font-sans text-xs font-semibold uppercase tracking-wide ${
                    modalMode === "batch"
                      ? "border-pfeifer bg-pfeifer text-paper"
                      : "border-line bg-paper text-ink hover:bg-cream"
                  }`}
                >
                  Batch upload (multiple)
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={`cursor-pointer border-2 border-dashed p-6 text-center transition-colors ${
                  dragging ? "border-pfeifer bg-pfeifer/5" : "border-line bg-cream/60 hover:border-pfeifer/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple={modalMode === "batch"}
                  onChange={onFileChange}
                  className="hidden"
                />
                {modalMode === "single" ? (
                  <Upload className="mx-auto size-7 text-pfeifer" />
                ) : (
                  <Images className="mx-auto size-7 text-pfeifer" />
                )}
                <p className="mt-2 font-sans text-sm font-semibold text-ink">
                  {modalMode === "single"
                    ? "Click to choose a photo or drop one here"
                    : "Click to choose multiple photos or drop them here"}
                </p>
                <p className="mt-1 text-xs text-muted">
                  JPG, PNG, or WebP — automatically resized for fast loading on the website.
                </p>
              </div>

              {files.length > 0 ? (
                <div className="max-h-40 overflow-y-auto border border-line bg-paper">
                  <div className="flex items-center justify-between border-b border-line bg-cream px-3 py-1.5 text-xs text-muted">
                    <span>
                      {files.length} {files.length === 1 ? "photo" : "photos"} selected
                    </span>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => setFiles([])}
                      className="text-pfeifer hover:underline disabled:opacity-40"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="divide-y divide-line text-xs">
                    {files.map((file, idx) => (
                      <li
                        key={`${file.name}-${file.size}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-1.5"
                      >
                        <span className="truncate font-medium text-ink">{file.name}</span>
                        <div className="flex shrink-0 items-center gap-2 text-muted">
                          <span>{formatBytes(file.size)}</span>
                          <button
                            type="button"
                            disabled={uploading}
                            onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label={`Remove ${file.name}`}
                            className="text-muted hover:text-ink disabled:opacity-40"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-ink">
                  Project description
                  <input
                    type="text"
                    value={what}
                    maxLength={48}
                    onChange={(e) => setWhat(e.target.value)}
                    placeholder={gallery.label.toLowerCase()}
                    className="mt-1 w-full min-h-10 border border-line bg-paper px-3 font-normal text-sm"
                  />
                </label>
                <label className="block text-xs font-semibold text-ink">
                  City (optional)
                  <input
                    type="text"
                    value={city}
                    maxLength={40}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Peachtree City"
                    className="mt-1 w-full min-h-10 border border-line bg-paper px-3 font-normal text-sm"
                  />
                </label>
              </div>

              {error ? (
                <div className="flex items-start gap-2 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              {summary ? (
                <div className="space-y-1 border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-700" />
                    <span>
                      Added {summary.saved} {summary.saved === 1 ? "photo" : "photos"} to{" "}
                      {gallery.label}. The gallery on this page has been updated.
                    </span>
                  </div>
                  {summary.failed.length > 0 ? (
                    <ul className="list-disc pl-5 text-red-800">
                      {summary.failed.map((msg) => (
                        <li key={msg}>{msg}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setModalMode(null)}
                  className="min-h-10 border border-line px-4 font-sans text-xs font-semibold uppercase tracking-wide text-ink hover:bg-cream disabled:opacity-40"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={uploading || files.length === 0}
                  className="min-h-10 bg-pfeifer px-5 font-sans text-xs font-bold uppercase tracking-wide text-paper hover:bg-pfeifer-dark disabled:opacity-40"
                >
                  {uploading
                    ? progressText || "Uploading..."
                    : files.length > 1
                      ? `Upload ${files.length} photos`
                      : "Upload photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
