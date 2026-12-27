"use client";

import { useEffect } from "react";
import { useConsent } from "@/hooks/use-consent";
import { reportLead } from "@/lib/google-tag";

/* Counts a sent form on the thank-you page, also when consent comes there. */
export function LeadSentTracker() {
  const consent = useConsent();
  useEffect(() => reportLead(consent), [consent]);
  return null;
}
