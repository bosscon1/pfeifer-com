import { isLivePfeiferHost, phpPurgeSiteCache } from "@/lib/php-bridge";

export type ClearCacheResult = {
  serverPurged: boolean;
  browserCachesCleared: number;
  message: string;
};

/**
 * Purge SiteGround Dynamic Cache (when running on the PHP bridge host),
 * clear browser Cache Storage + Service Workers, and reload with a fresh
 * cache-busting query string so the newest deployed HTML/assets load.
 */
export async function clearSiteAndBrowserCache(options?: {
  reload?: boolean;
}): Promise<ClearCacheResult> {
  let serverPurged = false;
  let serverMessage = "";

  if (isLivePfeiferHost()) {
    try {
      const res = await phpPurgeSiteCache();
      serverPurged = Boolean(res.dynamicCachePurged);
      serverMessage = res.message || "";
    } catch (err) {
      serverMessage =
        err instanceof Error ? err.message : "Could not reach server cache purge endpoint.";
    }
  }

  let browserCachesCleared = 0;
  if (typeof window !== "undefined" && "caches" in window) {
    try {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
      browserCachesCleared = keys.length;
    } catch {
      // Ignore browser storage restrictions
    }
  }

  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    } catch {
      // Ignore service worker unregister errors
    }
  }

  const message = serverMessage
    ? serverMessage
    : "Browser cache cleared. Reloading the latest website files...";

  if (options?.reload !== false && typeof window !== "undefined") {
    const url = new URL(window.location.href);
    url.searchParams.set("_refresh", String(Date.now()));
    window.location.replace(url.toString());
  }

  return { serverPurged, browserCachesCleared, message };
}
