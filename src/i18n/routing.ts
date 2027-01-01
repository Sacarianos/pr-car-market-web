import { defineRouting } from "next-intl/routing";

/** Every page of the site. The site map, the links, and the browser checks all read this list. */
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  // Spanish first for everyone. English is one tap away, never guessed from the browser.
  localeDetection: false,
  localeCookie: false,
  pathnames: {
    "/": "/",
    "/carro/[car]": { en: "/car/[car]" },
    "/aqui-vs-eeuu": { en: "/here-vs-us" },
  },
});

export type Locale = (typeof routing.locales)[number];
