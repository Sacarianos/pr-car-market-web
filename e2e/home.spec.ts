import { expect, test } from "@playwright/test";

const HOMES = ["/", "/en"];

test("the Auto.dev badge follows its rules", async ({ page }) => {
  for (const path of HOMES) {
    await test.step(path, async () => {
      await page.goto(path);
      const badge = page.getByRole("img", { name: "Powered by Auto.dev", exact: true });
      await expect(badge, "once on the page").toHaveCount(1);
      // From Auto.dev itself, and really there.
      await expect(badge).toHaveAttribute("src", /^https:\/\/(www\.)?auto\.dev\/badge\/.*light/);
      await expect
        .poll(() => badge.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);

      const link = page.getByRole("link", { name: "Powered by Auto.dev" });
      await expect(link).toHaveAttribute("href", "https://auto.dev");
      expect((await link.getAttribute("rel")) ?? "", "a plain link").not.toContain("nofollow");

      const box = await badge.boundingBox();
      const price = await page.getByTestId("us-price").boundingBox();
      const name = await page.getByRole("link", { name: "Puerto Rico Car Market" }).boundingBox();
      if (!box || !price || !name) throw new Error("Something is missing on the page");
      expect(box.height).toBeGreaterThanOrEqual(20);
      expect(name.width * name.height, "smaller than our name").toBeGreaterThan(
        box.width * box.height,
      );
      const screens = (box.y + box.height) / (page.viewportSize()?.height ?? 0);
      expect(screens, "seen at the top of the page, not in the footer").toBeLessThan(1.25);
      // Beside the US price on a computer, and right under it on a phone.
      const beside = box.y < price.y + price.height && box.y + box.height > price.y;
      const gap = beside ? box.x - (price.x + price.width) : box.y - (price.y + price.height);
      expect(gap, "right after the US price").toBeGreaterThanOrEqual(0);
      expect(gap, "right after the US price").toBeLessThanOrEqual(40);

      // Nothing else may touch the empty space around it: half its height on every side.
      const crowding = await badge.evaluate((image) => {
        const { left, top, right, bottom, height } = image.getBoundingClientRect();
        const room = height / 2 - 0.5;
        return [...document.querySelectorAll("main *, header *")]
          .filter((other) => !other.contains(image) && other !== image)
          .filter((other) => other.childElementCount === 0)
          .filter((other) => {
            const box = other.getBoundingClientRect();
            const apart =
              box.right <= left - room ||
              box.left >= right + room ||
              box.bottom <= top - room ||
              box.top >= bottom + room;
            return box.width > 0 && box.height > 0 && !apart;
          })
          .map((other) => other.outerHTML.slice(0, 100));
      });
      expect(crowding, "things too close to it").toEqual([]);
    });
  }
});

test("nobody can take the made-up numbers for real ones", async ({ page }) => {
  for (const [path, notice] of [
    ["/", "carros y números inventados"],
    ["/en", "made-up cars and numbers"],
  ]) {
    await page.goto(path);
    const sample = page.getByText(notice);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await expect(sample, `${y} pixels down`).toBeInViewport({ ratio: 1 });
    }
  }
});

test("the chart works with a finger or a mouse", async ({ page, isMobile }) => {
  await page.goto("/");
  const row = page.locator("label", { hasText: "Reinita" });
  await row.evaluate((last) => last.scrollIntoView({ block: "end" }));
  await (isMobile ? row.tap() : row.click());
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Un Reinita usado pide 12% menos aquí.",
  );
  await expect(page.getByTestId("us-price")).toContainText("$15,000");
  // The answer is in sight right after picking the last car, even on a phone.
  await expect(page.getByTestId("here-price")).toBeInViewport({ ratio: 1 });
  if (isMobile)
    await expect(page.getByText("Reinita 2021 con 40,000 millas")).toBeInViewport({ ratio: 1 });
});

test("a car picked before the page finishes loading is the one it shows", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  // Everything but the code is here: the texts, the style, and the letters.
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("label", { hasText: "Reinita" }).click();
  const reinita = page.getByRole("radio", { name: /^Reinita/ });
  await expect(reinita).toBeChecked();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Coquí");
  release();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Reinita");
  await expect(reinita).toBeChecked();
});

