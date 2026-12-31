import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(routing.pathnames) as (keyof typeof routing.pathnames)[];
  return pages.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: new URL(getPathname({ href, locale }), siteUrl).href,
    })),
  );
}
