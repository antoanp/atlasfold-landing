import {
  GA_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  GOOGLE_ADS_LEAD_LABEL,
  type Consent,
} from "@/lib/consent";

type Gtag = (...args: unknown[]) => void;
type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
} & Record<`ga-disable-${string}`, boolean | undefined>;

let gtag: Gtag | null = null;
const configured = new Set<string>();

function allowed(consent: Consent) {
  return {
    analytics: Boolean(GA_MEASUREMENT_ID) && consent.analytics === "granted",
    advertising: Boolean(GOOGLE_ADS_ID) && consent.advertising === "granted",
  };
}

/* Loads Google's script. Called only after a choice allows at least one tag. */
function start(firstId: string, consentState: Record<string, string>): Gtag {
  const w = window as unknown as TagWindow;
  const layer = (w.dataLayer = w.dataLayer ?? []);
  const send: Gtag = function () {
    // Google's script reads the Arguments object, not an array.
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  w.gtag = send;
  send("consent", "default", consentState);
  send("js", new Date());

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${firstId}`;
  document.head.appendChild(script);
  return send;
}

function configure(id: string, options: Record<string, unknown>) {
  if (configured.has(id)) return;
  configured.add(id);
  gtag?.("config", id, options);
}

function deleteCookies(...prefixes: string[]) {
  const host = window.location.hostname.replace(/^www\./, "");
  document.cookie
    .split(";")
    .map((part) => part.trim().split("=")[0])
    .filter((name) => prefixes.some((prefix) => name.startsWith(prefix)))
    .forEach((name) => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`;
      document.cookie = `${name}=; Max-Age=0; path=/`;
    });
}

/* Brings Google Analytics and Google Ads in line with the visitor's choice. */
export function syncGoogleTags(consent: Consent) {
  const { analytics, advertising } = allowed(consent);

  if (gtag || analytics || advertising) {
    const ads = advertising ? "granted" : "denied";
    const consentState = {
      analytics_storage: analytics ? "granted" : "denied",
      ad_storage: ads,
      ad_user_data: ads,
      // Ads are measured, never personalised.
      ad_personalization: "denied",
    };
    if (gtag) {
      gtag("consent", "update", consentState);
    } else {
      gtag = start(analytics ? GA_MEASUREMENT_ID : GOOGLE_ADS_ID, consentState);
    }
    if (GA_MEASUREMENT_ID) {
      (window as unknown as TagWindow)[`ga-disable-${GA_MEASUREMENT_ID}`] =
        !analytics;
    }
    if (analytics) {
      configure(GA_MEASUREMENT_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    }
    if (advertising) configure(GOOGLE_ADS_ID, {});
  }

  if (consent.analytics === "denied") deleteCookies("_ga");
  if (consent.advertising === "denied") deleteCookies("_gcl_", "_gac_");
}

/*
 * One sent form = one lead. The marker lives in memory only: opening or
 * refreshing the thank-you page without sending the form counts nothing.
 */
let lead: { id: string; analytics: boolean; advertising: boolean } | null =
  null;

export function markLeadSent() {
  // Not crypto.randomUUID: older browsers lack it, and an error here would
  // break the page right after the form was sent.
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  lead = { id, analytics: false, advertising: false };
}

/* Safe to call again: each tag gets the lead once, when its consent allows it. */
export function reportLead(consent: Consent) {
  if (!lead) return;
  const { analytics, advertising } = allowed(consent);
  if (!analytics && !advertising) return;
  syncGoogleTags(consent);

  // send_to keeps each event with its own tag. No form data is sent.
  if (analytics && !lead.analytics) {
    lead.analytics = true;
    gtag?.("event", "generate_lead", {
      send_to: GA_MEASUREMENT_ID,
      form_name: "video_audit",
    });
  }
  if (advertising && GOOGLE_ADS_LEAD_LABEL && !lead.advertising) {
    lead.advertising = true;
    gtag?.("event", "conversion", {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
      transaction_id: lead.id,
    });
  }
}
