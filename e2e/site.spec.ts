import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { eachKind } from "./pages";

/** Every page with the made-up cars. With the real ones, 9 of over 150 cars in each language. */
const FEW = 9;
/** Cars without a price. Their pages aren't in the site map. */
const car = process.env.REAL_NUMBERS ? "ford-bronco" : "caguana-carey";
const addresses = async (site = "") => [
  ...(await eachKind(site, FEW)),
  `/carro/${car}`,
  `/en/car/${car}`,
];

test("every page opens, fits the screen, and works for everyone", async ({ page, baseURL }) => {
  test.setTimeout(180_000);
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`${page.url()}: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`${page.url()}: ${message.text()}`);
  });
  page.on("requestfailed", (request) => problems.push(`${page.url()}: ${request.url()} failed`));

  for (const path of await addresses(baseURL)) {
    await test.step(path, async () => {
      const response = await page.goto(path, { waitUntil: "networkidle" });
      expect(response?.status(), "status").toBe(200);
      expect(await page.locator("html").getAttribute("lang")).toBe(
        /^\/en(\/|$)/.test(path) ? "en" : "es",
      );
      await expect(page.locator("h1"), "one main title").toHaveCount(1);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, "pixels wider than the screen").toBeLessThanOrEqual(0);
      const { violations, incomplete } = await new AxeBuilder({ page }).analyze();
      // axe isn't sure about text in the same color as its background. We are: nobody can read it.
      const invisible = incomplete.filter(({ nodes }) =>
        nodes.some(({ any }) => any.some(({ data }) => data?.messageKey === "equalRatio")),
      );
      expect(
        [...violations, ...invisible].map(({ id, nodes }) => `${id}: ${nodes[0].html}`),
      ).toEqual([]);
    });
  }
  expect(problems).toEqual([]);
});

test("no link on our own site is dead", async ({ page, request, baseURL }) => {
  test.setTimeout(180_000);
  const dead = new Set<string>();
  const seen = new Set<string>();
  for (const path of await addresses(baseURL)) {
    await page.goto(path);
    const links = await page
      .locator("a[href]")
      .evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href));
    for (const link of links) {
      if (new URL(link).origin !== new URL(page.url()).origin || seen.has(link)) continue;
      seen.add(link);
      const response = await request.get(link);
      if (!response.ok()) dead.add(`${link} on ${path}: ${response.status()}`);
      const { hash } = new URL(link);
      if (hash && !(await response.text()).includes(`id="${hash.slice(1)}"`))
        dead.add(`${link} on ${path}: nothing there`);
    }
  }
  expect(seen.size, "links checked").toBeGreaterThan(0);
  expect([...dead]).toEqual([]);
});

test("the language button switches both ways", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("really worth?");
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("de verdad?");
});

test("a wrong address says so, in the right language", async ({ page }) => {
  for (const [path, title] of [
    ["/no-existe", "Esta página no existe"],
    ["/toyota-3.5", "Esta página no existe"],
    ["/api", "Esta página no existe"],
    ["/en/not-here", "This page doesn't exist"],
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
});

test("the first Tab shows a readable link that skips the menu", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Ir al contenido" });
  await expect(skip).toBeFocused();
  const background = await skip.evaluate((link) => getComputedStyle(link).backgroundColor);
  expect(background, "covers what is behind it").toBe("rgb(16, 28, 58)");
});

test("a visit leaves no cookies", async ({ page, context }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en");
  expect(await context.cookies()).toEqual([]);
});
