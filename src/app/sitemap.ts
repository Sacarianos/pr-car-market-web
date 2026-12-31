import type { MetadataRoute } from "next";
import { models } from "@/data/sample";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { nameOf } from "@/lib/name";
import { siteUrl } from "@/lib/site-url";
import { slugOf } from "@/lib/slug";

type Href = Parameters<typeof getPathname>[0]["href"];

/** Every address of each page: the page of a car has one for each model. */
const addresses: Record<keyof typeof routing.pathnames, Href[]> = {
  "/": ["/"],
  "/carro/[car]": models.map((model) => ({
    pathname: "/carro/[car]",
    params: { car: slugOf(nameOf(model)) },
  })),
};

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(addresses)
    .flat()
    .flatMap((href) =>
      routing.locales.map((locale) => ({
        url: new URL(getPathname({ href, locale }), siteUrl).href,
      })),
    );
}
