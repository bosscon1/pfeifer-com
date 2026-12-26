import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { CORE_SERVICES } from "@/data/site";
import { Logo } from "@/components/logo";
import { useSiteContact } from "@/components/site-contact-provider";

type NavLinkItem = {
  href: string;
  label: string;
  hash?: string;
  dividerBefore?: boolean;
  children?: NavLinkItem[];
};

const companyLinks: NavLinkItem[] = [
  { href: "/about/", label: "About us" },
  {
    href: "/category/suppliers/",
    label: "Suppliers",
    children: [{ href: "/decking-options/", label: "Decking options" }],
  },
  {
    href: "/service-area/",
    label: "Service area",
    children: [
      { href: "/peachtree-city-ga/", label: "Peachtree City, GA" },
      { href: "/tyrone-ga/", label: "Tyrone, GA" },
      { href: "/newnan-ga/", label: "Newnan, GA" },
      { href: "/senoia-ga/", label: "Senoia, GA" },
      { href: "/fayetteville-ga/", label: "Fayetteville, GA" },
      { href: "/brooks-ga/", label: "Brooks, GA" },
      { href: "/grantville-ga/", label: "Grantville, GA" },
      { href: "/service-area/", label: "Entire service area" },
    ],
  },
  { href: "/frequently-asked-questions/", label: "FAQs" },
  { href: "/employment/", label: "Employment" },
  { href: "/login/", label: "Staff admin sign in", dividerBefore: true },
];
// Same order as the Services menu; galleries without a Services entry come last.
const portfolioLinks: NavLinkItem[] = [
  { href: "/decks-by-pfeifer/", label: "Decks", hash: "gallery" },
  { href: "/home-addition-contractor/", label: "Home Additions", hash: "gallery" },
  { href: "/detached-garages/", label: "Detached Garages", hash: "gallery" },
  { href: "/covered-porches-by-pfeifer/", label: "Covered Porches", hash: "gallery" },
  { href: "/commercial-buildings/", label: "Commercial", hash: "gallery" },
  { href: "/kitchens/", label: "Kitchen Remodels", hash: "gallery" },
  { href: "/bathroom-remodels/", label: "Bathroom Remodels", hash: "gallery" },
  { href: "/basement-remodels/", label: "Basement Remodels", hash: "gallery" },
  { href: "/full-home-remodels/", label: "Full Home Remodels", hash: "gallery" },
  { href: "/outdoor-living/", label: "Outdoor Living", hash: "gallery" },
];

