/*
 * Cookie consent for Google Analytics 4.
 * GA4 loads only after the visitor accepts (Google Consent Mode "basic"):
 * no Google Analytics request and no _ga cookie before "Accept".
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-R1MHTXENXH";

export const CONSENT_KEY = "af-cookie-consent";
export const CONSENT_EVENT = "af-consent-change";
export const CONSENT_OPEN_EVENT = "af-consent-open";

export type Consent = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;

export function readConsent(): Consent | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/* Server render: no choice is known yet. */
export function readConsentOnServer(): Consent | null {
  return null;
}

function deleteGaCookies() {
  const host = window.location.hostname.replace(/^www\./, "");
  document.cookie
    .split(";")
    .map((part) => part.trim().split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_"))
    .forEach((name) => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`;
      document.cookie = `${name}=; Max-Age=0; path=/`;
    });
}

export function writeConsent(value: Consent) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* Storage blocked: the choice lasts for this page view only. */
  }
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("consent", "update", { analytics_storage: value });
  if (value === "denied") deleteGaCookies();
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
