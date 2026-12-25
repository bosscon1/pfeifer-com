// Before a static build, copy the FAQs edited in Site admin into the built-in
// list, so pages show current wording before the live list loads. On any failure the committed list is kept.
import { writeFileSync } from "node:fs";

const url = process.env.FAQ_SNAPSHOT_URL;
try {
  if (!url) throw new Error("FAQ_SNAPSHOT_URL is not set");
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  const body = await res.json();
  const valid =
    res.ok &&
    body.ok === true &&
    Array.isArray(body.faqs) &&
    body.faqs.every(
      (f) =>
        typeof f.question === "string" && typeof f.answer === "string" && Array.isArray(f.towns),
    );
  if (!valid) throw new Error(`Unexpected response (${res.status})`);
  writeFileSync(
    new URL("../src/data/faqs-seed.json", import.meta.url),
    `${JSON.stringify(body.faqs, null, 1)}\n`,
  );
  console.log(`Built-in FAQs updated: ${body.faqs.length}`);
} catch (error) {
  console.log(`::warning::Kept the committed FAQs. ${error.message}`);
}
