import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LeadSentTracker } from "@/components/lead-capture/lead-sent-tracker";
import { paths } from "@/lib/paths";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "thankYouPage" });
  const baseUrl = process.env.BASE_URL ?? "https://atlasfold.com";

  return {
    title: t("metadataTitle"),
    description: t("body"),
    alternates: { canonical: `${baseUrl}/${locale}/${paths.pages.thankYou}` },
    robots: { index: false, follow: true },
  };
}

export default async function ThankYouPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "thankYouPage" });
  const footerT = await getTranslations({ locale, namespace: "footer" });

  return (
    <>
      <Navbar />
      <main className="flex min-h-[70vh] items-center bg-page">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-2xl text-success"
          >
            ✓
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-text-primary">
            {t("title")}
          </h1>
          <p className="mt-4 font-body text-lg leading-relaxed text-text-secondary">
            {t("body")}
          </p>
          <p className="mt-4 font-body text-base leading-relaxed text-text-secondary">
            {t.rich("help", {
              phoneLink: (chunks) => (
                <a
                  href={`tel:${footerT("nap.phone").replace(/\s/g, "")}`}
                  className="text-accent hover:underline"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <Link
            href={`/${locale}`}
            className="mt-8 inline-flex items-center rounded-full bg-cta px-8 py-3 font-body text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t("backToHome")}
          </Link>
        </div>
      </main>
      <Footer />
      <LeadSentTracker />
    </>
  );
}
