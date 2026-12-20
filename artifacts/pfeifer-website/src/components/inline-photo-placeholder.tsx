import { ImageIcon } from "lucide-react";

export function InlinePhotoPlaceholder({
  label,
  reference,
  aspect = "4/3",
  className = "",
}: {
  label: string;
  reference?: string;
  aspect?: "4/3" | "16/9" | "1/1";
  className?: string;
}) {
  const aspectClass =
    aspect === "16/9"
      ? "aspect-video"
      : aspect === "1/1"
        ? "aspect-square"
        : "aspect-[4/3]";

  return (
    <figure
      className={`my-6 flex flex-col items-center justify-center border-2 border-dashed border-line bg-cream/70 px-6 py-8 text-center ${aspectClass} ${className}`}
    >
      <ImageIcon className="size-8 text-pfeifer/60" aria-hidden="true" />
      <figcaption className="mt-3 max-w-md">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-pfeifer">
          Photo Placeholder
        </p>
        <p className="mt-1 text-sm font-medium text-ink">{label}</p>
        {reference ? (
          <p className="mt-1 break-all font-mono text-[11px] text-muted">
            Original: {reference}
          </p>
        ) : null}
      </figcaption>
    </figure>
  );
}
