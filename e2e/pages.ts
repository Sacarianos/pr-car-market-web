/** The address of every page, read from the site's own site map. */
export async function everyPage(siteUrl: string): Promise<string[]> {
  const response = await fetch(new URL("/sitemap.xml", siteUrl));
  const xml = await response.text();
  const pages = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  if (pages.length === 0) throw new Error(`No pages in the site map (status ${response.status})`);
  return pages;
}

/**
 * One address of each page and language, such as only the first of all the cars. For the checks that
 * take long: every car has the same page.
 */
export async function eachKind(siteUrl: string): Promise<string[]> {
  const kinds = new Set<string>();
  return (await everyPage(siteUrl)).filter((path) => {
    const kind = path.replace(/\/(carro|car)\/[^/]+$/, "/$1/");
    return !kinds.has(kind) && kinds.add(kind);
  });
}
