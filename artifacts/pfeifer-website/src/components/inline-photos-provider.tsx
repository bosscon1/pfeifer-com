import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  INLINE_PHOTOS_UPDATED_EVENT,
  resolveInlinePhoto,
  type InlinePhotoManifest,
  type InlinePhotoSlotId,
  type ResolvedInlinePhoto,
} from "@/lib/inline-photos";
import { withBase } from "@/lib/preview-base";

type InlinePhotosContextValue = {
  manifest: InlinePhotoManifest;
  setManifest: (next: InlinePhotoManifest) => void;
};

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
  const [manifest, setManifest] = useState<InlinePhotoManifest>(initialManifest);

  useEffect(() => {
    setManifest(initialManifest);
  }, [initialManifest]);

  useEffect(() => {
    let active = true;
    void fetch(withBase("/images/inline/manifest.json"), { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<InlinePhotoManifest>) : null))
      .then((data) => {
        if (active && data && typeof data === "object" && !Array.isArray(data)) {
          setManifest(data);
        }
      })
      .catch(() => {
        /* keep initial manifest */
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
