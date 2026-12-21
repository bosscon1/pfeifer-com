import { Link } from "@tanstack/react-router";
import { useSiteContact } from "@/components/site-contact-provider";
import { CITIES, SERVICES, SITE } from "@/data/site";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  const contact = useSiteContact();
  return (
    <footer className="bg-charcoal pb-16 text-cream md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo compact />
          <p className="mt-4 text-sm leading-relaxed text-cream/75">
            {SITE.serviceArea}
          </p>
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-paper">
            Services
          </h2>
          <ul className="mt-3 space-y-2">
            {SERVICES.map((s) => (
              <li key={s.href}>
                <Link to={s.href} className="text-sm text-cream/80 no-underline hover:text-paper">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-paper">
            Service area
          </h2>
          <ul className="mt-3 space-y-2">
            {CITIES.map((c) => (
              <li key={c.href}>
                <Link to={c.href} className="text-sm text-cream/80 no-underline hover:text-paper">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/service-area/" className="text-sm text-cream/80 no-underline hover:text-paper">
                Service area
              </Link>
            </li>
            <li>
              <Link to="/about/" className="text-sm text-cream/80 no-underline hover:text-paper">
                About the company
              </Link>
            </li>
            <li>
              <Link to="/what-sets-pfeifer-apart/" className="text-sm text-cream/80 no-underline hover:text-paper">
                What sets Pfeifer apart
              </Link>
            </li>
            <li>
              <Link to="/frequently-asked-questions/" className="text-sm text-cream/80 no-underline hover:text-paper">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/employment/" className="text-sm text-cream/80 no-underline hover:text-paper">
                Employment
              </Link>
            </li>
            <li>
              <Link to="/blog/" className="text-sm text-cream/80 no-underline hover:text-paper">
                Blog
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-paper">
            Office
          </h2>
          <address className="mt-3 space-y-2 text-[13px] not-italic leading-relaxed text-cream/80">
            <p className="font-semibold text-paper">{SITE.legal}</p>
            <p>
              <a
                href={contact.mapsHref}
                className="no-underline hover:text-paper"
                target="_blank"
                rel="noreferrer"
              >
                {contact.addressLine}, {contact.cityLine}
              </a>
            </p>
            <p className="whitespace-nowrap">
              <a
                href={contact.phoneHref}
                className="font-semibold text-paper no-underline hover:underline"
              >
                {contact.phone}
              </a>
              <span aria-hidden="true" className="mx-1.5 text-cream/40">
                |
              </span>
              <a
                href={contact.emailHref}
                className="no-underline hover:text-paper hover:underline"
              >
                {contact.email}
              </a>
            </p>
            <p className="text-xs text-cream/70">{contact.hours}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-cream/55 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.legal}. All rights reserved.{" "}
            <Link to="/privacy-policy/" className="text-cream/65 no-underline hover:text-paper">
              Privacy Policy
            </Link>
            {" · "}
            <Link to="/terms-of-service/" className="text-cream/65 no-underline hover:text-paper">
              Terms of Service
            </Link>
            {" · "}
            <a href="/internal/fonts/" className="text-cream/40 no-underline hover:text-cream/70">
              Type reference
            </a>
          </p>
          <p>We use only the cookies your browser needs to load the page.</p>
        </div>
      </div>
    </footer>
  );
}
