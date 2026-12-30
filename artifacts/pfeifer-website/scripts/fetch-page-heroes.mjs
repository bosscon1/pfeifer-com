// Save which picture heads each page, as chosen in Site admin, so pre-built pages
// start with the right one instead of downloading two. Run before publishing and
// commit the result (see fetch-inline-photos.mjs for why).
import { writeFileSync } from "node:fs";

const base = process.env.HERO_SNAPSHOT_URL ?? "https://pfeiferbuild.com/api/bridge/gallery-public.php";
async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  const body = await res.json();
  if (!res.ok || body.ok !== true) throw new Error(`Unexpected response (${res.status})`);
  return body;
}
try {
  const { heroes } = await get(`${base}?page_heroes=1`);
  const { albums } = await get(base);
  if (!Object.keys(heroes ?? {}).length || !Object.keys(albums ?? {}).length) throw new Error("Empty response");
  // Only what is needed to draw the header; descriptions arrive with the live data.
  const pages = Object.fromEntries(
    Object.entries(heroes).map(([path, { alt, ai, ...hero }]) => [path, hero]),
  );
  const galleries = Object.fromEntries(
    Object.entries(albums).map(([id, a]) => [
      id,
      { featuredUrl: a.featuredUrl, overlay: a.overlay, videoUrl: a.videoUrl },
    ]),
  );
  writeFileSync(
    new URL("../src/data/heroes-seed.json", import.meta.url),
    `${JSON.stringify({ pages, galleries }, null, 1)}\n`,
  );
  console.log("Built-in page headers updated.");
} catch (error) {
  console.log(`::warning::Kept the committed page headers. ${error.message}`);
  process.exitCode = 1;
}
