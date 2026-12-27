import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { paths } from "@/lib/paths";

const PATH = paths.legal.privacy;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacyPage" });
  const baseUrl = process.env.BASE_URL ?? "https://atlasfold.com";

  return {
    title: t("metadataTitle"),
    description: t("metadataDesc"),
    alternates: {
      canonical: `${baseUrl}/${locale}/${PATH}`,
      languages: {
        bg: `${baseUrl}/bg/${PATH}`,
        en: `${baseUrl}/en/${PATH}`,
        "x-default": `${baseUrl}/bg/${PATH}`,
      },
    },
    openGraph: {
      title: t("metadataTitle"),
      description: t("metadataDesc"),
      url: `${baseUrl}/${locale}/${PATH}`,
      siteName: "Atlas Fold SEO",
      locale: locale === "bg" ? "bg_BG" : "en_US",
      type: "website",
      images: [
        {
          url: `${baseUrl}/images/og-image.png`,
          width: 1200,
          height: 630,
          alt: t("metadataTitle"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("metadataTitle"),
      description: t("metadataDesc"),
      images: [`${baseUrl}/images/og-image.png`],
    },
    robots: { index: true, follow: true },
  };
}

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacyPage" });

  const richTags = {
    highlight: (chunks: ReactNode) => (
      <strong className="text-text-primary">{chunks}</strong>
    ),
    italic: (chunks: ReactNode) => <em>{chunks}</em>,
    emailLink: (chunks: ReactNode) => (
      <a
        href="mailto:antoan@atlasfold.com"
        className="text-accent hover:underline"
      >
        {chunks}
      </a>
    ),
    phoneLink: (chunks: ReactNode) => (
      <a href="tel:0877268727" className="text-accent hover:underline">
        {chunks}
      </a>
    ),
    cpdpLink: (chunks: ReactNode) => (
      <a
        href="https://www.cpdp.bg"
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:underline"
      >
        {chunks}
      </a>
    ),
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-page">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          {/* Back link */}
          <Link
            href={`/${locale}`}
            className="mb-10 inline-flex items-center gap-1.5 font-body text-sm text-text-secondary transition-colors hover:text-text-primary"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            {t("backToHome")}
          </Link>

          <p className="mb-2 font-body text-sm text-text-secondary">
            {t("lastUpdated")}
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-text-primary">
            {t("title")}
          </h1>
          <p className="mt-4 font-body leading-relaxed text-text-secondary">
            {t("intro")}
          </p>

          <hr className="my-10 border-gray-200" />

          {/* 1 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section1.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section1.p1")}
            </p>
            <address className="mt-3 space-y-1 font-body not-italic leading-relaxed text-text-secondary">
              <p className="font-bold text-text-primary">
                {t("section1.addressName")}
              </p>
              <p>{t("section1.addressLocation")}</p>
              <p>{t.rich("section1.addressEmail", richTags)}</p>
              <p>{t.rich("section1.addressPhone", richTags)}</p>
            </address>
          </section>

          {/* 2 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section2.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section2.p1")}
            </p>
            <ul className="mt-4 space-y-2 font-body leading-relaxed text-text-secondary">
              {(t.raw("section2.items") as string[]).map((_, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 shrink-0 text-accent">▸</span>
                  <span>{t.rich(`section2.items.${i}`, richTags)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t("section2.p2")}
            </p>
          </section>

          {/* 3 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section3.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section3.p1")}
            </p>
            <ul className="mt-3 space-y-1 font-body leading-relaxed text-text-secondary">
              {t.raw("section3.items").map((item: string, i: number) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t("section3.p2")}
            </p>
          </section>

          {/* 4 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section4.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t.rich("section4.p1", richTags)}
            </p>
          </section>

          {/* 5 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section5.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t.rich("section5.p1", richTags)}
            </p>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t.rich("section5.p2", richTags)}
            </p>
          </section>

          {/* 6 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section6.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section6.p1")}
            </p>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t("section6.p2")}
            </p>
          </section>

          {/* 7 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section7.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section7.p1")}
            </p>
          </section>

          {/* 8 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section8.title")}
            </h2>
            <p className="mb-3 font-body leading-relaxed text-text-secondary">
              {t("section8.p1")}
            </p>
            <ul className="space-y-2 font-body leading-relaxed text-text-secondary">
              {(t.raw("section8.items") as string[]).map((_, i) => (
                <li key={i} className="flex gap-2">
                  <span>•</span>
                  <span>{t.rich(`section8.items.${i}`, richTags)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t.rich("section8.p2", richTags)}
            </p>
            <p className="mt-4 font-body leading-relaxed text-text-secondary">
              {t.rich("section8.p3", richTags)}
            </p>
          </section>

          {/* 9 */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-2xl font-bold text-text-primary">
              {t("section9.title")}
            </h2>
            <p className="font-body leading-relaxed text-text-secondary">
              {t("section9.p1")}
            </p>
          </section>

          <hr className="my-10 border-gray-200" />

          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 font-body text-sm text-text-secondary transition-colors hover:text-text-primary"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            {t("backToHome")}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
