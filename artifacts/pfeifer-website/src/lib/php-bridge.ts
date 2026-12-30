import type { Faq, FaqAction } from "@/lib/faq";
import type { SiteAnalyticsConfig } from "@/lib/analytics";
import type { GalleryAlbum, GalleryFolder } from "@/lib/gallery.functions";
import { recordClientError } from "@/lib/error-log";
import type { InlinePhotoManifest, InlinePhotoSlotId } from "@/lib/inline-photos";
import type { LibraryPhotoItem } from "@/lib/inline-photos.functions";
import type { PageHeroMap, PageHeroOverride } from "@/lib/page-heroes.functions";
import type { RedirectRow } from "@/lib/url-redirects.functions";
import type {
  AdminTurnstileConfig,
  PublicTurnstileConfig,
  TurnstileVerifyResult,
} from "@/lib/turnstile";

export type PhpBridgeUser = { email: string; name: string };
let phpCsrf: string | null = null;

export const SESSION_ENDED_EVENT = "pfeifer:session-ended";
const SESSION_ENDED_MESSAGE = "Your sign-in ended. Please sign in again.";

/** Forget the old token and show the sign-in notice. */
function sessionEnded(): string {
  phpCsrf = null;
  window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
  return SESSION_ENDED_MESSAGE;
}

export type PhpBridgeStatus = {
  ok: boolean;
  php?: boolean;
  config_file?: boolean;
  password_set?: boolean;
  mysql?: boolean;
  mysql_error?: string | null;
  table?: boolean;
  google?: boolean;
  ready?: boolean;
  user?: PhpBridgeUser | null;
  error?: string;
};

export function isLivePfeiferHost(): boolean {
  if (typeof window === "undefined") return false;
  // PHP CMS writes must be enabled deliberately for a staging or approved
  // production build. Never infer write access from the current hostname.
  return import.meta.env.VITE_PHP_CMS_ENABLED === "true";
}

export function phpBridgeReady(status: PhpBridgeStatus | null | undefined): boolean {
  return Boolean(status?.php && status.ready);
}

export async function phpBridgeStatus(): Promise<PhpBridgeStatus | null> {
  try {
    const res = await fetch("/api/bridge/status.php", { credentials: "include", cache: "no-store" });
    const text = await res.text();
    if (!text.trim().startsWith("{")) {
      return { ok: false, php: false, error: "PHP did not run. Confirm api/bridge/*.php is in the SiteGround web root and .php files execute." };
    }
    return JSON.parse(text) as PhpBridgeStatus;
  } catch {
    return { ok: false, php: false, error: "Could not reach /api/bridge/status.php." };
  }
}

