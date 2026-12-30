import { withBase } from "@/lib/preview-base";

export const IMAGE_WIDTHS = [480, 828, 1200, 1600] as const;

/** Only the live-site build has the server that makes smaller copies of uploads. */
const SERVER_SIZES = import.meta.env.VITE_PHP_CMS_ENABLED === "true";

/**
 * Address of the smaller WebP copy of a site picture, or null when there is none.
 * Pictures that come with the site are made ahead of time (scripts/make-image-sizes.sh);
 * uploads are made by the server the first time they are asked for.
 */
export function sizedUrl(src: string, width: (typeof IMAGE_WIDTHS)[number]): string | null {
  const [path = "", query] = src.split("?");
  if (!/^\/(uploads|images)\/[A-Za-z0-9_./-]+\.(jpe?g|png|webp)$/i.test(path)) return null;
  if (path === "/images/logo.png" || path.startsWith("/uploads/w/") || path.startsWith("/images/w/")) return null;
  const builtIn = path.match(/^\/images\/([^/]+)$/);
  if (!builtIn && !SERVER_SIZES) return null;
  const sized = builtIn ? `/images/w/${width}/${builtIn[1]}.webp` : `/uploads/w/${width}${path}.webp`;
  return withBase(query ? `${sized}?${query}` : sized);
}

/** `src`, `srcSet` and `sizes` for an <img>, keeping the original as the fallback. */
export function responsiveImage(src: string, sizes: string) {
  const set = IMAGE_WIDTHS.flatMap((width) => {
    const url = sizedUrl(src, width);
    return url ? [`${url} ${width}w`] : [];
  });
  return set.length
    ? { sizes, srcSet: set.join(", "), src: withBase(src) }
    : { src: withBase(src) };
}
