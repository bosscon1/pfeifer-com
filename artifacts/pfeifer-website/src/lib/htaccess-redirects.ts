export type BuiltInRedirect = {
  from: string;
  to: string;
  /** Covers every address that starts this way, so it cannot be edited in admin. */
  pattern: boolean;
};

/** The page redirects written in the site's .htaccess file, in the order the server reads them. */
export function parseHtaccessRedirects(text: string): BuiltInRedirect[] {
  return text.split("\n").flatMap((line) => {
    const rule = line.match(/^RewriteRule \^(\S+) (\/\S*) \[[^\]]*R=301/);
    // The trailing-slash rule is housekeeping, not a page redirect.
    if (!rule || rule[2] === "/$1/") return [];
    const source = rule[1]!;
    // "(?:/|$)(.*)$" means the address itself, with or without its slash, and anything below it.
    const from = source
      .replace(/\\\./g, ".")
      .replace(/\(\?:\/\|\$\)\(\.\*\)\$$/, "/")
      .replace(/\(\.\*\)\$$|\/\?\$$|\$$/, (end) => (end === "/?$" ? "/" : ""));
    const pattern = !source.endsWith("$");
    return [{ from: `/${from}${pattern ? "…" : ""}`, to: rule[2]!.replace(/\$1$/, ""), pattern }];
  });
}
