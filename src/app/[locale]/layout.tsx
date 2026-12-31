import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { NextIntlClientProvider, useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LanguageLink } from "@/components/language-link";
import { MINI, MiniCar, MiniCarDrawings } from "@/components/mini-car";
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
  // Next.js keeps the page in the other language alive, so places on a page carry the language.
  const locale = useLocale();
  return (
    <html lang={locale} className={archivo.variable}>
      <body className="flex min-h-dvh flex-col">
        {/* Links need the language in the browser. The texts stay on the server. */}
        <NextIntlClientProvider messages={null}>
          <a
            href={`#content-${locale}`}
            className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-ink focus:p-4 focus:text-paper"
          >
            {t("skip")}
          </a>
          <MiniCarDrawings />
          <header className="gutter flex items-center justify-between gap-4 py-2 sm:py-3">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-[10px] py-1.5 text-lg leading-tight font-extrabold font-stretch-[112%] sm:text-xl"
            >
              <svg
                viewBox={`0 0 ${MINI.car} ${MINI.height - 1}`}
                // In pixels: with large letters, the name needs the room.
                className="h-[16px] shrink-0 max-[22rem]:hidden sm:h-[20px]"
                fill="currentColor"
                aria-hidden="true"
              >
                <MiniCar body="car" x={0} y={0} />
              </svg>
              {t("name")}
            </Link>
            <LanguageLink label={t("otherLanguage")} />
          </header>
          <main id={`content-${locale}`} className="flex flex-1 flex-col">
            {children}
          </main>
          <footer className="gutter on-ink flex flex-wrap items-baseline gap-x-10 gap-y-3 border-paper/30 border-t bg-ink py-8 text-paper">
            <p className="grow leading-snug">
              <b className="font-bold">{t("name")}</b>
              <span className="block text-paper/80">{t("description")}</span>
            </p>
            <a href="https://github.com/Sacarianos/pr-car-market-web" className="py-2.5 underline">
              {t("code")}
            </a>
          </footer>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