export async function phpBridgeSession(): Promise<PhpBridgeUser | null> {
  try {
    const res = await fetch("/api/bridge/session.php", { credentials: "include" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { user?: PhpBridgeUser | null; csrf?: string };
    phpCsrf = typeof body.csrf === "string" ? body.csrf : null;
    return body.user ?? null;
  } catch {
    return null;
  }
}

async function phpCsrfToken(): Promise<string> {
  if (phpCsrf) return phpCsrf;
  await phpBridgeSession();
  if (!phpCsrf) throw new Error(sessionEnded());
  return phpCsrf;
}

async function phpJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const csrf = await phpCsrfToken();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Pfeifer-CSRF", csrf);
  let res: Response;
  try {
    res = await fetch(path, { ...init, credentials: "include", headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error contacting PHP bridge.";
    recordClientError({
      source: "manual",
      message: `${path}: ${message}`,
      detail: err instanceof Error ? err.stack : undefined,
    });
    throw err;
  }
  const text = await res.text();
  let body: { ok?: boolean; error?: string } & T;
  try {
    body = JSON.parse(text) as typeof body;
  } catch {
    recordClientError({
      source: "manual",
      message: `${path} returned non-JSON (${res.status})`,
      detail: text.slice(0, 600),
    });
    throw new Error("PHP bridge did not respond.");
  }
  if (!res.ok || !body.ok) {
    // A 403 can mean the token is from before a new sign-in, so fetch a fresh one.
    if (res.status === 403) phpCsrf = null;
    const message = res.status === 401 ? sessionEnded() : body.error || "Could not save media.";
    recordClientError({
      source: "manual",
      message: `${path} (${res.status}): ${message}`,
    });
    throw new Error(message);
  }
  return body;
}

export async function phpListGalleryFolders(): Promise<GalleryFolder[]> {
  const body = await phpJson<{ folders: GalleryFolder[] }>("/api/bridge/media-list.php");
  return body.folders;
}

export async function phpUploadGalleryPhotos(data: {
  category: string;
  city: string;
  what: string;
  files: File[];
}): Promise<{ category: string; folders: GalleryFolder[]; results: Array<{
  original: string;
  name?: string;
  largeUrl: string;
  thumbUrl: string;
  error?: string | null;
}> }> {
  const form = new FormData();
  form.set("category", data.category);
  form.set("city", data.city);
  form.set("what", data.what);
  for (const file of data.files) form.append("files[]", file, file.name);
  return phpJson<{
    category: string;
    folders: GalleryFolder[];
    results: Array<{
      original: string;
      name?: string;
      largeUrl: string;
      thumbUrl: string;
      error?: string | null;
    }>;
  }>("/api/bridge/media-upload.php", { method: "POST", body: form });
}

export async function phpUploadBatchWebpPhoto(data: {
  category: string;
  stemBase: string;
  city: string;
  style: string;
  feature: string;
  alt: string;
  largeBlob: Blob;
  thumbBlob: Blob;
  width?: number;
  height?: number;
  takenAt?: string;
  prepend?: boolean;
  watermarked?: boolean;
}): Promise<{
  name: string;
  largeUrl: string;
  thumbUrl: string;
  alt: string;
  folder: GalleryFolder;
}> {
  const form = new FormData();
  form.set("mode", "webp-pair");
  form.set("category", data.category);
  form.set("stemBase", data.stemBase);
  form.set("city", data.city);
  form.set("style", data.style);
  form.set("feature", data.feature);
  form.set("alt", data.alt);
  form.set("prepend", data.prepend === false ? "0" : "1");
  form.set("watermarked", data.watermarked ? "1" : "0");
  if (data.width) form.set("width", String(data.width));
  if (data.height) form.set("height", String(data.height));
  if (data.takenAt) form.set("takenAt", data.takenAt);
  form.append("large", data.largeBlob, `${data.stemBase}.webp`);
  form.append("thumb", data.thumbBlob, `${data.stemBase}-thumb.webp`);
  return phpJson<{
    name: string;
    largeUrl: string;
    thumbUrl: string;
    alt: string;
    folder: GalleryFolder;
  }>("/api/bridge/media-upload.php", { method: "POST", body: form });
}

export async function phpDeleteGalleryPhoto(data: { category: string; name: string }): Promise<{
  folder: GalleryFolder;
  deleted: string;
}> {
  return phpJson<{ folder: GalleryFolder; deleted: string }>("/api/bridge/media-delete.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function phpUploadGalleryVideo(data: { category: string; file: File }): Promise<{
  folder: GalleryFolder;
  name: string;
}> {
  const form = new FormData();
  form.set("category", data.category);
  form.set("video", data.file, data.file.name);
  return phpJson<{ folder: GalleryFolder; name: string }>("/api/bridge/hero-video-upload.php", {
    method: "POST",
    body: form,
  });
}

export async function phpDeleteGalleryVideo(data: { category: string }): Promise<{ folder: GalleryFolder }> {
  return phpJson<{ folder: GalleryFolder }>("/api/bridge/hero-video-delete.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function phpSaveGallerySettings(data: {
  category: string;
  featured?: string | null;
  order?: string[];
  overlay?: number;
  video?: string | null;
}): Promise<void> {
  await phpJson("/api/bridge/gallery-settings.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function phpGetGalleryPreferences(): Promise<{ photosPerPage: number }> {
  const body = await phpJson<{ photosPerPage?: number }>("/api/bridge/gallery-settings.php", {
    method: "GET",
    cache: "no-store",
  });
  return { photosPerPage: typeof body.photosPerPage === "number" ? body.photosPerPage : 12 };
}

export async function phpSaveGalleryPreferences(photosPerPage: number): Promise<{ photosPerPage: number }> {
  const body = await phpJson<{ photosPerPage?: number }>("/api/bridge/gallery-settings.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ photosPerPage }),
  });
  return { photosPerPage: typeof body.photosPerPage === "number" ? body.photosPerPage : photosPerPage };
}

export async function phpLoadPublicGalleryAlbum(category: string): Promise<GalleryAlbum | null> {
  try {
    const res = await fetch(
      `/api/bridge/gallery-public.php?category=${encodeURIComponent(category)}`,
      { cache: "no-store" },
    );
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; album?: GalleryAlbum };
    return body.ok && body.album ? body.album : null;
  } catch {
    return null;
  }
}

export async function phpLoadPublicGalleryAlbums(): Promise<Record<string, GalleryAlbum> | null> {
  try {
    const res = await fetch("/api/bridge/gallery-public.php", { cache: "no-store" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; albums?: Record<string, GalleryAlbum> };
    return body.ok && body.albums ? body.albums : null;
  } catch {
    return null;
  }
}

export type PhpCachePurgeResult = {
  ok: boolean;
  dynamicCachePurged: boolean;
  dynamicCacheStatus?: string;
  opcacheReset?: boolean;
  message?: string;
};

export async function phpPurgeSiteCache(): Promise<PhpCachePurgeResult> {
  return phpJson<PhpCachePurgeResult>("/api/bridge/cache-purge.php", {
    method: "POST",
    cache: "no-store",
  });
}

export async function phpLoadPageHeroes(): Promise<PageHeroMap> {
  try {
    const res = await fetch("/api/bridge/gallery-public.php?page_heroes=1", { cache: "no-store" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return {};
    const body = JSON.parse(text) as { ok?: boolean; heroes?: PageHeroMap };
    return body.ok && body.heroes ? body.heroes : {};
  } catch {
    return {};
  }
}

export async function phpUploadPageHero(data: {
  path: string;
  file: File;
  overlay?: number;
  focusX?: number;
  focusY?: number;
}): Promise<{ path: string; hero: PageHeroOverride; heroes: PageHeroMap }> {
  const form = new FormData();
  form.set("path", data.path);
  if (typeof data.overlay === "number") form.set("overlay", String(Math.round(data.overlay)));
  if (typeof data.focusX === "number") form.set("focusX", String(Math.round(data.focusX)));
  if (typeof data.focusY === "number") form.set("focusY", String(Math.round(data.focusY)));
  form.append("file", data.file, data.file.name);
  return phpJson<{ path: string; hero: PageHeroOverride; heroes: PageHeroMap }>(
    "/api/bridge/page-hero-upload.php",
    { method: "POST", body: form },
  );
}

export async function phpAssignPageHero(path: string, src: string, alt: string): Promise<void> {
  await phpJson("/api/bridge/page-hero-upload.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, src, alt }),
  });
}

export async function phpAskArticlePhotos(data: {
  mode: "shortlist" | "choose";
  title: string;
  summary: string;
  spots: string[];
  candidates: { id: string; about: string; dataUrl?: string }[];
}): Promise<{ ids?: unknown; header?: unknown; spots?: unknown }> {
  const body = await phpJson<{ result: { ids?: unknown; header?: unknown; spots?: unknown } }>(
    "/api/bridge/article-photos.php",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  return body.result;
}

export async function phpResetPageHero(path: string): Promise<{
  path: string;
  hero: PageHeroOverride | null;
  heroes: PageHeroMap;
}> {
  return phpJson<{ path: string; hero: PageHeroOverride | null; heroes: PageHeroMap }>(
    "/api/bridge/page-hero-upload.php",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, reset: true }),
    },
  );
}

export async function phpUpdatePageHeroOverlay(
  path: string,
  overlay: number,
  focus?: { focusX?: number; focusY?: number },
): Promise<{
  path: string;
  hero: PageHeroOverride | null;
  heroes: PageHeroMap;
}> {
  return phpJson<{ path: string; hero: PageHeroOverride | null; heroes: PageHeroMap }>(
    "/api/bridge/page-hero-upload.php",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        overlay,
        ...(typeof focus?.focusX === "number" ? { focusX: Math.round(focus.focusX) } : {}),
        ...(typeof focus?.focusY === "number" ? { focusY: Math.round(focus.focusY) } : {}),
      }),
    },
  );
}

