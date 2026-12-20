"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import {
  readConsent,
  readConsentOnServer,
  subscribeConsent,
} from "@/lib/consent";

/* Loads GA4 only after the visitor has accepted analytics cookies. */
export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    readConsentOnServer,
  );

  if (consent !== "granted") return null;

  return (
    <>
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'granted'
});
gtag('js', new Date());
gtag('config', '${measurementId}');`}
      </Script>
      <Script
        id="ga4-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
    </>
  );
}
