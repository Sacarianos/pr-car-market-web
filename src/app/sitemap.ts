import type { MetadataRoute } from "next";
import { getCars } from "@/data/market";
import type { Car } from "@/data/types";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { nameOf } from "@/lib/name";
import { siteUrl } from "@/lib/site-url";
import { slugOf } from "@/lib/slug";

type Href = Parameters<typeof getPathname>[0]["href"];

/** Every address of each page: the page of a car has one for each model with a price. */
const addressesOf = (cars: Car[]): Record<keyof typeof routing.pathnames, Href[]> => ({
  "/": ["/"],
  "/aqui-vs-eeuu": ["/aqui-vs-eeuu"],
  "/carro/[car]": cars
    .filter(({ years }) => years.length > 0)
    .map((one) => ({ pathname: "/carro/[car]", params: { car: slugOf(nameOf(one)) } })),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return Object.values(addressesOf((await getCars())?.cars ?? []))
    .flat()
    .flatMap((href) =>
      routing.locales.map((locale) => ({
        url: new URL(getPathname({ href, locale }), siteUrl).href,
      })),
    );
}