export type PhpErrorLogResult = {
  ok: boolean;
  source?: string | null;
  lines: string[];
  updatedAt?: string;
  note?: string;
  error?: string;
};

export async function phpFetchErrorLog(): Promise<PhpErrorLogResult> {
  try {
    const res = await fetch("/api/bridge/error-log.php", {
      credentials: "include",
      cache: "no-store",
    });
    const text = await res.text();
    if (!text.trim().startsWith("{")) {
      return { ok: false, lines: [], error: "PHP error log endpoint did not return JSON." };
    }
    const body = JSON.parse(text) as Partial<PhpErrorLogResult>;
    return {
      ok: Boolean(body.ok && res.ok),
      source: body.source ?? null,
      lines: Array.isArray(body.lines) ? body.lines : [],
      updatedAt: body.updatedAt,
      note: body.note,
      error: body.error,
    };
  } catch {
    return { ok: false, lines: [], error: "Could not reach /api/bridge/error-log.php." };
  }
}

export async function phpLoadPublicInlinePhotos(): Promise<InlinePhotoManifest | null> {
  try {
    const res = await fetch("/api/bridge/gallery-public.php?inline_photos=1", {
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; manifest?: InlinePhotoManifest };
    return body.ok && body.manifest ? body.manifest : null;
  } catch {
    return null;
  }
}

export async function phpUploadInlinePhoto(
  slotId: InlinePhotoSlotId,
  file: File,
  alt?: string,
  focus?: { focusX?: number; focusY?: number },
): Promise<{ manifest: InlinePhotoManifest }> {
  const form = new FormData();
  form.append("slotId", slotId);
  form.append("file", file, file.name);
  if (alt?.trim()) form.append("alt", alt.trim());
  if (typeof focus?.focusX === "number") form.append("focusX", String(Math.round(focus.focusX)));
  if (typeof focus?.focusY === "number") form.append("focusY", String(Math.round(focus.focusY)));
  return phpJson<{ manifest: InlinePhotoManifest }>("/api/bridge/inline-photo-upload.php", {
    method: "POST",
    body: form,
  });
}

export async function phpAssignInlinePhoto(
  slotId: InlinePhotoSlotId,
  src: string,
  alt?: string,
  focus?: { focusX?: number; focusY?: number },
  ai?: boolean,
): Promise<{ manifest: InlinePhotoManifest }> {
  return phpJson<{ manifest: InlinePhotoManifest }>("/api/bridge/inline-photo-upload.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slotId,
      src,
      alt: alt?.trim() || undefined,
      ai: ai || undefined,
      ...(typeof focus?.focusX === "number" ? { focusX: Math.round(focus.focusX) } : {}),
      ...(typeof focus?.focusY === "number" ? { focusY: Math.round(focus.focusY) } : {}),
    }),
  });
}

