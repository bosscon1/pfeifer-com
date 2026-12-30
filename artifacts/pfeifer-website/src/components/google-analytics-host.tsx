import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { trackPhoneTaps } from "@/lib/ads-conversions";
import {
  ANALYTICS_UPDATED_EVENT,
  defaultSiteAnalytics,
  type SiteAnalyticsConfig,
} from "@/lib/analytics";
import { getPublicSiteAnalytics } from "@/lib/analytics.functions";
import { isLivePfeiferHost, phpLoadSiteAnalytics } from "@/lib/php-bridge";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function isAdminPath(pathname: string): boolean {
  return pathname.startsWith("/admin") || pathname.startsWith("/login");
}

export function GoogleAnalyticsHost() {
  const { pathname } = useLocation({ select: (l) => ({ pathname: l.pathname }) });
  const [config, setConfig] = useState<SiteAnalyticsConfig>(defaultSiteAnalytics);
  const initializedGaRef = useRef<string>("");
  const initializedGtmRef = useRef<string>("");
  const lastTrackedPathRef = useRef<string>("");

  useEffect(() => {
    let active = true;
    const loader = isLivePfeiferHost()
      ? phpLoadSiteAnalytics()
      : getPublicSiteAnalytics().catch(() => null);
    void loader.then((loaded) => {
      if (active && loaded) setConfig(loaded);
    });

    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<SiteAnalyticsConfig>).detail;
      if (detail && typeof detail === "object") setConfig(detail);
    };
    window.addEventListener(ANALYTICS_UPDATED_EVENT, onUpdated);
    return () => {
      active = false;
      window.removeEventListener(ANALYTICS_UPDATED_EVENT, onUpdated);
    };
  }, []);

  useEffect(() => trackPhoneTaps(), []);

  // Inject Google site verification meta tag (applies on root + public routes)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const selector = 'meta[data-pfeifer-google-verify="1"]';
    document.querySelectorAll(selector).forEach((el) => el.remove());
    const token = config.siteVerification.trim();
    if (!token) return;
    const meta = document.createElement("meta");
    meta.name = "google-site-verification";
    meta.content = token;
    meta.setAttribute("data-pfeifer-google-verify", "1");
    document.head.appendChild(meta);
  }, [config.siteVerification]);

  // Inject Google Analytics 4 (gtag.js) on public pages
  useEffect(() => {
    if (typeof window === "undefined" || isAdminPath(pathname)) return;
    const gaId = config.gaMeasurementId.trim();
    if (!gaId) return;

    if (initializedGaRef.current !== gaId) {
      initializedGaRef.current = gaId;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", gaId, { send_page_view: false });

      if (!document.querySelector(`script[data-pfeifer-ga="${gaId}"]`)) {
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
        script.setAttribute("data-pfeifer-ga", gaId);
        document.head.appendChild(script);
      }
    }

    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      window.gtag?.("event", "page_view", {
        page_path: pathname,
        page_location: window.location.href,
        page_title: document.title,
      });
    }
  }, [config.gaMeasurementId, pathname]);

  // Inject Google Tag Manager on public pages
  useEffect(() => {
    if (typeof window === "undefined" || isAdminPath(pathname)) return;
    const gtmId = config.gtmId.trim();
    if (!gtmId || initializedGtmRef.current === gtmId) return;
    initializedGtmRef.current = gtmId;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    if (!document.querySelector(`script[data-pfeifer-gtm="${gtmId}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
      script.setAttribute("data-pfeifer-gtm", gtmId);
      document.head.appendChild(script);
    }
  }, [config.gtmId, pathname]);

  // Inject custom Google Site Kit <head> snippet on public pages
  useEffect(() => {
    if (typeof document === "undefined" || isAdminPath(pathname)) return;
    const snippet = config.siteKitSnippet.trim();
    document.querySelectorAll('[data-pfeifer-site-kit="1"]').forEach((el) => el.remove());
    if (!snippet) return;

    const template = document.createElement("template");
    template.innerHTML = snippet;
    const nodes = Array.from(template.content.children);
    for (const node of nodes) {
      const tag = node.tagName.toLowerCase();
      if (tag === "script") {
        const src = node.getAttribute("src");
        const script = document.createElement("script");
        for (const attr of Array.from(node.attributes)) {
          script.setAttribute(attr.name, attr.value);
        }
        if (!src && node.textContent) {
          script.textContent = node.textContent;
        }
        script.setAttribute("data-pfeifer-site-kit", "1");
        document.head.appendChild(script);
      } else if (tag === "meta" || tag === "link") {
        const clone = node.cloneNode(true) as HTMLElement;
        clone.setAttribute("data-pfeifer-site-kit", "1");
        document.head.appendChild(clone);
      }
    }
  }, [config.siteKitSnippet, pathname]);

  return null;
}
