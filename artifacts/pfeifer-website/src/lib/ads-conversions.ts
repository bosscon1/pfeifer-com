/** Google Ads conversion actions, as shown in each action's event snippet. */
const FORM_SENT = "AW-17522854433/p505COqI59gdEKGUxqNB";
const PHONE_TAP = "AW-17522854433/M4oQCNDZ4tgdEKGUxqNB";

function send(sendTo: string) {
  window.gtag?.("event", "conversion", { send_to: sendTo, value: 1.0, currency: "USD" });
}

/**
 * Tell Google Ads that the estimate form was accepted. The Google tag itself is
 * added in Site admin, so without it (or with an ad blocker) this does nothing.
 */
export function trackFormSent() {
  send(FORM_SENT);
}

/** Count taps on any phone number link. Returns a function that stops counting. */
export function trackPhoneTaps(): () => void {
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element | null)?.closest?.('a[href^="tel:"]')) send(PHONE_TAP);
  };
  // Capture phase: still counted if something on the page stops the click from bubbling.
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
