import { expect, type Page, test } from "@playwright/test";
import { everyPage, HOMES } from "./pages";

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

test("the six regions are on Home, each with its ads and an answer, or the reason", async ({
  page,
}) => {
  await page.goto("/");
  const rows = (id: string) => page.getByTestId(id).getByRole("listitem");
  for (const text of await rows("region-prices").allInnerTexts())
    expect(text).toMatch(/(\$\d+,\d{3}|Pocos vendedores para comparar)\s+[\d,]+ anuncios$/);
  const answers = await rows("region-differences").allInnerTexts();
  expect(answers).toHaveLength(6);
  for (const text of answers)
    expect(text).toMatch(
      /(Sin diferencia clara|\d% (más|menos)|Pocos vendedores para comparar)\s+[\d,]+ comparados$/,
    );
});

test("the made-up examples say so while they are on the screen", async ({ page }) => {
  await page.goto("/");
  const notice = page.getByText("Ejemplos: carros y números inventados.");
  const madeUp = page.getByText(/Yunque|Caguana|Cordillera|Borikén/).filter({ visible: true });
  const all = await madeUp.all();
  expect(all.length).toBeGreaterThan(2);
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

test("the search of the full list finds every car with a page", async ({ page, baseURL }) => {
  const cars = (await everyPage(baseURL ?? "")).filter((path) => path.startsWith("/carro/"));
  expect(cars.length).toBeGreaterThan(100);
  await page.goto("/aqui-vs-eeuu");
  await page.waitForFunction(() => {
    const box = document.querySelector("input[type=search]");
    return box && Object.keys(box).some((key) => key.startsWith("__reactProps"));
  });
  // Faster than one by one: searches every car inside of the page, with a year as many people do.
  const lost = await page.evaluate(async (cars) => {
    const box = document.querySelector("input[type=search]") as HTMLInputElement;
    // React only notices a value written past its own.
    const write = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    const lost: string[] = [];
    for (const path of cars) {
      write?.call(box, `${path.replace("/carro/", "").replaceAll("-", " ")} 2021`);
      box.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((done) => setTimeout(done));
      if (!document.querySelector(`main a[href="${path}"]`)) lost.push(path);
    }
    return lost;
  }, cars);
  expect(lost).toEqual([]);
});

test("every car has its page, which says where its numbers come from and when", async ({
  request,
  baseURL,
}) => {
  test.setTimeout(120_000);
  const cars = (await everyPage(baseURL ?? "")).filter((path) => /\/(carro|car)\//.test(path));
  expect(cars.length).toBeGreaterThan(200);
  const wrong: string[] = [];
  const look = async () => {
    for (let path = cars.pop(); path; path = cars.pop()) {
      const response = await request.get(path);
      const text = await response.text();
      const seen = text.replace(/<script[\s\S]*?<\/script>/g, "");
      if (response.status() !== 200) wrong.push(`${path}: ${response.status()}`);
      if (!/<h1[^>]*>.*<\/h1>/.test(text)) wrong.push(`${path}: no title`);
      for (const words of ["ClasificadosOnline", 'data-testid="painted"'])
        if (!text.includes(words)) wrong.push(`${path}: no ${words}`);
      if (/(Muestra|Sample): (carros|made-up)/.test(seen)) wrong.push(`${path}: made-up numbers`);
      if (/\$0(?!\d)|NaN|undefined pide|noindex/.test(seen))
        wrong.push(`${path}: a number that can't be`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, look));
  expect(wrong.slice(0, 20), `${wrong.length} wrong`).toEqual([]);
});

test("the searched car leads to its page, with the same year and its ads", async ({ page }) => {
  await page.goto("/");
  const pick = (name: string) => page.getByLabel(name).locator("option:checked").innerText();
  const [make, model, year] = [await pick("Marca"), await pick("Modelo"), await pick("Año")];
  await page.getByRole("link", { name: "Por millas" }).click();
  await expect(page).toHaveURL(new RegExp(`/carro/.*anio=${year}`));
  await expect(page.getByTestId("windshield").filter({ visible: true })).toContainText(
    `${make} ${model} ${year}`,
  );
  await expect(page.getByTestId("painted").filter({ visible: true })).toContainText("$");
});

test("a car with too few ads says why", async ({ page }) => {
  await page.goto("/carro/ford-bronco");
  await expect(page.locator("main")).toContainText("Sin precio");
  await expect(page.locator("main")).toContainText("Ford Bronco Sport");
  await expect(page.locator("main")).not.toContainText("$");
  // Home has a car that has ads and no price by miles. The list leads to all of them.
  const models = page.getByLabel("Modelo").filter({ visible: true });
  await page.getByLabel("Marca").filter({ visible: true }).selectOption("Toyota");
  await models.selectOption("Venza");
  await page.getByRole("link", { name: "Ver", exact: true }).click();
  await expect(page).toHaveURL(/toyota-venza$/);
  await page.getByRole("link", { name: "Ver sus anuncios por año" }).click();
  await expect(page).toHaveURL(/carro=toyota-venza-\d{4}$/);
  await expect(
    page.getByLabel("Modelo").filter({ visible: true }).locator("option:checked"),
  ).toHaveText("Venza");
});

// The narrowest phone, a common one, and a computer.
for (const [width, part] of [320, 390, 1280].flatMap((width) =>
  [0, 1, 2].map((part) => [width, part]),
))
  test(`every car page fits, and picking moves nothing, ${width} pixels wide, part ${part + 1} of 3`, async ({
    page,
    baseURL,
    isMobile,
  }) => {
    test.skip(isMobile === width > 640, "each width runs once, on its own kind of screen");
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    const cars = (await everyPage(baseURL ?? ""))
      .filter((path) => path.startsWith("/carro/"))
      .filter((_, at) => at % 3 === part);
    const wrong: string[] = [];
    for (const path of cars) {
      await page.goto(path);
      await page.waitForFunction(() => {
        const list = document.querySelector("[data-testid=controls] select");
        return list && Object.keys(list).some((key) => key.startsWith("__reactProps"));
      });
      const found = await page.evaluate(async () => {
        await document.fonts.ready;
        const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
        const boxOf = (selector: string) => all(selector)[0].getBoundingClientRect();
        const settle = () => new Promise((done) => setTimeout(done));
        const list = all("[data-testid=controls] select")[0] as HTMLSelectElement;
        const slider = all("input[type=range]")[0] as HTMLInputElement;
        // React only notices a value written past its own.
        const write = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
        const wrong: string[] = [];
        const measure = () => ({
          controls: boxOf("[data-testid=controls]").top + scrollY,
          byMiles: boxOf("[data-testid=by-miles] [data-testid=road]").bottom + scrollY,
          byYear: boxOf("[data-testid=by-year] svg").bottom + scrollY,
        });
        const start = measure();
        const look = (which: string) => {
          const { scrollWidth, clientWidth } = document.documentElement;
          if (scrollWidth > clientWidth) wrong.push(`${which}: wider than the screen`);
          const [pane, price] = ["windshield", "painted"].map((id) => boxOf(`[data-testid=${id}]`));
          if (price.left <= pane.left || price.right >= pane.right)
            wrong.push(`${which}: the price is too wide`);
          for (const [part, place] of Object.entries(measure()))
            if (Math.abs(place - start[part as keyof typeof start]) > 1)
              wrong.push(`${which}: ${part} moved ${place - start[part as keyof typeof start]}`);
          for (const picture of ["by-miles", "by-year"]) {
            const prices = all(`[data-testid=${picture}] b.figure`).map((one) =>
              one.getBoundingClientRect(),
            );
            for (const [at, one] of prices.entries())
              for (const other of prices.slice(at + 1))
                if (
                  one.left < other.right &&
                  other.left < one.right &&
                  one.top < other.bottom &&
                  other.top < one.bottom
                )
                  wrong.push(`${which}: two prices touch in ${picture}`);
          }
        };
        look("start");
        for (let year = 0; year < list.options.length; year++) {
          list.selectedIndex = year;
          list.dispatchEvent(new Event("change", { bubbles: true }));
          await settle();
          look(list.options[year].text);
          for (const miles of ["10000", "80000", "150000"]) {
            write?.call(slider, miles);
            slider.dispatchEvent(new Event("input", { bubbles: true }));
            await settle();
            look(`${list.options[year].text}, ${miles}`);
          }
        }
        return wrong;
      });
      wrong.push(...found.map((one) => `${path} ${one}`));
    }
    expect(wrong.slice(0, 25), `${wrong.length} wrong`).toEqual([]);
  });
