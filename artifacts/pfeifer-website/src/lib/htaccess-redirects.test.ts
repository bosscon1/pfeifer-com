import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { parseHtaccessRedirects } from "./htaccess-redirects.ts";

describe("built-in redirects list", () => {
  const text = readFileSync(new URL("../../public/.htaccess", import.meta.url), "utf8");
  const list = parseHtaccessRedirects(text);

  it("lists every 301 rule except the https one", () => {
    const rules = text.split("\n").filter((l) => /^(Redirect 301|RewriteRule .*R=301)/.test(l));
    // HTTPS and trailing-slash housekeeping are not page redirects.
    assert.equal(list.length, rules.length - 2);
  });

  it("shows pattern rules as readable addresses", () => {
    const from = list.map((r) => r.from);
    assert.ok(from.includes("/tag/…"));
    assert.ok(from.includes("/category/news/"));
    assert.ok(from.includes("/wp-login.php"));
  });
});