export async function phpResetInlinePhoto(
  slotId: InlinePhotoSlotId,
): Promise<{ manifest: InlinePhotoManifest }> {
  return phpJson<{ manifest: InlinePhotoManifest }>("/api/bridge/inline-photo-upload.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slotId, reset: true }),
  });
}

export async function phpListLibraryPhotos(): Promise<LibraryPhotoItem[]> {
  const folders = await phpListGalleryFolders();
  const items: LibraryPhotoItem[] = [];
  for (const folder of folders) {
    for (const file of folder.files) {
      if (file.kind !== "large") continue;
      items.push({
        src: file.url,
        name: file.name,
        folder: folder.category,
      });
    }
  }
  return items;
}

export type PhpSiteContactPayload = {
  phone: string;
  email: string;
  ccEmails?: string;
  addressLine: string;
  cityLine: string;
  hours: string;
  serviceArea: string;
  watermarkText?: string;
  watermarkSize?: number;
  watermarkOpacity?: number;
  updatedAt: string | null;
  updatedBy: string | null;
};

export async function phpLoadPublicSiteContact(): Promise<PhpSiteContactPayload | null> {
  try {
    const res = await fetch("/api/bridge/site-contact.php", { cache: "no-store" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; contact?: PhpSiteContactPayload };
    return body.ok && body.contact ? body.contact : null;
  } catch {
    return null;
  }
}

export async function phpSaveSiteContact(
  data: Partial<Omit<PhpSiteContactPayload, "updatedAt" | "updatedBy">> & { email: string },
): Promise<PhpSiteContactPayload> {
  const body = await phpJson<{ contact: PhpSiteContactPayload }>("/api/bridge/site-contact.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return body.contact;
}

export async function phpLoadPublicTurnstile(): Promise<PublicTurnstileConfig | null> {
  try {
    const res = await fetch("/api/bridge/turnstile.php", { cache: "no-store" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; turnstile?: PublicTurnstileConfig };
    return body.ok && body.turnstile ? body.turnstile : null;
  } catch {
    return null;
  }
}

export async function phpLoadAdminTurnstile(): Promise<AdminTurnstileConfig | null> {
  try {
    const res = await fetch("/api/bridge/turnstile.php", {
      credentials: "include",
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; turnstile?: AdminTurnstileConfig };
    return body.ok && body.turnstile ? body.turnstile : null;
  } catch {
    return null;
  }
}

export async function phpSaveTurnstile(data: {
  enabled: boolean;
  siteKey: string;
  secretKey?: string;
  clearSecret?: boolean;
}): Promise<AdminTurnstileConfig> {
  const body = await phpJson<{ turnstile: AdminTurnstileConfig }>("/api/bridge/turnstile.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "save", ...data }),
  });
  return body.turnstile;
}

export async function phpVerifyTurnstile(data: {
  secretKey?: string;
  token?: string;
}): Promise<TurnstileVerifyResult> {
  return phpJson<TurnstileVerifyResult>("/api/bridge/turnstile.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "verify", ...data }),
  });
}

export async function phpLoadSiteAnalytics(): Promise<SiteAnalyticsConfig | null> {
  try {
    const res = await fetch("/api/bridge/analytics.php", { cache: "no-store" });
    const text = await res.text();
    if (!res.ok || !text.trim().startsWith("{")) return null;
    const body = JSON.parse(text) as { ok?: boolean; analytics?: SiteAnalyticsConfig };
    return body.ok && body.analytics ? body.analytics : null;
  } catch {
    return null;
  }
}

export async function phpSaveSiteAnalytics(data: {
  gaMeasurementId: string;
  gtmId: string;
  siteVerification: string;
  siteKitSnippet: string;
}): Promise<SiteAnalyticsConfig> {
  const body = await phpJson<{ analytics: SiteAnalyticsConfig }>("/api/bridge/analytics.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return body.analytics;
}

export type RedirectOverview = {
  rows: RedirectRow[];
  notFound: { path: string; hits: number; lastSeen: string }[];
  used: Record<string, { hits: number; lastUsed: string }>;
  fileNote?: string;
};

export async function phpRedirectOverview(): Promise<RedirectOverview> {
  return phpJson<RedirectOverview>("/api/bridge/url-redirects.php", {
    method: "GET",
    cache: "no-store",
  });
}

export async function phpRedirectAction(
  data:
    | { action: "redirect"; from: string; to: string }
    | { action: "remove" | "dismiss"; from: string },
): Promise<RedirectOverview> {
  return phpJson<RedirectOverview>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function phpListUrlRedirects(): Promise<{ rows: RedirectRow[] }> {
  const body = await phpJson<{ rows: RedirectRow[] }>("/api/bridge/url-redirects.php", {
    method: "GET",
    cache: "no-store",
  });
  return { rows: Array.isArray(body.rows) ? body.rows : [] };
}

export async function phpCompareUrlRedirects(data: {
  seeded: Array<{ from: string; to: string }>;
  candidates: Array<{ from: string; suggestedTo: string | null }>;
}): Promise<{ rows: RedirectRow[]; note: string }> {
  return phpJson<{ rows: RedirectRow[]; note: string }>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "compare", ...data }),
  });
}

