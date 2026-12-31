import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: asked }) => {
  const locale = asked ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, locale)) notFound();
  return {
    locale,
    timeZone: "America/Puerto_Rico",
    messages: (await import(`../../messages/${locale}.json`)).default,
    // A missing text stops the build. The default would show visitors its code name.
    onError(error) {
      throw error;
    },
  };
});