function Drop({
  label,
  items,
  open,
  onOpen,
  onClose,
}: {
  label: string;
  items: NavLinkItem[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const menuId = useId();
  const hovering = useRef(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        hovering.current = true;
        onOpen();
      }}
      onMouseLeave={() => {
        hovering.current = false;
        onClose();
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        className="inline-flex min-h-11 items-center gap-1 px-2 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-paper/90"
        onClick={() => {
          // Hover already opened it; a follow-up click must not toggle it shut.
          if (hovering.current && open) return;
          if (open) onClose();
          else onOpen();
        }}
      >
        {label}
        <ChevronDown className={`size-3.5 opacity-70 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={menuId}
        role="menu"
        className={`absolute left-0 top-full z-40 min-w-56 border border-line bg-paper py-2 shadow-lg ${
          open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        {items.map((item) => (
          <div
            key={item.href + (item.hash ? `#${item.hash}` : "") + item.label}
            className={`group/sub relative ${item.dividerBefore ? "mt-1 border-t border-line pt-1" : ""}`}
          >
            <Link
              to={item.href}
              hash={item.hash}
              role="menuitem"
              className="flex items-center justify-between gap-3 px-4 py-2 font-sans text-sm text-ink no-underline hover:bg-cream hover:text-pfeifer"
              onClick={onClose}
            >
              <span>{item.label}</span>
              {item.children?.length ? (
                <ChevronRight className="size-3.5 shrink-0 text-muted group-hover/sub:text-pfeifer" />
              ) : null}
            </Link>
            {item.children?.length ? (
              <div
                role="menu"
                className="pointer-events-none invisible absolute left-full top-0 z-50 -ml-px min-w-52 border border-line bg-paper py-2 opacity-0 shadow-lg transition-opacity group-hover/sub:pointer-events-auto group-hover/sub:visible group-hover/sub:opacity-100 group-focus-within/sub:pointer-events-auto group-focus-within/sub:visible group-focus-within/sub:opacity-100"
              >
                {item.children.map((child) => (
                  <Link
                    key={child.href + (child.hash ? `#${child.hash}` : "") + child.label}
                    to={child.href}
                    hash={child.hash}
                    role="menuitem"
                    className="block px-4 py-2 font-sans text-sm text-ink no-underline hover:bg-cream hover:text-pfeifer"
                    onClick={onClose}
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader({ hasAdminBar = false }: { hasAdminBar?: boolean } = {}) {
  const contact = useSiteContact();
  const { pathname, hash } = useLocation({ select: (l) => ({ pathname: l.pathname, hash: l.hash }) });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // Decks leads both menus; the rest keep their usual order.
  const serviceLinks = [...CORE_SERVICES]
    .sort((a, b) => Number(b.href === "/decks-by-pfeifer/") - Number(a.href === "/decks-by-pfeifer/"))
    .map((s) => ({ href: s.href, label: s.title }));
  const solid = scrolled || mobileOpen;

  useEffect(() => {
    setMobileOpen(false);
    setOpenDrop(null);
  }, [pathname, hash]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    const raf = window.requestAnimationFrame(onScroll);
    const t = window.setTimeout(onScroll, 150);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, [pathname, hash]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setOpenDrop(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function closeMenus() {
    setMobileOpen(false);
    setOpenDrop(null);
  }

  return (
    <header
      className={`fixed inset-x-0 z-50 text-paper motion-safe:transition-colors motion-safe:duration-200 ${
        hasAdminBar ? "top-11" : "top-0"
      } ${
        mobileOpen
          ? "bg-pfeifer/95 shadow-md backdrop-blur-sm"
          : scrolled
            ? "bg-pfeifer/75 shadow-md backdrop-blur-sm"
            : "bg-transparent drop-shadow-md"
      }`}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("a")) closeMenus();
      }}
    >
      <div
        className={`hidden md:grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200 motion-safe:ease-out ${
          scrolled ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        }`}
        aria-hidden={scrolled}
      >
        <div className={`overflow-hidden ${scrolled ? "pointer-events-none" : ""}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-1.5 text-xs sm:justify-end">
          <a
            href={contact.mapsHref}
            className="inline-flex min-h-8 items-center gap-1.5 text-paper/90 no-underline hover:text-paper"
            target="_blank"
            rel="noreferrer"
          >
            <MapPin className="size-3.5" />
            {contact.addressLine} {contact.cityLine}
          </a>
          <a
            href={contact.phoneHref}
            className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-paper no-underline"
          >
            <Phone className="size-3.5" />
            {contact.phone}
          </a>
          <a
            href={contact.emailHref}
            className="inline-flex min-h-8 items-center gap-1.5 text-paper/90 no-underline hover:text-paper"
          >
            <Mail className="size-3.5" />
            {contact.email}
          </a>
        </div>
        </div>
      </div>
      <div className={solid ? "border-b border-white/15" : ""}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
          <Logo scrolled={scrolled} />
          <nav className="hidden items-center lg:flex" aria-label="Primary">
            <Link
              to="/"
              className="px-2 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-paper/90 no-underline hover:text-paper"
            >
              Home
            </Link>
            <Drop
              label="Company"
              items={companyLinks}
              open={openDrop === "company"}
              onOpen={() => setOpenDrop("company")}
              onClose={() => setOpenDrop((v) => (v === "company" ? null : v))}
            />
            <Drop
              label="Services"
              items={serviceLinks}
              open={openDrop === "services"}
              onOpen={() => setOpenDrop("services")}
              onClose={() => setOpenDrop((v) => (v === "services" ? null : v))}
            />
            <Drop
              label="Portfolio"
              items={portfolioLinks}
              open={openDrop === "portfolio"}
              onOpen={() => setOpenDrop("portfolio")}
              onClose={() => setOpenDrop((v) => (v === "portfolio" ? null : v))}
            />
            <Link
              to="/blog/"
              className="px-2 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-paper/90 no-underline hover:text-paper"
            >
              Blog
            </Link>
            <Link
              to="/contact/"
              className="px-2 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-paper/90 no-underline hover:text-paper"
            >
              Get in touch
            </Link>
            <Link
              to="/contact/"
              className="ml-2 inline-flex min-h-11 items-center border border-paper px-4 font-sans text-[0.75rem] font-bold uppercase tracking-[0.14em] text-paper no-underline hover:bg-paper hover:text-pfeifer"
            >
              Get started
            </Link>
          </nav>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center text-paper lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-white/15 bg-pfeifer-dark px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              <Link
                to="/"
                className="min-h-11 px-2 py-2 font-sans text-sm font-semibold text-paper no-underline"
              >
                Home
              </Link>
              <p className="mt-2 px-2 font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sky-200">
                Company
              </p>
              {companyLinks.map((item) => (
                <div key={item.href + item.label}>
                  <Link
                    to={item.href}
                    className="block min-h-10 px-2 py-2 font-sans text-sm text-paper no-underline"
                  >
                    {item.label}
                  </Link>
                  {item.children?.length ? (
                    <div className="ml-3 border-l border-white/20 pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href + child.label}
                          to={child.href}
                          className="block min-h-9 py-1.5 font-sans text-sm text-paper/85 no-underline hover:text-paper"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
              <p className="mt-3 px-2 font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sky-200">
                Services
              </p>
              {serviceLinks.map((item) => (
                <Link
                  key={item.href + item.label}
                  to={item.href}
                  className="min-h-10 px-2 py-2 font-sans text-sm text-paper no-underline"
                >
                  {item.label}
                </Link>
              ))}
              <p className="mt-3 px-2 font-sans text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sky-200">
                Portfolio
              </p>
              {portfolioLinks.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  hash={item.hash}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-10 px-2 py-2 font-sans text-sm text-paper no-underline"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-3 border-t border-white/15 pt-2">
                <Link
                  to="/blog/"
                  className="block min-h-10 px-2 py-2 font-sans text-sm text-paper no-underline"
                >
                  Blog
                </Link>
                <Link
                  to="/contact/"
                  className="block min-h-10 px-2 py-2 font-sans text-sm text-paper no-underline"
                >
                  Get in touch
                </Link>
              </div>
              <Link
                to="/contact/"
                className="mt-3 inline-flex min-h-11 items-center justify-center bg-paper font-sans text-sm font-bold uppercase tracking-wide text-pfeifer no-underline"
              >
                Get started
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