test("nothing is cut off with large letters", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of HOMES) {
      await page.goto(path);
      await page.addStyleTag({ content: "html { font-size: 24px }" });
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${path}, ${width}: pixels wider than the screen`).toBeLessThanOrEqual(0);
    }
  }
});

test("the chart works with only a keyboard", async ({ page }) => {
  await page.goto("/en");
  const first = page.getByRole("radio", { name: /^Coquí/ });
  for (let i = 0; i < 10; i++) {
    if (await first.evaluate((radio) => radio === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(first).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const second = page.getByRole("radio", { name: /^Guaraguao/ });
  await expect(second).toBeChecked();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "A used Guaraguao asks 21% more here.",
  );
  const outline = await second.evaluate((radio) => getComputedStyle(radio).outlineStyle);
  expect(outline, "shows where the keyboard is").toBe("solid");
});

test("the car that stays on top never covers the row a keyboard is on", async ({ page }) => {
  const sizes = [page.viewportSize(), [768, 1024], [900, 700], [1023, 700], [320, 640]];
  for (const size of sizes) {
    if (Array.isArray(size)) await page.setViewportSize({ width: size[0], height: size[1] });
    await page.goto("/");
    const cars = page.getByRole("radio");
    const count = await cars.count();
    await cars.first().focus();
    // Down to the last car, then all the way back up.
    for (let step = 0; step < 2 * count - 1; step++) {
      if (step > 0) await page.keyboard.press(step < count ? "ArrowDown" : "ArrowUp");
      const covered = await page.evaluate(() => {
        const { left, top } = (document.activeElement as HTMLElement).getBoundingClientRect();
        const row = document.activeElement?.closest("label");
        return !row?.contains(document.elementFromPoint(left + 20, top + 4));
      });
      expect(covered, `${JSON.stringify(size)}, step ${step}`).toBe(false);
    }
  }
});

test("a screen reader gets every number, how many ads, and the date", async ({ page }) => {
  await page.goto("/");
  const chart = page.getByRole("group", { name: "Escoge otro carro" });
  await expect(chart.getByRole("radio")).toHaveCount(8);
  for (const name of [
    "Coquí: 28% más caro aquí, 142 anuncios aquí y 96 en Estados Unidos",
    "Ceiba: mismo precio aquí, 35 anuncios aquí y 72 en Estados Unidos",
    "Múcaro: 5% más barato aquí, 41 anuncios aquí y 85 en Estados Unidos",
  ])
    await expect(chart.getByRole("radio", { name, exact: true })).toHaveCount(1);
  await expect(chart).toContainText("Los de aquí, al 28 de diciembre de 2026");
  await expect(chart).toContainText("Los de Estados Unidos, al 1 de diciembre de 2026");

  await chart.getByRole("radio", { name: /^Múcaro/ }).check({ force: true });
  // "aria-live" is what makes a screen reader say the new prices out loud.
  const [here, us] = ["here-price", "us-price"].map((id) => page.getByTestId(id));
  await expect(here).toHaveAttribute("aria-live", "polite");
  await expect(here).toContainText("$17,100");
  await expect(here).toContainText("$900 menos que allá");
  await expect(us).toHaveAttribute("aria-live", "polite");
  await expect(us).toContainText("$18,000");
});

test("every headline fits, and picking a car moves nothing", async ({ page }) => {
  // The narrowest phone, a common one, a tablet, the smallest computer, and a big one.
  for (const width of [320, 390, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of HOMES) {
      await page.goto(path);
      const cars = page.getByRole("radio");
      let start: number | undefined;
      for (let i = 0; i < (await cars.count()); i++) {
        await cars.nth(i).check({ force: true });
        const { text, room, top } = await page.evaluate(() => {
          const title = document.querySelector("h1") as HTMLElement;
          const range = document.createRange();
          range.selectNodeContents(title);
          const chart = document.querySelector("fieldset") as HTMLElement;
          return {
            text: range.getBoundingClientRect().right,
            room: (title.parentElement as HTMLElement).getBoundingClientRect().right,
            top: chart.getBoundingClientRect().top + window.scrollY,
          };
        });
        const which = `${path}, ${width} pixels wide, car ${i + 1}`;
        expect(text, `the headline is too wide: ${which}`).toBeLessThanOrEqual(room + 1);
        start ??= top;
        expect(Math.abs(top - start), `the chart moved: ${which}`).toBeLessThan(1);
      }
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, `${path}, ${width}: pixels wider than the screen`).toBeLessThanOrEqual(0);
    }
  }
});
