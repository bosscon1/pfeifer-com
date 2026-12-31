import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { parseHtaccessRedirects } from "./htaccess-redirects.ts";

describe("built-in redirects list", () => {
  const text = readFileSync(new URL("../../public/.htaccess", import.meta.url), "utf8");
  const list = parseHtaccessRedirects(text);

  it("lists every 301 rule except https, www, other domains and trailing slash", () => {
    const rules = text.split("\n").filter((l) => /^(Redirect 301|RewriteRule .*R=301)/.test(l));
    assert.equal(list.length, rules.length - 4);
    assert.equal(list.length, 63);
    assert.deepEqual(list.find((r) => r.from === "/home/"), { from: "/home/", to: "/", pattern: false });
    assert.equal(list.find((r) => r.from === "/decks/")?.to, "/decks-by-pfeifer/");
  });

  it("checks admin changes before the built-in list", () => {
    assert.ok(text.indexOf("uploads/redirects") < text.indexOf("RewriteRule ^home("));
    // Apache would apply a Redirect line even when an admin change should win.
    assert.doesNotMatch(text, /^Redirect /m);
  });

  it("shows pattern rules as readable addresses", () => {
    const from = list.map((r) => r.from);
    assert.ok(from.includes("/tag/…"));
    assert.ok(from.includes("/category/news/"));
    assert.ok(from.includes("/wp-login.php"));
  });
});
