import { expect, type Page, test } from "@playwright/test";
import { HOMES } from "./pages";

/**
 * Only for the real numbers: on the site that is online, every day, or on a computer with the address
 * of the database. No car is named here, because the numbers change twice a week.
 */
const DAYS = 7;

/** Every car of the page, as in its address. */
const everyCar = (page: Page) =>
  page.getByRole("radio").evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));

test("the numbers are real, say where they come from, and are less than a week old", async ({
  page,
}) => {
  for (const path of HOMES) {
    await page.goto(path);
    const about = page.locator("section").first().locator("p", { hasText: "ClasificadosOnline" });
    await expect(about, "says where the ads come from").toBeVisible();
    await expect(page.getByText(/^(Muestra|Sample):/), "no made-up numbers").toHaveCount(0);
    const day = await about.locator("time").getAttribute("datetime");
    const old = (Date.now() - Date.parse(day ?? "")) / 86_400_000;
    expect(old, `days since ${day}`).toBeLessThan(DAYS + 1);
    await expect(page.getByRole("img", { name: "Powered by Auto.dev" })).toHaveCount(1);
  }
});

test("the made-up examples say so while they are on the screen", async ({ page }) => {
  await page.goto("/");
  const notice = page.getByText("Ejemplos: carros y números inventados.");
  const madeUp = page.getByText(/Yunque|Caguana|Cordillera|Borikén/).filter({ visible: true });
  const all = await madeUp.all();
  expect(all.length).toBeGreaterThan(3);
  for (const one of all) {
    await one.evaluate((text) => text.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(notice).toBeInViewport({ ratio: 1 });
  }
});

test("the page says the same in the search, the comparison, and the list", async ({ page }) => {
  await page.goto("/");
  const cars = await everyCar(page);
  expect(cars.length).toBeGreaterThan(5);
  for (const [at, label] of cars.entries()) {
    const [name, percent] = label?.match(/^(.*): (\d+)?/)?.slice(1) ?? [];
    await page.getByRole("radio").nth(at).check({ force: true });
    const model = await page.getByLabel("Modelo").locator("option:checked").innerText();
    const make = await page.getByLabel("Marca").locator("option:checked").innerText();
    expect(`${make} ${model}`).toBe(name);
    await expect(page.getByTestId("finding")).toContainText(name);
    if (percent) await expect(page.getByTestId("finding")).toContainText(`${percent}%`);
  }
  const first = page.locator(".lane").first();
  const [, model, ads] = (await first.innerText()).match(/^(.*?)\s*\n\s*([\d,]+)/) ?? [];
  await expect(page.locator("#top-es")).toContainText(`${model} `);
  await expect(page.locator("#top-es")).toContainText(ads);
});

// The narrowest phone, a common one, and a computer.
for (const width of [320, 390, 1280])
  test(`every make and its models fit, and nothing moves, ${width} pixels wide`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.getByLabel("Marca")).toHaveJSProperty("disabled", false);
    await page.waitForFunction(() => document.querySelector("h1 select"));
    // Faster than one by one: picks every car inside of the page.
    const wrong = await page.evaluate(async () => {
      const lists = () => [...document.querySelectorAll<HTMLSelectElement>("h1 select")];
      const pick = async (list: HTMLSelectElement, index: number) => {
        list.selectedIndex = index;
        list.dispatchEvent(new Event("change", { bubbles: true }));
        await new Promise((done) => setTimeout(done));
      };
      const answer = document.querySelector("[data-testid=answer]") as HTMLElement;
      const bottomOf = () =>
        (document.querySelector("section") as Element).getBoundingClientRect().bottom + scrollY;
      const wordsOf = (part: Element) => {
        const range = document.createRange();
        range.selectNodeContents(part);
        return range.getBoundingClientRect();
      };
      const wrong: string[] = [];
      const start = bottomOf();
      const look = () => {
        const which = lists()
          .map((list) => list.value && list.selectedOptions[0].text)
          .join(" ");
        for (const field of document.querySelectorAll("h1 .field")) {
          const text = wordsOf(field.querySelector(".field-text") as Element);
          const arrow = (field.querySelector(".field-arrow") as Element).getBoundingClientRect();
          if (text.right > arrow.left + 1) wrong.push(`${which}: too wide`);
        }
        const room = answer.getBoundingClientRect().right + 1;
        if (wordsOf(answer.querySelector(".figure") as Element).right > room)
          wrong.push(`${which}: the price is too wide`);
        const edges = [...answer.querySelectorAll("[data-testid=edges] span")].map((one) =>
          one.getBoundingClientRect(),
        );
        if (edges.some((one, at) => at > 0 && one.left - edges[at - 1].right < 2))
          wrong.push(`${which}: two prices touch`);
        if (Math.abs(bottomOf() - start) > 1)
          wrong.push(`${which}: moved ${bottomOf() - start} pixels`);
      };
      const [makes] = lists();
      for (let make = 0; make < makes.options.length; make++) {
        await pick(lists()[0], make);
        for (let model = 0; model < lists()[1].options.length; model++) {
          await pick(lists()[1], model);
          const years = lists()[2].options.length;
          for (let year = 0; year < years; year++) {
            await pick(lists()[2], year);
            look();
          }
        }
      }
      return wrong;
    });
    expect(wrong.slice(0, 20), `${wrong.length} wrong`).toEqual([]);
  });

