import { Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { useSiteContact } from "@/components/site-contact-provider";

export function MobileCtaBar() {
  const contact = useSiteContact();

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 shadow-[0_-4px_16px_rgba(15,23,42,0.12)] backdrop-blur-sm md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid grid-cols-2 divide-x divide-line">
        <a
          href={contact.phoneHref}
          className="inline-flex min-h-12 items-center justify-center gap-2 px-4 py-3 font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline active:bg-cream"
        >
          <Phone className="size-4 shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>
        <Link
          to="/contact/"
          className="inline-flex min-h-12 items-center justify-center bg-pfeifer px-4 py-3 font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline active:bg-pfeifer-dark"
        >
          Get a Quote
        </Link>
      </div>
    </div>
  );
}
