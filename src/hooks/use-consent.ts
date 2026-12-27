"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  parseConsent,
  readStoredConsent,
  subscribeConsent,
  type Consent,
} from "@/lib/consent";

/* Server render: no choice is known yet. */
const readOnServer = () => null;

export function useConsent(): Consent {
  const stored = useSyncExternalStore(
    subscribeConsent,
    readStoredConsent,
    readOnServer,
  );
  return useMemo(() => parseConsent(stored), [stored]);
}