export async function phpAddManualRedirect(data: {
  path: string;
  suggestedTo: string | null;
}): Promise<RedirectRow[]> {
  const body = await phpJson<{ rows: RedirectRow[] }>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "add", ...data }),
  });
  return body.rows;
}

export async function phpUpdateUrlRedirect(data: {
  id: number;
  toPath: string | null;
  status?: RedirectRow["status"];
}): Promise<RedirectRow[]> {
  const body = await phpJson<{ rows: RedirectRow[] }>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "update", ...data }),
  });
  return body.rows;
}

export async function phpPublishUrlRedirects(): Promise<{ rows: RedirectRow[]; fileNote: string }> {
  return phpJson<{ rows: RedirectRow[]; fileNote: string }>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "publish" }),
  });
}

/** Change where a built-in redirect goes; `to: null` puts the original back. */
export async function phpSetBuiltInRedirect(data: {
  from: string;
  to: string | null;
}): Promise<{ rows: RedirectRow[]; fileNote: string }> {
  return phpJson<{ rows: RedirectRow[]; fileNote: string }>("/api/bridge/url-redirects.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "builtin", ...data }),
  });
}

export async function phpDescribePhoto(data: {
  category: string;
  style: string;
  city: string;
  feature: string;
  dataUrl: string;
}): Promise<{ feature: string; alt: string }> {
  return phpJson<{ feature: string; alt: string }>("/api/bridge/describe-photo.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function phpLoadPublicFaqs(): Promise<Faq[] | null> {
  const res = await fetch("/api/bridge/faqs.php", { cache: "no-store" });
  const text = await res.text();
  if (!res.ok || !text.trim().startsWith("{")) return null;
  const body = JSON.parse(text) as { ok?: boolean; faqs?: Faq[] };
  return body.ok && Array.isArray(body.faqs) ? body.faqs : null;
}

export async function phpListAllFaqs(): Promise<Faq[]> {
  const body = await phpJson<{ faqs: Faq[] }>("/api/bridge/faqs.php?all=1", { cache: "no-store" });
  return body.faqs;
}

export async function phpChangeFaqs(data: FaqAction): Promise<Faq[]> {
  const body = await phpJson<{ faqs: Faq[] }>("/api/bridge/faqs.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return body.faqs;
}
