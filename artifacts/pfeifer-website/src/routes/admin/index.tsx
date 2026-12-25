import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { LiveSetupNotice } from "@/components/live-setup-notice";
import { useSiteContact } from "@/components/site-contact-provider";
import { SITE } from "@/data/site";
import { BUILD_INFO, formatBuildDate } from "@/lib/build-info";
import { clearSiteAndBrowserCache } from "@/lib/clear-cache";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Site admin | Pfeifer Building Company" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminHome,
});

function AdminHome() {
  const contact = useSiteContact();
  const isEmailOverridden = contact.email.toLowerCase() !== SITE.email.toLowerCase();
  const [clearingCache, setClearingCache] = useState(false);

  return (
    <AdminShell title="Office dashboard">
      <div className="max-w-2xl">
        <LiveSetupNotice />
      </div>
      <p className="mt-6 max-w-2xl text-muted">
        Change the listed office details here. Reviews, homepage lines, and team photos will be
        added next. The public WordPress site is not affected until you say it is time to cut over.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          to="/admin/contact/"
          className="border border-line bg-paper p-5 no-underline hover:border-pfeifer"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Ready
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Contact and office</h2>
          <p className="mt-2 text-sm text-muted">
            Phone, admin email (site displays &amp; form recipient), address, hours, and service
            area.
          </p>
          <p
            className={`mt-3 inline-block border px-2 py-0.5 font-mono text-xs ${
              isEmailOverridden
                ? "border-amber-300 bg-amber-50 text-amber-900"
                : "border-line bg-cream/60 text-ink"
            }`}
          >
            Active email: {contact.email}
          </p>
        </Link>
        <Link
          to="/admin/redirects/"
          className="border border-line bg-paper p-5 no-underline hover:border-pfeifer"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Ready
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">404s and redirects</h2>
          <p className="mt-2 text-sm text-muted">
            Find missing old URLs, pick a live page, and publish a 301.
          </p>
        </Link>
        <Link
          to="/admin/faqs/"
          className="border border-line bg-paper p-5 no-underline hover:border-pfeifer"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Ready
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">FAQs</h2>
          <p className="mt-2 text-sm text-muted">
            Add, edit, and reorder the questions for the company and each service.
          </p>
        </Link>
        <Link
          to="/admin/photos/"
          className="border border-line bg-paper p-5 no-underline hover:border-pfeifer"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Ready
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Photo galleries &amp; page photos</h2>
          <p className="mt-2 text-sm text-muted">
            Manage service galleries and swap inline placeholder photos for team portraits, city
            pages, and project highlights.
          </p>
        </Link>
        <Link
          to="/admin/errors/"
          className="border border-line bg-paper p-5 no-underline hover:border-pfeifer"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
            Ready
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Error log</h2>
          <p className="mt-2 text-sm text-muted">
            View recent browser and server errors and copy a formatted report to share for
            troubleshooting.
          </p>
        </Link>
        <div className="flex flex-col justify-between border border-line bg-paper p-5">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-pfeifer">
              Ready
            </p>
            <h2 className="mt-2 font-display text-2xl text-ink">Site &amp; browser cache</h2>
            <p className="mt-2 text-sm text-muted">
              Purge SiteGround Dynamic Cache and browser caches after a deploy so you immediately
              see the latest website files.
            </p>
            <p className="mt-3 text-xs text-muted">
              Latest push: <strong className="font-semibold text-ink">{BUILD_INFO.sha}</strong> ·{" "}
              {formatBuildDate(BUILD_INFO.commitDate)}
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              disabled={clearingCache}
              onClick={() => {
                setClearingCache(true);
                void clearSiteAndBrowserCache().finally(() => setClearingCache(false));
              }}
              className="inline-flex min-h-10 items-center gap-2 bg-pfeifer px-4 font-sans text-xs font-bold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-pfeifer-dark disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${clearingCache ? "animate-spin" : ""}`} />
              <span>{clearingCache ? "Clearing cache..." : "Clear cache & reload"}</span>
            </button>
          </div>
        </div>
        <div className="border border-line bg-paper p-5 opacity-70">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Next
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Reviews</h2>
          <p className="mt-2 text-sm text-muted">Edit the static 5-star quotes by hand.</p>
        </div>
        <div className="border border-line bg-paper p-5 opacity-70">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Next
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Homepage and banner</h2>
          <p className="mt-2 text-sm text-muted">Office-closed notice and hero lines.</p>
        </div>
        <div className="border border-line bg-paper p-5 opacity-70">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            Next
          </p>
          <h2 className="mt-2 font-display text-2xl text-ink">Team</h2>
          <p className="mt-2 text-sm text-muted">Names, roles, and later headshots.</p>
        </div>
      </div>
    </AdminShell>
  );
}
