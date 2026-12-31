/** A camera or upload file name, or other leftover text, is not a description. */
export function readableAlt(text: string | undefined): string | undefined {
  const t = text?.trim();
  if (!t || t === "Article inline photo") return undefined;
  if (/^copy of |^img[-_ ]?\d|^\d{4}-\d\d-\d\d|\d{8}|\.(jpe?g|png|webp)$|_|</i.test(t)) return undefined;
  return t;
}
