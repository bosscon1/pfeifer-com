/** Google Ads conversion actions, as shown in each action's event snippet. */
const FORM_SENT = "AW-17522854433/p505COqI59gdEKGUxqNB";

/**
 * Tell Google Ads that the estimate form was accepted. The Google tag itself is
 * added in Site admin, so without it (or with an ad blocker) this does nothing.
 */
export function trackFormSent() {
  window.gtag?.("event", "conversion", { send_to: FORM_SENT, value: 1.0, currency: "USD" });
}
