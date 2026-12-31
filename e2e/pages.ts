/** The address of every page, read from the site's own site map. */
export async function everyPage(siteUrl: string): Promise<string[]> {
  const response = await fetch(new URL("/sitemap.xml", siteUrl));
  const xml = await response.text();
  const pages = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  if (pages.length === 0) throw new Error(`No pages in the site map (status ${response.status})`);
  return pages;
}
