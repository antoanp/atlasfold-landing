/*
 * Cookie consent for Google Analytics 4 and Google Ads.
 * The visitor decides on analytics and advertising separately. Nothing loads
 * from Google before a choice allows it (Google Consent Mode "basic").
 */
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-R1MHTXENXH";
export const GOOGLE_ADS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "AW-18620758850";
/* Conversion action "Video audit form sent" in Google Ads. */
export const GOOGLE_ADS_LEAD_LABEL =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? "_E3wCJnustYdEML2iK9F";

/* False = no banner and no "Cookie settings" link: there is nothing to accept. */
export const HAS_OPTIONAL_COOKIES = Boolean(GA_MEASUREMENT_ID || GOOGLE_ADS_ID);

export const CONSENT_KEY = "af-cookie-consent";
export const CONSENT_EVENT = "af-consent-change";
export const CONSENT_OPEN_EVENT = "af-consent-open";

export type Decision = "granted" | "denied";
/* null = the visitor has not decided yet. */
export type Consent = {
  analytics: Decision | null;
  advertising: Decision | null;
};

const UNDECIDED: Consent = { analytics: null, advertising: null };

/* Holds the choice for this page view when the browser blocks storage. */
let unsavedChoice: string | null = null;

function toDecision(value: unknown): Decision | null {
  return value === "granted" || value === "denied" ? value : null;
}

/* The stored text, not an object: useSyncExternalStore needs a stable value. */
export function readStoredConsent(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY) ?? unsavedChoice;
  } catch {
    return unsavedChoice;
  }
}

export function parseConsent(stored: string | null): Consent {
  if (!stored) return UNDECIDED;
  /*
   * A plain word is a choice made when the banner asked about analytics only.
   * "denied" refused everything on offer. "granted" never covered advertising,
   * so that question is still open and the banner asks it.
   */
  if (stored === "denied") return { analytics: "denied", advertising: "denied" };
  if (stored === "granted") return { analytics: "granted", advertising: null };
  try {
    const value = JSON.parse(stored) as Partial<Record<keyof Consent, unknown>>;
    return {
      analytics: toDecision(value.analytics),
      advertising: toDecision(value.advertising),
    };
  } catch {
    return UNDECIDED;
  }
}

export function needsChoice(consent: Consent): boolean {
  return (
    (Boolean(GA_MEASUREMENT_ID) && consent.analytics === null) ||
    (Boolean(GOOGLE_ADS_ID) && consent.advertising === null)
  );
}

export function writeConsent(consent: Consent) {
  const stored = JSON.stringify(consent);
  unsavedChoice = stored;
  try {
    window.localStorage.setItem(CONSENT_KEY, stored);
  } catch {
    /* Storage blocked: the choice lasts for this page view only. */
  }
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