for (const width of [320, 390, 768, 1280])
  for (const path of HOMES)
    test(`every comparison fits, and picking moves nothing: ${path}, ${width} pixels wide`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const cars = page.getByRole("radio");
      let start: number | undefined;
      for (let at = 0; at < (await cars.count()); at++) {
        await cars.nth(at).check({ force: true });
        const { text, room, top, label, scene } = await page.evaluate(() => {
          const title = document.querySelector("[data-testid=finding]") as HTMLElement;
          const range = document.createRange();
          range.selectNodeContents(title);
          const rightOf = (part: string) =>
            (document.querySelector(part) as Element).getBoundingClientRect().right;
          const chart = document.querySelector("fieldset") as HTMLElement;
          return {
            text: range.getBoundingClientRect().right,
            room: (title.parentElement as HTMLElement).getBoundingClientRect().right,
            top: chart.getBoundingClientRect().top + window.scrollY,
            label: rightOf(".car-us"),
            scene: rightOf(".car-scene"),
          };
        });
        const which = `${path}, ${width} pixels wide, car ${at + 1}`;
        expect(text, `the headline is too wide: ${which}`).toBeLessThanOrEqual(room + 1);
        expect(label, `the US price is cut off: ${which}`).toBeLessThanOrEqual(scene + 1);
        start ??= top;
        expect(Math.abs(top - start), `the chart moved: ${which}`).toBeLessThan(1);
      }
    });

for (const width of [320, 390, 768, 1280])
  test(`a tap in the comparison moves nothing, whichever car was searched, ${width} pixels wide`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.waitForFunction(() => document.querySelector("h1 select"));
    const { wrong, seen } = await page.evaluate(async () => {
      const list = (at: number) => document.querySelectorAll<HTMLSelectElement>("h1 select")[at];
      const settle = () => new Promise((done) => setTimeout(done));
      const pick = async (at: number, index: number) => {
        list(at).selectedIndex = index;
        list(at).dispatchEvent(new Event("change", { bubbles: true }));
        await settle();
      };
      const wrong: string[] = [];
      let seen = 0;
      for (let make = 0; make < list(0).options.length; make++) {
        for (let model = 0; ; model++) {
          // Every tap picks another make, so this one is picked again for each of its models.
          await pick(0, make);
          if (model >= list(1).options.length) break;
          await pick(1, model);
          const which = `${list(0).selectedOptions[0].text} ${list(1).selectedOptions[0].text}`;
          const rows = [...document.querySelectorAll<HTMLInputElement>("fieldset input")];
          const row = rows.findLast(({ checked }) => !checked) as HTMLInputElement;
          const before = row.getBoundingClientRect().top;
          row.click();
          await settle();
          const moved = row.getBoundingClientRect().top - before;
          if (!row.checked || Math.abs(moved) > 1) wrong.push(`${which}: moved ${moved} pixels`);
          seen++;
        }
      }
      return { wrong, seen };
    });
    expect(seen).toBeGreaterThan(100);
    expect(wrong.slice(0, 20), `${wrong.length} wrong`).toEqual([]);
  });
