import { useEffect } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts, isRedirect, redirect } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { AdminToastHost } from "@/components/admin-toast-host";
import { SessionEndedNotice } from "@/components/session-ended-notice";
import { GoogleAnalyticsHost } from "@/components/google-analytics-host";
import { InlinePhotosProvider } from "@/components/inline-photos-provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SiteContactProvider } from "@/components/site-contact-provider";
import { SiteLayout } from "@/components/site-layout";
import { installErrorLogListeners } from "@/lib/error-log";
import { loadInlinePhotoManifest } from "@/lib/inline-photos.functions";
import { lookupPublishedRedirect } from "@/lib/url-redirects.functions";
import { NotFoundPage } from "@/components/not-found-page";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  loader: async () => {
    try {
      const inlinePhotos = await loadInlinePhotoManifest();
      return { inlinePhotos };
    } catch {
      return { inlinePhotos: {} };
    }
  },
  beforeLoad: async ({ location }) => {
    const path = location.pathname;
    if (path === "/get-started" || path === "/get-started/") {
      throw redirect({ to: "/contact/", statusCode: 301 });
    }
    if (path.startsWith("/admin") || path.startsWith("/login") || path.startsWith("/api")) return;
    try {
      const dest = await lookupPublishedRedirect({ data: { path } });
      if (dest && dest !== path) {
        throw redirect({ to: dest as "/", statusCode: 301 });
      }
    } catch (err) {
      if (isRedirect(err)) throw err;
    }
  },
  notFoundComponent: NotFoundPage,
  head: () => ({
    meta: [
      // Only the live-site build may appear in search results; test copies stay hidden.
      ...(import.meta.env.VITE_ALLOW_INDEXING === "true"
        ? []
        : [{ name: "robots", content: "noindex, nofollow" }]),
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Pfeifer Building Company" },
      { name: "theme-color", content: "#004AAD" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  const { inlinePhotos } = Route.useLoaderData();
  useEffect(() => installErrorLogListeners(), []);
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <SiteContactProvider>
            <InlinePhotosProvider initialManifest={inlinePhotos}>
              <SiteLayout>
                <Outlet />
              </SiteLayout>
              <GoogleAnalyticsHost />
              <AdminToastHost />
              <SessionEndedNotice />
            </InlinePhotosProvider>
          </SiteContactProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
