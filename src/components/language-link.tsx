"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";

export function LanguageLink({ label }: { label: string }) {
  const other = useLocale() === "es" ? "en" : "es";
  const router = useRouter();
  const href = getPathname({ href: "/", locale: other });
  return (
    // Not next-intl's Link: going back to Spanish, it leaves "/es" in the address bar.
    <NextLink
      href={href}
      hrefLang={other}
      lang={other}
      className="py-3 underline"
      // The car in the address comes along.
      onNavigate={(event) => {
        if (!window.location.search) return;
        event.preventDefault();
        router.push(href + window.location.search);
      }}
    >
      {label}
    </NextLink>
  );
}
