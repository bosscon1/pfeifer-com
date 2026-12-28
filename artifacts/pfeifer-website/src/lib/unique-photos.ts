type Photo = { date?: string; bytes?: number; width?: number; height?: number };

/**
 * Keep one copy of a picture that was uploaded to more than one gallery. Copies
 * share the file size, date and dimensions. Without a size, nothing is dropped.
 */
export function uniquePhotos<T extends Photo>(photos: T[]): T[] {
  const seen = new Set<string>();
  return photos.filter((photo) => {
    if (!photo.bytes) return true;
    const key = [photo.bytes, photo.date, photo.width, photo.height].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
