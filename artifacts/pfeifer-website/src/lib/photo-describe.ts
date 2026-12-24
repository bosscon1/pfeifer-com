/** Prompt and reply parsing for xAI photo descriptions. Keep in step with describe-photo.php. */
export const XAI_BASE_URL = "https://api.x.ai/v1";
export const XAI_DEFAULT_MODEL = "grok-4.7";

export const DESCRIBE_SYSTEM_PROMPT =
  'You write photo tags and alt text for Pfeifer Building Company, a builder in Georgia. Describe only what is clearly visible or stated by the user. Never guess a city, brand, wood species, or dimension. Return ONLY JSON with keys "feature" (2 to 4 plain words naming the standout visible detail) and "alt" (one natural sentence, 10 to 18 words, naming the project type, the visible detail, the city only if given, and Pfeifer Building Company).';

export function describeUserPrompt(opts: { style: string; city: string; feature: string }): string {
  return [
    `Project type: ${opts.style}.`,
    opts.city ? `City: ${opts.city}.` : "City: not given.",
    opts.feature ? `Detail stated by the user: ${opts.feature}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function parseDescription(raw: string): { feature: string; alt: string } {
  try {
    const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
    const parsed = JSON.parse(json) as { feature?: unknown; alt?: unknown };
    return {
      feature: typeof parsed.feature === "string" ? parsed.feature.trim().slice(0, 60) : "",
      alt: typeof parsed.alt === "string" ? parsed.alt.trim().slice(0, 200) : "",
    };
  } catch {
    return { feature: "", alt: "" };
  }
}
