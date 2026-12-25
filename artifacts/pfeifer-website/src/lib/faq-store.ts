import { useEffect, useState } from "react";
import { BUILT_IN_FAQS, type Faq } from "@/lib/faq";
import { listPublicFaqs } from "@/lib/faq.functions";
import { isLivePfeiferHost, phpLoadPublicFaqs } from "@/lib/php-bridge";

let cached: Promise<Faq[] | null> | null = null;

/** Forget the fetched list after an admin edit. */
export function refreshFaqs() {
  cached = null;
}

function loadLive(): Promise<Faq[] | null> {
  cached ??= (isLivePfeiferHost() ? phpLoadPublicFaqs() : listPublicFaqs())
    .catch(() => null)
    .then((faqs) => {
      if (!faqs) cached = null;
      return faqs;
    });
  return cached;
}

/** Built-in FAQs render first (for search engines), then the live list. */
export function useFaqs(): Faq[] {
  const [faqs, setFaqs] = useState<Faq[]>(BUILT_IN_FAQS);
  useEffect(() => {
    let mounted = true;
    void loadLive().then((live) => {
      if (mounted && live) setFaqs(live);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return faqs;
}
