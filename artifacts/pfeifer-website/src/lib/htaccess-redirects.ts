export type BuiltInRedirect = { from: string; to: string };

/** The 301 redirects written in the site's .htaccess file, in the order the server reads them. */
export function parseHtaccessRedirects(text: string): BuiltInRedirect[] {
  return text.split("\n").flatMap((line) => {
    const plain = line.match(/^Redirect 301 (\S+) (\S+)\s*$/);
    if (plain) return [{ from: plain[1]!, to: plain[2]! }];
    // Pattern rules such as ^tag/, shown as the address a visitor would type.
    const rule = line.match(/^RewriteRule \^(\S+) (\/\S*) \[[^\]]*R=301/);
    // Targets with "$1" are housekeeping rules such as adding a trailing slash.
    if (!rule || rule[2]!.includes("$")) return [];
    const from = rule[1]!.replace(/\\\./g, ".").replace(/\/\?\$$/, "/").replace(/\$$/, "");
    const anythingAfter = !rule[1]!.endsWith("$");
    return [{ from: `/${from}${anythingAfter ? "…" : ""}`, to: rule[2]! }];
  });
}
