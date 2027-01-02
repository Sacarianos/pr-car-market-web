"use client";

import NextLink from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";

export function LanguageLink({ label }: { label: string }) {
  const other = useLocale() === "es" ? "en" : "es";
  const router = useRouter();
  const page = usePathname();
  const { car } = useParams();
  // The same page in the other language. A wrong address leads to Home.
  const href = getPathname({
    href:
      page === "/carro/[car]" && typeof car === "string"
        ? { pathname: page, params: { car } }
        : page === "/aqui-vs-eeuu"
          ? page
          : "/",
    locale: other,
  });
  return (
    // Not next-intl's Link: going back to Spanish, it leaves "/es" in the address bar.
    <NextLink
      href={href}
      hrefLang={other}
      lang={other}
      className="py-3 underline"
      // What the visitor picked is in the address, and comes along.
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
