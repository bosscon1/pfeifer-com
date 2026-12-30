import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import photoSnapshot from "@/data/inline-photos-seed.json";
import {
  INLINE_PHOTOS_UPDATED_EVENT,
  resolveInlinePhoto,
  type InlinePhotoManifest,
  type InlinePhotoSlotId,
  type ResolvedInlinePhoto,
} from "@/lib/inline-photos";
import { isLivePfeiferHost, phpLoadPublicInlinePhotos } from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

type InlinePhotosContextValue = {
  manifest: InlinePhotoManifest;
  setManifest: (next: InlinePhotoManifest) => void;
};

// Photos as chosen in Site admin when the site was built, so pre-built pages show
// them. The live list replaces this as soon as it loads.
const SNAPSHOT: InlinePhotoManifest =
  import.meta.env.VITE_PHP_CMS_ENABLED === "true" ? (photoSnapshot as unknown as InlinePhotoManifest) : {};

const InlinePhotosContext = createContext<InlinePhotosContextValue>({
  manifest: {},
  setManifest: () => {},
});

export function InlinePhotosProvider({
  initialManifest = {},
  children,
}: {
  initialManifest?: InlinePhotoManifest;
  children: ReactNode;
}) {
  const [manifest, setManifest] = useState<InlinePhotoManifest>(() => ({
    ...SNAPSHOT,
    ...initialManifest,
  }));

  useEffect(() => {
    // An empty list here means "nothing to add", not "remove every photo".
    if (Object.keys(initialManifest).length > 0) setManifest(initialManifest);
  }, [initialManifest]);

  useEffect(() => {
    let active = true;
    const loadStatic = fetch(withBase("/images/inline/manifest.json"), { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<InlinePhotoManifest>) : null))
      .catch(() => null);
    const loadLive = isLivePfeiferHost() ? phpLoadPublicInlinePhotos() : Promise.resolve(null);

    void Promise.all([loadStatic, loadLive]).then(([staticData, liveData]) => {
      if (!active) return;
      const merged: InlinePhotoManifest = {
        ...(staticData && typeof staticData === "object" && !Array.isArray(staticData)
          ? staticData
          : {}),
        ...(liveData && typeof liveData === "object" && !Array.isArray(liveData) ? liveData : {}),
      };
      // A successful live read wins even when empty, so removed photos stay removed.
      if (liveData || Object.keys(merged).length > 0) {
        setManifest(merged);
      }
    });

    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<InlinePhotoManifest>).detail;
      if (detail && typeof detail === "object") {
        setManifest(detail);
      }
    };
    window.addEventListener(INLINE_PHOTOS_UPDATED_EVENT, onUpdated);
    return () => {
      active = false;
      window.removeEventListener(INLINE_PHOTOS_UPDATED_EVENT, onUpdated);
    };
  }, []);

  const value = useMemo(() => ({ manifest, setManifest }), [manifest]);
  return <InlinePhotosContext.Provider value={value}>{children}</InlinePhotosContext.Provider>;
}

export function useInlinePhotosManifest(): InlinePhotoManifest {
  return useContext(InlinePhotosContext).manifest;
}

export function useSetInlinePhotosManifest(): (next: InlinePhotoManifest) => void {
  return useContext(InlinePhotosContext).setManifest;
}

export function useInlinePhoto(
  slotId: InlinePhotoSlotId | undefined,
  fallbackAlt?: string,
): ResolvedInlinePhoto | null {
  const manifest = useInlinePhotosManifest();
  return useMemo(
    () => resolveInlinePhoto(slotId, manifest, fallbackAlt),
    [slotId, manifest, fallbackAlt],
  );
}
