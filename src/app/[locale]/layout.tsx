import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { NextIntlClientProvider, useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LanguageLink } from "@/components/language-link";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site-url";
import "../globals.css";

const archivo = Archivo({
  axes: ["wdth"],
  subsets: ["latin"],
  variable: "--font-archivo",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Site");
  return {
    metadataBase: siteUrl,
    title: { default: t("name"), template: `%s | ${t("name")}` },
    description: t("description"),
  };
}

export default function Layout({ children }: LayoutProps<"/[locale]">) {
  const t = useTranslations("Site");
  return (
    <html lang={useLocale()} className={archivo.variable}>
      <body className="flex min-h-dvh flex-col">
        {/* Links need the language in the browser. The texts stay on the server. */}
        <NextIntlClientProvider messages={null}>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-ink focus:p-4 focus:text-paper"
          >
            {t("skip")}
          </a>
          <header className="gutter flex items-center justify-between gap-4 py-3">
            <Link
              href="/"
              className="py-2 text-lg leading-tight font-extrabold font-stretch-[112%] sm:text-xl"
            >
              {t("name")}
            </Link>
            <LanguageLink label={t("otherLanguage")} />
          </header>
          <main id="content" className="flex flex-1 flex-col">
            {children}
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
