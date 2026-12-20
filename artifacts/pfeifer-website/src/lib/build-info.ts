declare const __PFEIFER_BUILD_SHA__: string;
declare const __PFEIFER_BUILD_DATE__: string;
declare const __PFEIFER_BUILD_SUBJECT__: string;
declare const __PFEIFER_BUILT_AT__: string;

export const BUILD_INFO = {
  sha: typeof __PFEIFER_BUILD_SHA__ === "string" && __PFEIFER_BUILD_SHA__ ? __PFEIFER_BUILD_SHA__ : "dev",
  commitDate: typeof __PFEIFER_BUILD_DATE__ === "string" ? __PFEIFER_BUILD_DATE__ : "",
  subject: typeof __PFEIFER_BUILD_SUBJECT__ === "string" ? __PFEIFER_BUILD_SUBJECT__ : "",
  builtAt: typeof __PFEIFER_BUILT_AT__ === "string" ? __PFEIFER_BUILT_AT__ : "",
};

export function formatBuildDate(iso: string): string {
  if (!iso) return "Unknown date";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}
