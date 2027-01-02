import { execSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
// @ts-expect-error JS plugin alongside the TS vite config
import { grokPwaPlugin } from "./scripts/grok-pwa-plugin.mjs";
// @ts-expect-error JS plugin alongside the TS vite config
import { appEnvPlugin } from "./scripts/app-env-plugin.mjs";
import { isMigrationFile } from "./scripts/migration-plan.mjs";

function hasGlobbedMigrations(root: string): boolean {
  try {
    return readdirSync(join(root, "migrations")).some(isMigrationFile);
  } catch {
    return false;
  }
}

function pgliteBootstrapPlugin(): Plugin {
  return {
    name: "app-builder:pglite-bootstrap",
    apply: "serve",
    async configureServer(server) {
      if (!hasGlobbedMigrations(server.config.root)) return;
      try {
        const mod = (await server.ssrLoadModule("/src/lib/db.ts")) as {
          ensureDbReady?: () => Promise<void>;
        };
        if (typeof mod.ensureDbReady === "function") {
          await mod.ensureDbReady();
        }
      } catch (err) {
        console.error("[app-builder] DB bootstrap failed:", err);
        throw err;
      }
    },
  };
}

function authPopupPlugin(): Plugin {
  return {
    name: "app-builder:auth-popup",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const rawUrl = req.url ?? "";
          const pathOnly = rawUrl.split("?", 1)[0] ?? "";
          if (pathOnly !== "/auth/popup") {
            next();
            return;
          }
          if ((req.method ?? "GET").toUpperCase() !== "GET") {
            res.statusCode = 405;
            res.setHeader("content-type", "text/plain; charset=utf-8");
            res.end("Method Not Allowed");
            return;
          }

          const host = String(
            req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost:8080",
          );
          const proto = String(
            req.headers["x-forwarded-proto"] ??
              ((req.socket as { encrypted?: boolean } | undefined)?.encrypted ? "https" : "http"),
          );
          const requestHeaders = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (value === undefined) continue;
            if (Array.isArray(value)) {
              for (const v of value) requestHeaders.append(key, v);
            } else {
              requestHeaders.set(key, value);
            }
          }
          if (!requestHeaders.has("host")) requestHeaders.set("host", host);

          const request = new Request(`${proto}://${host}${rawUrl}`, {
            method: "GET",
            headers: requestHeaders,
          });

          const mod = (await server.ssrLoadModule("/src/lib/auth/popup.server.ts")) as {
            handleAuthPopupRequest: (req: Request) => Promise<Response>;
          };
          const response = await mod.handleAuthPopupRequest(request);

          res.statusCode = response.status;
          const setCookies =
            typeof response.headers.getSetCookie === "function"
              ? response.headers.getSetCookie()
              : [];
          response.headers.forEach((value, key) => {
            if (key.toLowerCase() === "set-cookie") return;
            res.setHeader(key, value);
          });
          for (const cookie of setCookies) {
            res.appendHeader("set-cookie", cookie);
          }
          const body = Buffer.from(await response.arrayBuffer());
          res.end(body);
        } catch (err) {
          console.error("[app-builder] /auth/popup handler failed:", err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("content-type", "text/plain; charset=utf-8");
            res.end("auth popup failed");
          }
        }
      });
    },
  };
}

const githubPages = process.env.GITHUB_PAGES === "1";
const staticBuild = githubPages || process.env.STATIC_BUILD === "1";
const appPort = Number(process.env.PORT || 8080);
const appBasePath = process.env.BASE_PATH || "/";

function readGitBuildInfo() {
  const builtAt = new Date().toISOString();
  try {
    const raw = execSync("git log -1 --format=%h%x1f%cI%x1f%s", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const [sha = "", commitDate = "", subject = ""] = raw.split("\x1f");
    return { sha, commitDate: commitDate || builtAt, subject, builtAt };
  } catch {
    return { sha: "local", commitDate: builtAt, subject: "", builtAt };
  }
}

const buildInfo = readGitBuildInfo();

export default defineConfig(({ command, isPreview }) => ({
  base: githubPages ? "/pfeifer-com/" : appBasePath,
  define: {
    __PFEIFER_BUILD_SHA__: JSON.stringify(buildInfo.sha),
    __PFEIFER_BUILD_DATE__: JSON.stringify(buildInfo.commitDate),
    __PFEIFER_BUILD_SUBJECT__: JSON.stringify(buildInfo.subject),
    __PFEIFER_BUILT_AT__: JSON.stringify(buildInfo.builtAt),
  },
  server: {
    host: "0.0.0.0",
    port: appPort,
    strictPort: true,
    allowedHosts: true,
    watch: {
      // Staff photo admin writes/deletes under public/images. Watching those
      // files full-reloads the Grok preview mid-request and aborts the save.
      ignored: ["**/gallery.json", "**/public/images/**", "**/public/videos/**"],
    },
  },
  preview: {
    host: "0.0.0.0",
    port: appPort,
    strictPort: true,
    allowedHosts: true,
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    pgliteBootstrapPlugin(),
    authPopupPlugin(),
    appEnvPlugin(),
    grokPwaPlugin(),
    tailwindcss(),
    tanstackStart(
      staticBuild
        ? {
            prerender: {
              enabled: true,
              crawlLinks: true,
              autoSubfolderIndex: true,
            },
            pages: [
              { path: "/" },
              { path: "/about/" },
              { path: "/contact/" },
              { path: "/get-started/" },
              { path: "/decks-by-pfeifer/" },
              { path: "/grantville-ga/" },
              { path: "/financing/" },
              { path: "/frequently-asked-questions/" },
              { path: "/what-sets-pfeifer-apart/" },
              { path: "/terms-of-service/" },
              { path: "/privacy-policy/" },
              // Nothing links to the year archives, so the crawl cannot find them.
              { path: "/2025/" },
              { path: "/2026/" },
            ],
            // Only GitHub Pages needs an app shell; on SiteGround it would replace the home page.
            spa: { enabled: githubPages },
          }
        : {},
    ),
    ...(!staticBuild && (command === "build" || isPreview)
      ? [
          nitro({
            preset: "vercel",
            serverDir: "./server",
          }),
        ]
      : []),
    viteReact(),
  ],
}));
