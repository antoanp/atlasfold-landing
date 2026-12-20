"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CONSENT_OPEN_EVENT,
  readConsent,
  readConsentOnServer,
  subscribeConsent,
  writeConsent,
  type Consent,
} from "@/lib/consent";
import { localePath, paths } from "@/lib/paths";

export function CookieBanner() {
  const t = useTranslations("cookieConsent");
  const locale = useLocale();
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    readConsentOnServer,
  );
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  if (consent !== null && !reopened) return null;

  const choose = (value: Consent) => {
    writeConsent(value);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-gray-200 bg-card p-5 shadow-lg sm:flex-row sm:items-center">
        <p className="font-body text-sm leading-relaxed text-text-secondary">
          {t.rich("text", {
            policyLink: (chunks) => (
              <Link
                href={localePath(locale, paths.legal.cookie)}
                className="text-accent hover:underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="rounded-full border border-gray-300 px-5 py-2 font-body text-sm font-medium text-text-primary transition-colors hover:bg-page"
          >
            {t("decline")}
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="rounded-full bg-cta px-5 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-cta/90"
          >
            {t("accept")}
          </button>
        </div>
      </div>
    </div>
  );
}
