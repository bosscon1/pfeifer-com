export type SiteAnalyticsConfig = {
  gaMeasurementId: string;
  gtmId: string;
  siteVerification: string;
  siteKitSnippet: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

export function defaultSiteAnalytics(): SiteAnalyticsConfig {
  return {
    gaMeasurementId: "",
    gtmId: "",
    siteVerification: "",
    siteKitSnippet: "",
    updatedAt: null,
    updatedBy: null,
  };
}

export const ANALYTICS_UPDATED_EVENT = "pfeifer:analytics-updated";

export function notifyAnalyticsUpdated(next: SiteAnalyticsConfig): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<SiteAnalyticsConfig>(ANALYTICS_UPDATED_EVENT, { detail: next }));
}
