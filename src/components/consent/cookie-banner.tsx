"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useConsent } from "@/hooks/use-consent";
import {
  CONSENT_OPEN_EVENT,
  GA_MEASUREMENT_ID,
  GOOGLE_ADS_ID,
  needsChoice,
  parseConsent,
  readStoredConsent,
  writeConsent,
  type Consent,
} from "@/lib/consent";
import { localePath, paths } from "@/lib/paths";

type Category = keyof Consent;
type Draft = Record<Category, boolean>;

const CATEGORIES = [
  ...(GA_MEASUREMENT_ID ? (["analytics"] as const) : []),
  ...(GOOGLE_ADS_ID ? (["advertising"] as const) : []),
];

const outlineButton =
  "rounded-full border border-gray-300 px-5 py-2 font-body text-sm font-medium text-text-primary transition-colors hover:bg-page";
const solidButton =
  "rounded-full bg-cta px-5 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-cta/90";

/* Boxes start unticked unless the visitor has already accepted them. */
function currentDraft(): Draft {
  const consent = parseConsent(readStoredConsent());
  return {
    analytics: consent.analytics === "granted",
    advertising: consent.advertising === "granted",
  };
}

export function CookieBanner() {
  const t = useTranslations("cookieConsent");
  const locale = useLocale();
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  // null = the short view; otherwise the boxes are open.
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    const open = () => {
      setDraft(currentDraft());
      setReopened(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  if (!needsChoice(consent) && !reopened) return null;

  const save = (choice: Draft) => {
    // A category that is not offered keeps its value: it was never asked.
    const next = { ...consent };
    for (const category of CATEGORIES) {
      next[category] = choice[category] ? "granted" : "denied";
    }
    writeConsent(next);
    setDraft(null);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("label")}
      className="fixed inset-x-0 bottom-0 z-50 p-4"
    >
      <div className="mx-auto flex max-h-[calc(100vh-2rem)] max-w-3xl flex-col gap-4 overflow-y-auto rounded-2xl border border-gray-200 bg-card p-5 shadow-lg">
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

        {draft && (
          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">{t("choose")}</legend>
            {CATEGORIES.map((category) => (
              <label key={category} className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={draft[category]}
                  onChange={(event) =>
                    setDraft({ ...draft, [category]: event.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                />
                <span className="font-body text-sm leading-relaxed text-text-secondary">
                  <span className="font-medium text-text-primary">
                    {t(`categories.${category}.title`)}
                  </span>{" "}
                  - {t(`categories.${category}.description`)}
                </span>
              </label>
            ))}
          </fieldset>
        )}

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => save({ analytics: false, advertising: false })}
            className={outlineButton}
          >
            {t("declineAll")}
          </button>
          {draft ? (
            <button
              type="button"
              onClick={() => save(draft)}
              className={outlineButton}
            >
              {t("save")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDraft(currentDraft())}
              className={outlineButton}
            >
              {t("choose")}
            </button>
          )}
          <button
            type="button"
            onClick={() => save({ analytics: true, advertising: true })}
            className={solidButton}
          >
            {t("acceptAll")}
          </button>
        </div>
      </div>
    </div>
  );
}
