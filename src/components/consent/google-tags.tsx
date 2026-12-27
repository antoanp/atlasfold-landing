"use client";

import { useEffect } from "react";
import { useConsent } from "@/hooks/use-consent";
import { syncGoogleTags } from "@/lib/google-tag";

/* Loads Google Analytics and Google Ads only as far as the visitor allows. */
export function GoogleTags() {
  const consent = useConsent();
  useEffect(() => syncGoogleTags(consent), [consent]);
  return null;
}
