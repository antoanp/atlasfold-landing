import type { Metadata } from "next";
import { paths } from "@/lib/paths";
import {
  SeoLandingPage,
  buildSeoLandingMetadata,
} from "@/components/services/seo-landing-page";
import { setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

const PATH = paths.services.internetMarketing;
const NAMESPACE = "internetMarketingPage" as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildSeoLandingMetadata(locale, NAMESPACE, PATH);
}

export default async function InternetMarketingServicePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SeoLandingPage locale={locale} namespace={NAMESPACE} path={PATH} />;
}
