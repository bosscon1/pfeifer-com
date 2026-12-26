import { useEffect, useState } from "react";
import { GALLERY_CATEGORIES, galleryLabel } from "@/lib/gallery";
import { loadGalleryAlbum, type GalleryAlbum } from "@/lib/gallery.functions";
import { isLivePfeiferHost, phpLoadPublicGalleryAlbums } from "@/lib/php-bridge";
import { withBase } from "@/lib/preview-base";

export async function loadAllAlbums(): Promise<GalleryAlbum[]> {
  if (isLivePfeiferHost()) {
    const albums = await phpLoadPublicGalleryAlbums();
    if (!albums) throw new Error("Could not load the galleries.");
    return Object.values(albums);
  }
  return Promise.all(
    GALLERY_CATEGORIES.map((c) => loadGalleryAlbum({ data: { category: c.id } })),
  );
}

/** Every uploaded photo, one gallery at a time. Galleries without photos are left out. */
export function GalleryPhotoPicker({
  disabled,
  onPick,
}: {
  disabled: boolean;
  onPick: (photo: GalleryAlbum["photos"][number]) => void;
}) {
  const [albums, setAlbums] = useState<GalleryAlbum[] | null>(null);
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void loadAllAlbums()
      .then((all) => {
        if (!active) return;
        const filled = all.filter((a) => a.photos.length > 0);
        setAlbums(filled);
        setCategory(filled[0]?.category ?? "");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load the galleries.");
      });
    return () => {
      active = false;
    };
  }, []);

  const album = albums?.find((a) => a.category === category);

  return (
    <div>
      <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-muted">
        Or pick from uploaded photos
      </p>
      {error ? (
        <p className="mt-3 text-sm text-danger">{error}</p>
      ) : !albums ? (
        <p className="mt-3 text-sm text-muted">Loading gallery photos...</p>
      ) : albums.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No photos have been uploaded to a gallery yet.</p>
      ) : (
        <>
          <label className="mt-3 block text-xs font-semibold text-ink">
            Gallery
            <select
              className="mt-1 min-h-10 w-full border border-line bg-paper px-3 text-sm font-normal"
              value={category}
              disabled={disabled}
              onChange={(e) => setCategory(e.target.value)}
            >
              {albums.map((a) => (
                <option key={a.category} value={a.category}>
                  {galleryLabel(a.category)} ({a.photos.length})
                </option>
              ))}
            </select>
          </label>
          <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {album?.photos.map((photo) => (
              <button
                key={photo.name}
                type="button"
                disabled={disabled}
                onClick={() => onPick(photo)}
                className="overflow-hidden border-2 border-transparent transition-colors hover:border-pfeifer disabled:opacity-50"
              >
                <img
                  src={withBase(photo.src)}
                  alt={photo.alt}
                  loading="lazy"
                  className="aspect-4/3 w-full object-cover"
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
