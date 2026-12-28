import { useEffect, useState } from "react";
import { PhotoGrid } from "@/components/photo-grid";
import { GALLERY_CATEGORIES } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbums } from "@/lib/php-bridge";
import { uniquePhotos } from "@/lib/unique-photos";

async function loadAllAlbums(): Promise<GalleryAlbum[]> {
  if (isLivePfeiferHost()) return Object.values((await phpLoadPublicGalleryAlbums()) ?? {});
  return Promise.all(
    GALLERY_CATEGORIES.map((c) => loadGalleryAlbum({ data: { category: c.id } })),
  );
}

/** "Tyrone", "tyrone " and "Tyrone, GA" are the same town. */
function townKey(city: string): string {
  return city.replace(/,\s*(GA|Georgia)\s*$/i, "").trim().toLowerCase();
}

/** Every gallery photo tagged with this city. Renders nothing when there are none. */
export function CityGallery({ city }: { city: string }) {
  const [photos, setPhotos] = useState<GalleryAlbum["photos"]>([]);

  useEffect(() => {
    let live = true;
    setPhotos([]);
    void loadAllAlbums()
      .then((albums) => {
        if (!live) return;
        const inTown = albums
          .flatMap((album) => album.photos)
          .filter((photo) => townKey(photo.city ?? "") === townKey(city));
        // Each category arrives sorted; merge them newest first too.
        inTown.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
        setPhotos(uniquePhotos(inTown));
      })
      .catch(() => {
        // Leave the section out if the gallery cannot be read.
      });
    return () => {
      live = false;
    };
  }, [city]);

  return (
    <PhotoGrid
      key={city}
      items={photos}
      layout="masonry"
      heading={`Projects in ${city}, GA`}
      lede={`Photos of Pfeifer Building Company work in ${city}.`}
    />
  );
}
