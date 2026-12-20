"use client";

import { useTranslations } from "next-intl";
import { openConsentSettings } from "@/lib/consent";

export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations("footer");
  return (
    <button type="button" onClick={openConsentSettings} className={className}>
      {t("links.cookieSettings")}
    </button>
  );
}
