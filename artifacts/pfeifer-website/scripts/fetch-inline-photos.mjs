// Save the page photos chosen in Site admin, so pre-built pages can show them.
// Run before publishing and commit the result: SiteGround blocks GitHub from
// downloading it during the publish, and the committed copy is used instead.
import { writeFileSync } from "node:fs";

const url =
  process.env.PHOTO_SNAPSHOT_URL ??
  "https://pfeiferbuild.com/api/bridge/gallery-public.php?inline_photos=1";
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  const body = await res.json();
  const count = Object.keys(body.manifest ?? {}).length;
  if (!res.ok || body.ok !== true || count === 0) throw new Error(`Unexpected response (${res.status})`);
  writeFileSync(
    new URL("../src/data/inline-photos-seed.json", import.meta.url),
    `${JSON.stringify(body.manifest, null, 1)}\n`,
  );
  console.log(`Built-in page photos updated: ${count}`);
} catch (error) {
  console.log(`::warning::Kept the committed page photos. ${error.message}`);
  process.exitCode = 1;
}
