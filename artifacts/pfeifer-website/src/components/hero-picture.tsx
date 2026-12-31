import type { CSSProperties } from "react";
import { responsiveImage, sizedUrl } from "@/lib/responsive-image";

/** The big picture at the top of a page. Phones get one small copy of it. */
export function HeroPicture({ src, alt, style }: { src: string; alt: string; style?: CSSProperties }) {
  const phone = sizedUrl(src, 828);
  const image = responsiveImage(src, "100vw");
  return (
    <picture>
      {phone ? <source media="(max-width: 767px)" srcSet={phone} /> : null}
      {/* srcSet and sizes come before src so the browser never starts on the original. */}
      <img
        sizes={image.sizes}
        srcSet={image.srcSet}
        src={image.src}
        alt={alt}
        width={1600}
        height={900}
        fetchPriority="high"
        style={style}
        className="absolute inset-0 size-full object-cover"
      />
    </picture>
  );
}
