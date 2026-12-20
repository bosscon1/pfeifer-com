import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isLivePfeiferHost, phpLoadPublicSiteContact } from "@/lib/php-bridge";
import { defaultSiteContact, withDerivedContact, type SiteContact } from "@/lib/site-contact";
import { getPublicSiteContact } from "@/lib/site-contact.functions";

const SITE_CONTACT_UPDATED_EVENT = "pfeifer:site-contact-updated";

export function notifySiteContactUpdated(next: SiteContact): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<SiteContact>(SITE_CONTACT_UPDATED_EVENT, { detail: next }));
}

const SiteContactContext = createContext<SiteContact>(defaultSiteContact());

export function SiteContactProvider({
  initialContact,
  children,
}: {
  initialContact?: SiteContact;
  children: ReactNode;
}) {
  const [contact, setContact] = useState<SiteContact>(() => initialContact ?? defaultSiteContact());

  useEffect(() => {
    let active = true;
    const loader = isLivePfeiferHost()
      ? phpLoadPublicSiteContact().then((raw) => (raw ? withDerivedContact(raw) : null))
      : getPublicSiteContact().catch(() => null);

    void loader.then((loaded) => {
      if (active && loaded) {
        setContact(loaded);
      }
    });

    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<SiteContact>).detail;
      if (detail && typeof detail === "object" && typeof detail.email === "string") {
        setContact(detail);
      }
    };
    window.addEventListener(SITE_CONTACT_UPDATED_EVENT, onUpdated);
    return () => {
      active = false;
      window.removeEventListener(SITE_CONTACT_UPDATED_EVENT, onUpdated);
    };
  }, []);

  const value = useMemo(() => contact, [contact]);
  return <SiteContactContext.Provider value={value}>{children}</SiteContactContext.Provider>;
}

export function useSiteContact(): SiteContact {
  return useContext(SiteContactContext);
}
