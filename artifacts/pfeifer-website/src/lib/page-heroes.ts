import { useEffect, useState } from "react";
import { PAGE_HERO_SNAPSHOT } from "@/lib/hero-snapshot";
import { loadPageHeroes, type PageHeroMap, type PageHeroOverride } from "@/lib/page-heroes.functions";
import { isLivePfeiferHost, phpLoadPageHeroes } from "@/lib/php-bridge";

export const PAGE_HERO_UPDATED_EVENT = "pfeifer:page-hero-updated";

let cachedMap: PageHeroMap | null = null;
let inflight: Promise<PageHeroMap> | null = null;

export function normalizeHeroPath(pathname: string): string {
  const clean = pathname.split("#")[0]!.split("?")[0]!.trim().replace(/\/+/g, "/");
  if (!clean || clean === "/") return "/";
  return clean.endsWith("/") ? clean : `${clean}/`;
}

export function fetchPageHeroes(force = false): Promise<PageHeroMap> {
  if (!force && cachedMap) return Promise.resolve(cachedMap);
  if (!force && inflight) return inflight;
  inflight = (isLivePfeiferHost() ? phpLoadPageHeroes() : loadPageHeroes())
    .then((map) => {
      cachedMap = map;
      inflight = null;
      return map;
    })
    .catch(() => {
      inflight = null;
      return cachedMap ?? PAGE_HERO_SNAPSHOT;
    });
  return inflight;
}

export function notifyPageHeroUpdated(heroes?: PageHeroMap) {
  if (heroes) cachedMap = heroes;
  else cachedMap = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PAGE_HERO_UPDATED_EVENT, { detail: { heroes } }));
  }
}

export function usePageHeroOverride(pathname: string, enabled = true): PageHeroOverride | null {
  const key = normalizeHeroPath(pathname);
  const [map, setMap] = useState<PageHeroMap>(() => cachedMap ?? PAGE_HERO_SNAPSHOT);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void fetchPageHeroes().then((next) => {
      if (active) setMap(next);
    });
    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ heroes?: PageHeroMap }>).detail;
      if (detail?.heroes) {
        setMap(detail.heroes);
      } else {
        void fetchPageHeroes(true).then((next) => {
          if (active) setMap(next);
        });
      }
    };
    window.addEventListener(PAGE_HERO_UPDATED_EVENT, onUpdated);
    return () => {
      active = false;
      window.removeEventListener(PAGE_HERO_UPDATED_EVENT, onUpdated);
    };
  }, [enabled]);

  if (!enabled) return null;
  return map[key] ?? null;
}
