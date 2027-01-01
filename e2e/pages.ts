/** Home in both languages. */
export const HOMES = ["/", "/en"];

/** The address of every page, read from the site's own site map. */
export async function everyPage(siteUrl: string): Promise<string[]> {
  const response = await fetch(new URL("/sitemap.xml", siteUrl));
  const xml = await response.text();
  const pages = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  if (pages.length === 0) throw new Error(`No pages in the site map (status ${response.status})`);
  return pages;
}

/**
 * A few addresses of each page and language: of all the cars, some from the first to the last, which
 * have years and prices of every kind. For the checks that take long: every car has the same page.
 */
export async function eachKind(siteUrl: string, few = 2): Promise<string[]> {
  const kinds = new Map<string, string[]>();
  for (const path of await everyPage(siteUrl)) {
    const kind = path.replace(/\/(carro|car)\/[^/]+$/, "/$1/");
    kinds.set(kind, [...(kinds.get(kind) ?? []), path]);
  }
  return [...kinds.values()].flatMap((all) => {
    const places = Array.from({ length: few }, (_, at) =>
      Math.round((at * (all.length - 1)) / (few - 1)),
    );
    return [...new Set(places)].map((place) => all[place]);
  });
}
