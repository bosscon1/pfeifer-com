// Writes public/llms.txt from the sitemap and the built pages' own titles.
// Run after `build:static`, then commit the file.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const decode = (s) =>
  s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const lines = urls.map((url) => {
  const path = new URL(url).pathname;
  const title = read(`dist/client${path}index.html`).match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) throw new Error(`No title for ${path}`);
  return `- [${decode(title)}](${url})`;
});
writeFileSync(
  new URL("public/llms.txt", root),
  `# Pfeifer Building Company

> Licensed general contractor based in Tyrone, Georgia, building since 1997. Home additions, detached garages, porches, decks, kitchen, bathroom and basement remodeling, and commercial construction in Fayette and Coweta Counties.

Office: 1415 Senoia Road, Suite B, Tyrone, GA 30290
Phone: 770-487-1380
Email: office@pfeiferbuild.com

## Pages

${lines.join("\n")}
`,
);
console.log(`llms.txt: ${lines.length} pages`);
