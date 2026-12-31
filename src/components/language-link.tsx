import NextLink from "next/link";
import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";

export function LanguageLink({ label }: { label: string }) {
  const other = useLocale() === "es" ? "en" : "es";
  return (
    // Not next-intl's Link: going back to Spanish, it leaves "/es" in the address bar.
    <NextLink
      href={getPathname({ href: "/", locale: other })}
      hrefLang={other}
      lang={other}
      className="py-3 underline"
    >
      {label}
    </NextLink>
  );
}
