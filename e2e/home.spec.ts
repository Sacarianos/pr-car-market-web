import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { HOMES } from "./pages";
import { unreadable } from "./unreadable";

const CARS = ["/carro/yunque-coqui", "/en/car/yunque-coqui"];

const year = (page: Page) => page.getByLabel(/^(Año|Year)$/).filter({ visible: true });

/** Who makes each made-up model. */
const MAKES = {
  Ceiba: "Cordillera",
  Coquí: "Yunque",
  "Flamboyán Cross": "Cordillera",
  Guaraguao: "Borikén",
  Múcaro: "Borikén",
  Pitirre: "Caguana",
  Reinita: "Yunque",
  Yagrumo: "Yunque",
};

/** Picks a make and then one of its models, in the language on the screen. */
async function lookUp(page: Page, model: keyof typeof MAKES) {
  const list = (label: RegExp) => page.getByLabel(label).filter({ visible: true });
  await list(/^(Marca|Make)$/).selectOption(MAKES[model]);
  await list(/^(Modelo|Model)$/).selectOption(model);
}

test("the Auto.dev badge follows its rules", async ({ page }) => {
  for (const path of [...HOMES, ...CARS]) {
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
      const together = page.locator("section").filter({ has: badge }).getByTestId("us-price");
      await expect(together, "in the same block as the US price").toHaveCount(1);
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

test("each kind of car has its own drawing and its own word", async ({ page }) => {
  const drawings = new Set<string>();
  for (const [model, body, word] of [
    ["Coquí", "car", "un"],
    ["Ceiba", "suv", "una"],
    ["Guaraguao", "pickup", "una"],
    ["Múcaro", "van", "una"],
  ] as const) {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await lookUp(page, model);
    await expect(page.locator("h1")).toContainText(`¿Cuánto vale ${word} `);
    const lot = page.getByTestId("answer").locator("use").first();
    await expect(lot).toHaveAttribute("href", `#mini-es-${body}`);
    drawings.add(await page.locator(`#mini-es-${body}`).innerHTML());
    await expect(page.getByTestId("finding")).toContainText(new RegExp(`^${word} `, "i"));
  }
  expect(drawings.size).toBe(4);
});

test("the difference in dollars is written above the car, never on it", async ({ page }) => {
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [1280, 800],
  ]) {
    await page.setViewportSize({ width, height });
    // One asks more than the US, and the other one less.
    for (const car of ["boriken-guaraguao", "boriken-mucaro"]) {
      await page.goto(`/carro/${car}`);
      const room = await page
        .locator("svg.car-scene:has(.car-label)")
        .first()
        .evaluate((scene) => {
          const bottom = scene.querySelector(".car-label")?.getBoundingClientRect().bottom ?? 0;
          const roof = scene.querySelector(".car")?.getBoundingClientRect().top ?? 0;
          return roof - bottom;
        });
      expect(room, `${car}, ${width} by ${height}`).toBeGreaterThan(0);
    }
  }
});

test("nobody can take the made-up numbers for real ones", async ({ page }) => {
  for (const [path, notice] of [
    ["/", "carros y números inventados"],
    ["/en", "made-up cars and numbers"],
    [CARS[0], "carros y números inventados"],
    [CARS[1], "made-up cars and numbers"],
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
  await expect(page.getByTestId("finding")).toHaveText(
    "Un Yunque Reinita usado pide 12% menos aquí.",
  );
  await expect(page.getByTestId("us-price")).toContainText("$15,000");
  // The answer is in sight right after picking the last car, even on a phone.
  await expect(page.getByTestId("here-price")).toBeInViewport({ ratio: 1 });
  if (isMobile)
    await expect(page.getByText("Dealers de aquí, a 40,000 millas")).toBeInViewport({ ratio: 1 });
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
  const reinita = page.getByRole("radio", { name: /^Yunque Reinita/ });
  await expect(reinita).toBeChecked();
  await expect(page.getByTestId("finding")).toContainText("Coquí");
  release();
  await expect(page.getByTestId("finding")).toContainText("Reinita");
  await expect(reinita).toBeChecked();
});

test("the search finds a price, and says so when there are too few ads", async ({ page }) => {
  for (const [path, year, start, few] of [
    ["/", "Año", "$19,000 a $22,000", "Solo 5 anuncios"],
    ["/en", "Year", "$19,000 to $22,000", "Only 5 ads"],
  ]) {
    await page.goto(path);
    const answer = page.getByTestId("answer");
    await expect(answer).toContainText(start);
    await expect(answer).toContainText(/64 (ads|anuncios).*2026/);

    // It keeps the year when it can, and offers only the years that car has.
    await lookUp(page, "Guaraguao");
    await expect(answer).toContainText("$30,600");
    await expect(answer).toContainText("48");
    await lookUp(page, "Ceiba");
    await expect(page.getByLabel(year).locator("option:checked")).toHaveText("2021");
    await expect(page.getByLabel(year).locator("option")).toHaveText([
      "2023",
      "2022",
      "2021",
      "2020",
      "2019",
      "2018",
    ]);
    await page.getByLabel(year).selectOption("2023");
    await expect(answer).toContainText(few);
    await expect(answer, "no price from 5 ads").not.toContainText("$");
    await expect(answer).toContainText("2026");
    // It offers the closest year with a price, and leaves the keyboard on the list.
    await answer.getByRole("button", { name: /2022: 23 (ads|anuncios)/ }).click();
    await expect(page.getByLabel(year)).toBeFocused();
    await expect(page.getByLabel(year).locator("option:checked")).toHaveText("2022");
    await expect(answer).toContainText("$28,500");
  }
});

test("the search works with only a keyboard, and is read out loud", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("¿Cuánto vale un");
  const [make, model] = ["Marca", "Modelo"].map((name) => page.getByRole("combobox", { name }));
  for (let i = 0; i < 6; i++) {
    if (await make.evaluate((list) => list === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(make).toBeFocused();
  const outline = await make.evaluate(
    (list) => getComputedStyle(list.parentElement as HTMLElement).outlineStyle,
  );
  expect(outline, "shows where the keyboard is").toBe("solid");
  await page.keyboard.type("Cag");
  await expect(make.locator("option:checked")).toHaveText("Caguana");
  await page.keyboard.press("Tab");
  await expect(model).toBeFocused();
  await expect(model.locator("option:checked")).toHaveText("Pitirre");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Año" })).toBeFocused();
  const spoken = page.getByTestId("answer").locator("[aria-live=polite]");
  await expect(spoken).toContainText("$16,700 a $19,200");
  await expect(spoken).toContainText("45 anuncios");
});

// A make brings its most listed model. The lists of models are still those of the first make.
for (const [list, option, model, price] of [
  ["Marca", "Caguana", "Pitirre", "$16,900"],
  ["Modelo", "Reinita", "Reinita", "$10,500"],
])
  test(`a ${list} picked before the page finishes loading is the one it shows`, async ({
    page,
  }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/*.js*", async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByLabel(list).selectOption(option);
    await page.getByLabel("Año").selectOption("2020");
    await page.getByLabel("Busca tu pueblo").selectOption("Ponce");
    release();
    await expect(page.getByTestId("answer")).toContainText(price);
    await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText(model);
    await expect(page.getByLabel("Año").locator("option:checked")).toHaveText("2020");
    await expect(page.getByTestId("town-ads")).toHaveText("690 anuncios");
    await expect(page).toHaveURL(/pueblo=ponce/);
  });

// The narrowest phone, a common one, a tablet, the smallest computer, and a big one.
for (const width of [320, 390, 768, 1024, 1280, 1920])
  for (const path of HOMES)
    test(`every search fits, and searching moves nothing: ${path}, ${width} pixels wide`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const year = page.getByLabel(/^(Año|Year)$/);
      let start: number | undefined;
      for (const car of Object.keys(MAKES) as (keyof typeof MAKES)[]) {
        await lookUp(page, car);
        await year.selectOption({ index: 0 });
        const { tooWide, bottom } = await page.evaluate(() => {
          const title = document.querySelector("h1") as HTMLElement;
          const room = (title.parentElement as HTMLElement).getBoundingClientRect().right;
          const past = (part: Element, limit: number) => {
            const range = document.createRange();
            range.selectNodeContents(part);
            return range.getBoundingClientRect().right > limit + 1;
          };
          const lines = [...title.querySelectorAll(":scope > .block")];
          const fields = [...title.querySelectorAll(".field")];
          return {
            tooWide: [
              ...lines.filter((line) => past(line, room)),
              ...fields.filter((field) =>
                past(
                  field.querySelector(".field-text") as Element,
                  (field.querySelector(".field-arrow") as Element).getBoundingClientRect().left,
                ),
              ),
            ].map((part) => part.textContent),
            bottom:
              (document.querySelector("section") as HTMLElement).getBoundingClientRect().bottom +
              window.scrollY,
          };
        });
        const which = `${path}, ${width} pixels wide, ${car}`;
        expect(tooWide, `too wide: ${which}`).toEqual([]);
        start ??= bottom;
        expect(Math.abs(bottom - start), `the page moved: ${which}`).toBeLessThan(1);
      }
    });

// In English the price is longest.
for (const width of [320, 390, 1024, 1280])
  test(`every price fits in its place, ${width} pixels wide`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/en");
    const year = page.getByLabel("Year");
    for (const car of Object.keys(MAKES) as (keyof typeof MAKES)[]) {
      await lookUp(page, car);
      for (let each = 0; each < (await year.locator("option").count()); each++) {
        await year.selectOption({ index: each });
        const { text, past, apart } = await page.getByTestId("answer").evaluate((answer) => {
          const range = document.createRange();
          range.selectNodeContents(answer.querySelector(".figure") as Element);
          const past = range.getBoundingClientRect().right - answer.getBoundingClientRect().right;
          const edges = [...answer.querySelectorAll("[data-testid=edges] span")].map((one) =>
            one.getBoundingClientRect(),
          );
          const apart = edges.slice(1).map((one, before) => one.left - edges[before].right);
          return { text: range.toString(), past, apart };
        });
        expect(past, `"${text}": pixels past its place`).toBeLessThanOrEqual(1);
        expect(Math.min(...apart), `"${text}": pixels between two prices`).toBeGreaterThan(3);
      }
    }
  });

test("a keyboard keeps its place when the page finishes loading", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Marca").selectOption("Caguana");
  await page.getByLabel("Modelo").focus();
  release();
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Pitirre");
  await expect(page.getByLabel("Modelo")).toBeFocused();
});

test("a make offers its own models, and starts with the most listed one", async ({ page }) => {
  await page.goto("/");
  const model = page.getByLabel("Modelo");
  await expect(page.getByLabel("Marca").locator("option")).toHaveText([
    "Borikén",
    "Caguana",
    "Cordillera",
    "Yunque",
  ]);
  await expect(page.getByLabel("Marca").locator("option:checked")).toHaveText("Yunque");
  await expect(model.locator("option")).toHaveText(["Coquí", "Reinita", "Yagrumo"]);
  await page.getByLabel("Marca").selectOption("Cordillera");
  await expect(model.locator("option")).toHaveText(["Ceiba", "Flamboyán Cross"]);
  await expect(model.locator("option:checked")).toHaveText("Flamboyán Cross");
  await expect(page).toHaveURL("/?carro=cordillera-flamboyan-cross-2021");
});

test("the keyboard goes through the search in the order it is read", async ({ page }) => {
  for (const [path, first, second, third] of [
    ["/", "Marca", "Modelo", "Año"],
    ["/en", "Year", "Make", "Model"],
  ]) {
    await page.goto(path);
    await page.getByLabel(first).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(second)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(third, { exact: true })).toBeFocused();
  }
});

test("a searched car stays: in the comparison, the address, and the other language", async ({
  page,
}) => {
  await page.goto("/");
  await lookUp(page, "Reinita");
  await page.getByLabel("Año").selectOption("2020");
  await expect(page.getByRole("heading", { name: /^(A used|Un) Yunque Reinita/ })).toBeVisible();
  await expect(page).toHaveURL("/?carro=yunque-reinita-2020");

  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en?carro=yunque-reinita-2020");
  await expect(page.getByLabel("Year").locator("option:checked")).toHaveText("2020");
  await expect(page.getByLabel("Model", { exact: true }).locator("option:checked")).toHaveText(
    "Reinita",
  );
  await expect(page.getByRole("heading", { name: /^(A used|Un) Yunque Reinita/ })).toBeVisible();

  // Next.js keeps the Spanish page as it was, so the new car must get there too.
  await lookUp(page, "Flamboyán Cross");
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL("/?carro=cordillera-flamboyan-cross-2020");
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Flamboyán Cross");
  await expect(page.getByLabel("Año").locator("option:checked")).toHaveText("2020");

  // Picking a car in the comparison changes the search and the address too.
  await page.getByRole("radio", { name: /^Cordillera Ceiba/ }).check({ force: true });
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Ceiba");
  await expect(page).toHaveURL(/\?carro=cordillera-ceiba-2022$/);
  await page.reload();
  await expect(page.getByTestId("finding")).toContainText("Ceiba");
  // An address that isn't a car changes nothing.
  await page.goto("/?carro=corolla-2021");
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Coquí");
  const sorry = page.getByText("No tenemos ese carro. Este es el Yunque Coquí 2021.");
  await expect(sorry).toBeVisible();
  await lookUp(page, "Reinita");
  await expect(sorry).toHaveCount(0);
});

test("a car that isn't compared says so, and one without an example shows no dollars", async ({
  page,
}) => {
  await page.goto("/");
  await lookUp(page, "Pitirre");
  await expect(page.getByRole("link", { name: "Compara otros con EE. UU." })).toBeVisible();
  await expect(page.getByText("Todavía no comparamos el Caguana Pitirre.")).toBeVisible();
  await expect(page.getByTestId("finding")).toContainText("Coquí");

  await lookUp(page, "Yagrumo");
  await expect(page.getByText(/^Todavía no comparamos/)).toBeHidden();
  await expect(page.getByTestId("finding")).toHaveText(
    "Una Yunque Yagrumo usada pide 4% más aquí.",
  );
  await expect(page.getByText("faltan anuncios para un ejemplo en dólares")).toBeVisible();
  for (const [price, ads] of [
    ["here-price", "37"],
    ["us-price", "160"],
  ]) {
    const seen = page.getByTestId(price).locator("p").filter({ visible: true });
    await expect(seen).toHaveText([ads, /^anuncios de .*De dealers, al /]);
  }
  const drawn = page.locator(".car-scene").first();
  await expect(drawn).toContainText("+4%");
  await expect(drawn).not.toContainText("$");
});

test("with many ads at one price, each small car stands for a few and the picture says so", async ({
  page,
}) => {
  await page.goto("/");
  const answer = page.getByTestId("answer");
  await expect(answer).toContainText("Cada carro es un anuncio");
  await page.getByLabel("Año").selectOption("2019");
  await expect(answer).toContainText("Cada carro es hasta 2 anuncios");
  const columns = await answer
    .locator(".lot-column")
    .evaluateAll((all) => all.map((column) => column.childElementCount));
  // Half of 2, 3, 3, 4, 2, 12, 4, 6, 6, 3, 2, 2. A single ad still has its car.
  expect(columns).toEqual([1, 2, 2, 2, 1, 6, 2, 3, 3, 2, 1, 1]);
});

test("the links inside the page lead to the right place, in both languages", async ({ page }) => {
  await page.goto("/");
  // The Spanish page stays alive behind the English one.
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en");
  await page.getByRole("link", { name: "Compare it with the US" }).click();
  await expect(page.getByRole("heading", { name: /^A used Yunque Coquí/ })).toBeInViewport({
    ratio: 1,
  });
  await page.getByRole("link", { name: "Look up another car" }).click();
  await expect(page.getByLabel("Make")).toBeFocused();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
});

test("the map tells how many ads any town has", async ({ page, isMobile }) => {
  await page.goto("/");
  const towns = page.locator("section", { hasText: "Busca tu pueblo" });
  const list = page.getByLabel("Busca tu pueblo");
  await expect(list.locator("option")).toHaveCount(78);
  await list.selectOption("Mayagüez");
  await expect(page.getByTestId("town-ads")).toHaveText("300 anuncios");
  await expect(towns).toContainText("Número 11 de 78 pueblos");
  await expect(towns).toContainText("Precios en la región Oeste");
  const ponce = towns
    .locator("[data-town]")
    .nth(
      await list
        .locator("option", { hasText: "Ponce" })
        .evaluate((one) => (one as HTMLOptionElement).index),
    );
  await (isMobile ? ponce.tap() : ponce.click());
  await expect(list.locator("option:checked")).toHaveText("Ponce");
  await expect(page.getByTestId("town-ads")).toHaveText("690 anuncios");
  // The sea south of Ponce.
  const box = await ponce.boundingBox();
  if (!box) throw new Error("Ponce is missing");
  await list.selectOption("Aibonito");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height + 4);
  await expect(list.locator("option:checked")).toHaveText("Ponce");
  await page.reload();
  await expect(list.locator("option:checked"), "the address has the town").toHaveText("Ponce");
});

test("the region of a town leads to its prices, marked in both pictures, and back", async ({
  page,
}) => {
  for (const [path, label, region, name, back] of [
    ["/", "Busca tu pueblo", "Precios en la región Este", "Este", "Busca la región de tu pueblo"],
    ["/en", "Find your town", "Prices in the East region", "East", "Find your town's region"],
  ]) {
    await page.goto(path);
    await page.getByLabel(label).selectOption("Ceiba");
    await page.getByRole("link", { name: region }).click();
    const rows = page.getByTestId("region-prices").getByRole("listitem");
    await expect(rows.filter({ hasText: new RegExp(`^${name}`) })).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByTestId("region-prices").locator("..").getByRole("heading"),
    ).toBeInViewport({
      ratio: 1,
    });
    for (const id of ["region-prices", "region-differences"]) {
      const marked = await page
        .getByTestId(id)
        .getByRole("listitem")
        .evaluateAll((all) =>
          all.flatMap((row) =>
            getComputedStyle(row).boxShadow === "none" ? [] : [row.firstElementChild?.textContent],
          ),
        );
      expect(marked, id).toEqual([name]);
    }
    await page.getByRole("link", { name: back }).click();
    await expect(page.getByLabel(label)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: region })).toBeInViewport({ ratio: 1 });
  }
});

test("each region has its price, and the same car against the whole island", async ({ page }) => {
  await page.goto("/");
  const regions = page.locator("section", {
    hasText: "El mismo carro pide más en el sur, y menos en el oeste.",
  });
  const rows = (id: string) => regions.getByTestId(id).getByRole("listitem");
  await expect(rows("region-prices")).toHaveText([
    "Metro$26,9008,860 anuncios",
    "Norte$21,5002,310 anuncios",
    "Sur$20,4001,290 anuncios",
    "Oeste$18,9001,440 anuncios",
    "Este$16,5001,710 anuncios",
    "CentroPocos vendedores para comparar1,040 anuncios",
  ]);
  await expect(rows("region-differences")).toHaveText([
    /^Metro.*Sin diferencia clara4,480 comparados$/,
    "NorteSin diferencia clara1,120 comparados",
    "Sur4.8% más510 comparados",
    "Oeste3.4% menos905 comparados",
    "EsteSin diferencia clara420 comparados",
    "CentroPocos vendedores para comparar41 comparados",
  ]);
  await expect(regions).toContainText("28 de diciembre de 2026");
  await expect(regions, "not every ad has a price").toContainText(
    "Contamos también los anuncios sin precio",
  );
  // The nose of each car is at its price, so half the price is half as far.
  const reached = await rows("region-prices").evaluateAll((all) =>
    all.flatMap((row) => {
      const [car, plot] = [".region-car", ".region-plot"].map((part) =>
        row.querySelector(part)?.getBoundingClientRect(),
      );
      return car && plot ? [(car.right - plot.left) / plot.width] : [];
    }),
  );
  const prices = [26_900, 21_500, 20_400, 18_900, 16_500];
  expect(reached).toHaveLength(prices.length);
  for (const [row, price] of prices.entries()) expect(reached[row]).toBeCloseTo(price / 26_900, 2);
  // The dot of the same car is right at its difference.
  const middles = await rows("region-differences").evaluateAll((all) =>
    all.flatMap((row) => {
      const [dot, line, plot] = [".chart-dot", ".chart-us", ".region-plot"].map((part) =>
        row.querySelector(part)?.getBoundingClientRect(),
      );
      return dot && line && plot
        ? [(100 * (dot.x + dot.width / 2 - (line.x + line.width / 2))) / plot.width]
        : [];
    }),
  );
  const differences = [0.2, -1.1, 4.8, -3.4, 1.8];
  expect(middles).toHaveLength(differences.length);
  for (const [row, percent] of differences.entries()) expect(middles[row]).toBeCloseTo(percent, 0);
});

test("the marked region is easy to read, also when it costs more or less", async ({ page }) => {
  for (const place of ["/#region-sur-es", "/en#region-oeste-en", "/#region-metro-es"]) {
    await page.goto("about:blank");
    await page.goto(place);
    await expect(page.locator(".region-pictures li:target"), place).not.toHaveCSS(
      "box-shadow",
      "none",
    );
    expect(await unreadable(new AxeBuilder({ page }).include(".region-pictures")), place).toEqual(
      [],
    );
  }
});

test("on a computer, each region has one line for both pictures", async ({ page }) => {
  for (const width of [1024, 1180, 1440])
    for (const path of ["/", "/en"]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const [prices, differences] = await Promise.all(
        ["region-prices", "region-differences"].map((id) =>
          page
            .getByTestId(id)
            .getByRole("listitem")
            .evaluateAll((all) =>
              all.map((row) => Math.round(row.getBoundingClientRect().top + scrollY)),
            ),
        ),
      );
      expect(prices, `${path} at ${width}`).toEqual(differences);
    }
});

for (const width of [320, 390, 768, 1024, 1280])
  test(`no words touch in the pictures of the regions, ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/en"]) {
      await page.goto(path);
      const wrong = await page
        .getByTestId(/^region-/)
        .getByRole("listitem")
        .evaluateAll((all) =>
          all.flatMap((row) => {
            const [name, , value] = [...row.children];
            const box = (part: Element) => {
              const words = document.createRange();
              words.selectNodeContents(part);
              return words.getBoundingClientRect();
            };
            const edge = row.getBoundingClientRect();
            const words = [name, value, ...row.querySelectorAll(".region-sides")].map(box);
            const drawn = [...row.querySelectorAll(".region-car, .region-stem, .chart-dot")].map(
              (part) => part.getBoundingClientRect(),
            );
            const apart = (a: DOMRect, b: DOMRect) =>
              a.right < b.left || b.right < a.left || a.bottom <= b.top || b.bottom <= a.top;
            const fits =
              words.every((one, place) =>
                [...words.slice(place + 1), ...drawn].every((other) => apart(one, other)),
              ) &&
              words.every((one) => one.left >= edge.left && one.right <= edge.right + 1) &&
              words.slice(0, 2).every((one) => one.top >= edge.top && one.bottom <= edge.bottom);
            return fits ? [] : [row.textContent];
          }),
        );
      expect(wrong, path).toEqual([]);
    }
  });

test("the lists give each number of ads, and the date", async ({ page, isMobile }) => {
  await page.goto("/");
  const top = page.locator("section", {
    hasText: "El Yunque Coquí es el carro más anunciado: 640 anuncios.",
  });
  await expect(top.getByRole("listitem")).toHaveCount(5);
  await expect(top.getByRole("listitem").first()).toHaveText("Yunque Coquí 640 anuncios");
  await expect(top).toContainText("80 de los 16,650 anuncios");
  await expect(top).toContainText("28 de diciembre de 2026");
  const towns = page.locator("section", { hasText: "Los pueblos con más" });
  await expect(towns.getByRole("listitem")).toHaveCount(isMobile ? 3 : 6);
  await expect(towns.getByRole("listitem").first()).toHaveText("San Juan2,710 anuncios");
  await expect(towns).toContainText("De 16,650 anuncios");
  await expect(towns).toContainText("28 de diciembre de 2026");
});

test("every line of cars starts at the same place, with a whole car", async ({ page }) => {
  await page.goto("/");
  const lanes = await page.locator(".lane > svg").evaluateAll((all) =>
    all.map((lane) => {
      const [line, first] = [lane, lane.querySelector("use") as Element].map((part) =>
        part.getBoundingClientRect(),
      );
      return {
        start: line.left,
        gap: Math.abs(first.left - line.left),
        cut: first.right > line.right,
      };
    }),
  );
  expect(lanes).toHaveLength(5);
  for (const { start, gap, cut } of lanes) {
    expect(start).toBe(lanes[0].start);
    expect(gap, "pixels before the first car").toBeLessThan(1);
    expect(cut, "the first car is whole").toBe(false);
  }
});

test("a most listed car leads to its price", async ({ page }) => {
  await page.goto("/");
  const yagrumo = page.getByRole("link", { name: /^Yunque Yagrumo/ });
  // In a new tab, the car opens there and this page stays as it was.
  const [tab] = await Promise.all([
    page.context().waitForEvent("page"),
    yagrumo.click({ modifiers: ["ControlOrMeta"] }),
  ]);
  await expect(tab.getByLabel("Modelo").locator("option:checked")).toHaveText("Yagrumo");
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Coquí");
  await yagrumo.click();
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Yagrumo");
  await expect(page.getByLabel("Marca")).toBeFocused();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page).toHaveURL(/\?carro=yunque-yagrumo-2019(#search-es)?$/);
  // From here on, the address leads to the search, not to the last place a link led to.
  await page.getByLabel("Año").selectOption("2020");
  await expect(page).toHaveURL(/\?carro=yunque-yagrumo-2020$/);
});

test("a most listed car takes the place of the picked one, also in the address", async ({
  page,
}) => {
  await page.goto("/");
  await lookUp(page, "Pitirre");
  await expect(page).toHaveURL(/\?carro=caguana-pitirre-2021$/);
  for (const model of ["Guaraguao", "Yagrumo"] as const) {
    const make = MAKES[model];
    await page.getByRole("link", { name: new RegExp(`^${make} ${model}`) }).click();
    await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText(model);
    await expect(page).toHaveURL(
      new RegExp(`\\?carro=[a-z]+-${model.toLowerCase()}-\\d+(#search-es)?$`),
    );
    await page.reload();
    await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText(model);
  }
  // Also when the address already leads to the search.
  await page.getByRole("link", { name: "Busca otro carro" }).click();
  await expect(page).toHaveURL(/#search-es$/);
  await page.getByRole("link", { name: /^Borikén Guaraguao/ }).click();
  await expect(page.getByLabel("Marca")).toBeFocused();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page).toHaveURL(/\?carro=boriken-guaraguao-\d+$/);
  // A link of the road keeps both the car and the place it leads to.
  await page.getByRole("link", { name: "Por pueblo" }).click();
  await expect(page).toHaveURL(/\?carro=boriken-guaraguao-\d+#[a-z]+-es$/);
});

test("the copied link opens the same car", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await lookUp(page, "Yagrumo");
  await expect(page.getByRole("link", { name: "Compárala con Estados Unidos" })).toBeVisible();
  await lookUp(page, "Reinita");
  await page.getByRole("button", { name: "Copiar enlace" }).click();
  await expect(page.getByRole("button", { name: "Copiado" })).toBeVisible();
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Reinita");
});

test("a browser that doesn't let the page copy shows the address", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copiar enlace" }).click();
  const address = page.getByLabel("Cópialo de aquí");
  await expect(address).toHaveValue(/\/\?carro=yunque-coqui-2021$/);
  await expect(address).toBeFocused();
  await expect(page.getByRole("button", { name: "Copiado" })).toHaveCount(0);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole("button", { name: "Comparte este carro" }).click();
  await expect(address).toHaveCount(2);
  for (const each of await address.all()) {
    const box = await each.boundingBox();
    expect(box?.x, "starts on the screen").toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0), "ends on the screen").toBeLessThanOrEqual(360);
  }
});

test("Back inside the page keeps the picked car and town in the address", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Por pueblo" }).click();
  await expect(page).toHaveURL(/#towns-es$/);
  await page.getByLabel("Busca tu pueblo").selectOption("Ponce");
  await lookUp(page, "Reinita");
  await page.goBack();
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Reinita");
  await expect(page).toHaveURL(/carro=yunque-reinita-2021/);
  await expect(page).toHaveURL(/pueblo=ponce/);
  // Also the town that the page starts with, when someone picks it again.
  await page.getByRole("link", { name: "Por pueblo" }).click();
  await page.getByLabel("Busca tu pueblo").selectOption("San Juan");
  await page.goBack();
  await expect(page).toHaveURL(/pueblo=san-juan/);
});

test("the picked car and town are still there after leaving the site and coming back", async ({
  page,
}) => {
  for (const [path, car, year, town] of [
    ["/", "Guaraguao", "2021", "Ponce"],
    ["/en", "Ceiba", "2021", "Caguas"],
    ["/", "Yagrumo", "2020", "San Juan"],
  ] as const) {
    await page.goto(path);
    await lookUp(page, car);
    await page.getByLabel(/^(Año|Year)$/).selectOption(year);
    await page.getByLabel(/^(Busca tu pueblo|Find your town)$/).selectOption(town);
    const address = page.url();
    await page.goto("about:blank");
    await page.goBack();
    // It is in the address, so wait for the code: only then can it change the car.
    await expect(page.getByRole("link", { name: /^(Por millas|By miles)$/ })).toHaveAttribute(
      "href",
      new RegExp(`anio=${year}`),
    );
    await expect(page.getByLabel(/^(Modelo|Model)$/).locator("option:checked")).toHaveText(car);
    await expect(page.getByLabel(/^(Año|Year)$/).locator("option:checked")).toHaveText(year);
    expect(page.url(), car).toBe(address);
  }
});

test("a phone can send the picked car with its own menu", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    navigator.share = async (sent) => {
      document.title = `${sent?.text} ${sent?.url}`;
    };
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.title = `copied ${text}`;
        },
      },
    });
  });
  await page.goto("/");
  await lookUp(page, "Ceiba");
  await page.getByRole("button", { name: "Comparte este carro" }).click();
  await expect(page).toHaveTitle(
    isMobile
      ? /^Cordillera Ceiba 2021: \$22,700 a \$26,400, 19 anuncios, al 28\sdic\s2026\. Muestra.* http.*\/\?carro=cordillera-ceiba-2021$/
      : /^copied http.*\/\?carro=cordillera-ceiba-2021$/,
  );
});

test("the first screen of a phone shows the way to the rest", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Más anunciados" })).toBeInViewport({ ratio: 1 });
});

test("a phone that can't open its menu copies the link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    navigator.share = () => Promise.reject(new DOMException("no", "NotAllowedError"));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Comparte este carro" }).click();
  await expect(page.getByRole("button", { name: "Copiado" })).toBeVisible();
});

test("no two places have the same id, also after a language change", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en");
  await expect(page.getByLabel("Year")).toBeVisible();
  const twice = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
    return ids.filter((id, at) => ids.indexOf(id) !== at);
  });
  expect(twice).toEqual([]);
});

test("the road leads to every part of the page", async ({ page }) => {
  await page.goto("/en");
  const road = page.getByRole("navigation", { name: "On this page" });
  for (const [link, title] of [
    ["Here vs. US", /^A used Yunque Coquí costs/],
    ["Most listed", /^The Yunque Coquí is the most listed car/],
    ["By town", /^San Juan has more ads/],
    ["By region", /^The same car costs more in the south, and less in the west/],
    ["Coming up", "More on the way"],
  ] as const) {
    await road.getByRole("link", { name: link }).click();
    await expect(page.getByRole("heading", { name: title })).toBeInViewport({ ratio: 1 });
  }
});

for (const width of [320, 390, 640, 768, 1024])
  test(`the dashes of the road never cross its words, ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/en"]) {
      await page.goto(path);
      const road = page.locator(".road");
      const crossed = await road.evaluate((nav) => {
        const places = [...nav.querySelectorAll("a")].map((link) => {
          const words = document.createRange();
          words.selectNodeContents(link);
          return { text: link.textContent, box: words.getBoundingClientRect() };
        });
        const dashes = [...nav.querySelectorAll("li")].flatMap((link) =>
          ["::before"].flatMap((part) => {
            const style = getComputedStyle(link, part);
            if (style.content === "none") return [];
            const top = link.getBoundingClientRect().top + Number.parseFloat(style.marginTop);
            return [{ top, bottom: top + Number.parseFloat(style.height) }];
          }),
        );
        // Under 64rem, every lane after the first one has its dashes.
        if (innerWidth < 1024 && dashes.length !== Math.ceil(places.length / 2) - 1)
          return ["the dashes are missing"];
        if (getComputedStyle(nav).backgroundImage !== "none") return ["dashes behind the words"];
        return places
          .filter(({ box }) =>
            dashes.some(({ top, bottom }) => top < box.bottom && bottom > box.top),
          )
          .map(({ text }) => text);
      });
      expect(crossed, path).toEqual([]);
      const lines = await road.getByRole("link").evaluateAll((all) =>
        all.map((one) => {
          const words = document.createRange();
          words.selectNodeContents(one);
          return new Set([...words.getClientRects()].map(({ top }) => Math.round(top))).size;
        }),
      );
      expect(Math.max(...lines), `${path}: every link in one line`).toBe(1);
      const wide = await road.evaluate((nav) => nav.scrollWidth - nav.clientWidth);
      expect(wide, `${path} fits`).toBe(0);
    }
  });

test("a model without the picked year shows the closest one with a price", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Año").selectOption("2019");
  await lookUp(page, "Reinita");
  await expect(page.getByLabel("Año").locator("option:checked")).toHaveText("2020");
  // The year someone chose comes back with a model that has it.
  await lookUp(page, "Yagrumo");
  await expect(page.getByLabel("Año").locator("option:checked")).toHaveText("2019");
});

test("the name of the site leads to the top, with the picked car", async ({ page }) => {
  await page.goto("/");
  await lookUp(page, "Reinita");
  await page.getByRole("banner").getByRole("link", { name: "Puerto Rico Car Market" }).click();
  await expect(page).toHaveURL("/?carro=yunque-reinita-2021");
  await expect(page.getByLabel("Modelo").locator("option:checked")).toHaveText("Reinita");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

// Laptops: the point is one car longer than the other, so they must be seen together.
for (const size of ["1280x720", "1366x768", "1440x900", "1920x1080"])
  test(`both cars, both prices, and the badge fit on one screen, ${size}`, async ({ page }) => {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    for (const path of HOMES) {
      await page.goto(`${path}?carro=cordillera-flamboyan-cross-2021`);
      await page.locator("a[href^='#finding']").last().click();
      const section = page.locator("section", { has: page.getByTestId("finding") });
      for (const car of await section.getByRole("radio").all()) {
        await car.check({ force: true });
        for (const part of [
          page.getByTestId("finding"),
          page.getByTestId("here-price"),
          section.locator(".car-scene").first(),
          page.getByTestId("us-price"),
          section.locator(".car-scene").last(),
          section.getByRole("link", { name: "Auto.dev" }),
        ])
          await expect(part).toBeInViewport({ ratio: 0.98 });
        const room = await section.evaluate((all) => {
          const letters = document.createRange();
          letters.selectNodeContents(all.querySelector("h2") as Element);
          const chart = all.querySelector("fieldset") as Element;
          const notice = document.querySelector("main > .sticky") as Element;
          return {
            beside: chart.getBoundingClientRect().left - letters.getBoundingClientRect().right,
            above: chart.getBoundingClientRect().top - notice.getBoundingClientRect().bottom,
          };
        });
        expect(room.above, "pixels between the notice and the chart").toBeGreaterThan(0);
        expect(room.beside, "pixels between the headline and the chart").toBeGreaterThan(24);
      }
    }
  });

// The sizes of real phones, a tablet, and two computers.
for (const size of ["320x640", "360x740", "412x732", "412x839", "768x1024", "1366x768", "1440x900"])
  test(`the link to the comparison shows both prices and the whole car, ${size}`, async ({
    page,
  }) => {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.getByRole("link", { name: "Compáralo con Estados Unidos" }).click();
    const grown = () =>
      page
        .locator(".car")
        .first()
        .evaluate((car) => Number(getComputedStyle(car).getPropertyValue("--grown")));
    await expect.poll(grown, "the car is at full length on arrival").toBe(1);
    // A bit lower, both prices are in sight at once, and nothing covers them.
    const hidden = await page.evaluate(async () => {
      const [here, us] = ["here-price", "us-price"].map(
        (id) => document.querySelector(`[data-testid=${id}] .figure`) as Element,
      );
      const outOfSight = () =>
        [here, us]
          .filter((price) => {
            const { left, top, right, bottom } = price.getBoundingClientRect();
            return [top + 2, bottom - 2].some(
              (y) => !price.contains(document.elementFromPoint((left + right) / 2, y)),
            );
          })
          .map((price) => price.textContent);
      window.scrollBy({ top: here.getBoundingClientRect().top - 130, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return outOfSight();
    });
    expect(hidden, "prices out of sight").toEqual([]);
    expect(await grown()).toBe(1);
  });

test("the price over the US one is in front of the car, and the car stays whole", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const scene = page.locator(".car-scene").first();
  const boxes = () =>
    scene.evaluate((all) => {
      const rightOf = (part: string) =>
        (all.querySelector(part) as Element).getBoundingClientRect().right;
      const us = all.querySelector(".car-line") as Element;
      return {
        whole: rightOf(".car-body"),
        more: rightOf(".car-more"),
        us: us.getBoundingClientRect().left,
      };
    });
  const { whole, more, us } = await boxes();
  expect(Math.abs(whole - us), "the car ends at the US price").toBeLessThan(4);
  expect(more - us, "the red part goes past it").toBeGreaterThan(40);
  await page.getByRole("radio", { name: /^Yunque Reinita/ }).check({ force: true });
  await expect.poll(async () => (await boxes()).whole).toBeLessThan(us - 15);
});

test("the car stretches from its US price on the way down", async ({ page }) => {
  await page.goto("/");
  const stretch = (part: number) =>
    page.evaluate(async (part) => {
      const car = document.querySelector(".car") as SVGElement;
      const scene = car.closest("svg") as SVGElement;
      window.scrollTo(0, 0);
      window.scrollTo(0, scene.getBoundingClientRect().top - window.innerHeight * part);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return new DOMMatrix(getComputedStyle(car.querySelector(".car-extra") as Element).transform)
        .a;
    }, part);
  expect(await stretch(0.98), "same as in the US at first").toBeLessThan(0.05);
  expect(await stretch(0.3), "longer once it is in sight").toBeGreaterThan(0.5);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await stretch(0.98), "already long without motion").toBeGreaterThan(0.5);
});

test("picking a car doesn't scroll the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  const cars = page.getByRole("radio");
  await cars.first().focus();
  const start = await page.evaluate(() => window.scrollY);
  // These rows are already in sight, so there is no reason to move.
  for (let row = 1; row < 5; row++) {
    await page.keyboard.press("ArrowDown");
    await expect(cars.nth(row)).toBeChecked();
    expect(await page.evaluate(() => window.scrollY), `row ${row + 1}`).toBe(start);
  }
});

test("nothing is cut off with large letters", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of HOMES) {
      await page.goto(path);
      // A phone can write everything at twice the size.
      for (const size of width < 390 ? [24] : [24, 32]) {
        await page.addStyleTag({ content: `html { font-size: ${size}px }` });
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        const which = `${path}, ${width}, letters of ${size}`;
        expect(extra, `${which}: pixels wider than the screen`).toBeLessThanOrEqual(0);
        const copy = await page.getByRole("button", { name: /^Cop/ }).boundingBox();
        const title = await page.getByTestId("answer").locator("p").first().boundingBox();
        if (!copy || !title) throw new Error("Something is missing on the page");
        const apart = copy.x >= title.x + title.width || copy.y >= title.y + title.height;
        expect(apart, `${which}: the link is beside the title or under it`).toBe(true);
      }
    }
  }
});

test("the chart works with only a keyboard", async ({ page }) => {
  await page.goto("/en");
  const first = page.getByRole("radio", { name: /^Yunque Coquí: / });
  for (let i = 0; i < 20; i++) {
    if (await first.evaluate((radio) => radio === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(first).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const second = page.getByRole("radio", { name: /^Borikén Guaraguao: / });
  await expect(second).toBeChecked();
  await expect(page.getByTestId("finding")).toHaveText(
    "A used Borikén Guaraguao costs 21% more here.",
  );
  const outline = await second.evaluate((radio) => getComputedStyle(radio).outlineStyle);
  expect(outline, "shows where the keyboard is").toBe("solid");
});

// A phone, a small one, and tablets, where the car stays on top. On a computer, it doesn't.
for (const size of ["412x839", "320x640", "768x1024", "900x700", "1023x700", "1280x720"])
  test(`the car that stays on top never covers the row a keyboard is on, ${size}`, async ({
    page,
  }) => {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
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
      expect(covered, `${size}, step ${step}`).toBe(false);
    }
    // One more step back is the badge. It must not be under the car either.
    await cars.first().focus();
    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("link", { name: "Powered by Auto.dev" })).toBeFocused();
    const hidden = await page.evaluate(() => {
      const { left, top, width, height } = (
        document.activeElement as HTMLElement
      ).getBoundingClientRect();
      const seen = document.elementFromPoint(left + width / 2, top + height / 2);
      return !document.activeElement?.contains(seen);
    });
    expect(hidden, `${size}, the badge`).toBe(false);
  });

test("a screen reader gets every number, how many ads, and the date", async ({ page }) => {
  await page.goto("/");
  const chart = page.getByRole("group", { name: "Escoge otro carro" });
  await expect(chart.getByRole("radio")).toHaveCount(7);
  for (const name of [
    "Yunque Coquí: 28% más caro aquí, 71 anuncios aquí y 240 en Estados Unidos",
    "Cordillera Ceiba: mismo precio aquí, 19 anuncios aquí y 131 en Estados Unidos",
    "Borikén Múcaro: 5% más barato aquí, 29 anuncios aquí y 148 en Estados Unidos",
  ])
    await expect(chart.getByRole("radio", { name, exact: true })).toHaveCount(1);
  await expect(chart).toContainText("Puerto Rico, al 28 de diciembre de 2026");
  await expect(chart).toContainText("Estados Unidos, al 1 de diciembre de 2026");

  await chart.getByRole("radio", { name: /^Borikén Múcaro/ }).check({ force: true });
  // "aria-live" is what makes a screen reader say the new prices out loud.
  const [here, us] = ["here-price", "us-price"].map((id) => page.getByTestId(id));
  await expect(here).toHaveAttribute("aria-live", "polite");
  await expect(here).toContainText("$17,100");
  await expect(here).toContainText("$900 menos que allá");
  await expect(us).toHaveAttribute("aria-live", "polite");
  await expect(us).toContainText("$18,000");
});

// The narrowest phone, a common one, a tablet, the smallest computer, and a big one.
for (const width of [320, 390, 768, 1024, 1280, 1920])
  for (const path of HOMES)
    test(`every headline fits, and picking a car moves nothing: ${path}, ${width} pixels wide`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const cars = page.getByRole("radio");
      let start: number | undefined;
      for (let i = 0; i < (await cars.count()); i++) {
        await cars.nth(i).check({ force: true });
        const { text, room, top } = await page.evaluate(() => {
          const title = document.querySelector("[data-testid=finding]") as HTMLElement;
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
    });

test("the searched car on Home leads to its page, with its year", async ({ page }) => {
  await page.goto("/?carro=yunque-reinita-2020");
  await page.getByRole("link", { name: "Por millas" }).click();
  await expect(page).toHaveURL(/\/carro\/yunque-reinita\?anio=2020(&millas=50000)?$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Yunque Reinita");
  await expect(year(page).locator("option:checked")).toHaveText("2020");
  await page.goBack();
  await expect(page).toHaveURL(/\?carro=yunque-reinita-2020$/);
  await expect(page.getByTestId("answer")).toContainText("$10,500 a $11,900");
});

test("coming back to Home by a link also shows what a reload shows", async ({ page }) => {
  const town = page.getByLabel("Busca tu pueblo").filter({ visible: true });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const usual = page.getByTestId("answer").filter({ visible: true });
  const before = await usual.innerText();
  await year(page).selectOption("2023");
  await expect(page).toHaveURL(/carro=yunque-coqui-2023/);
  const first = await town.locator("option:checked").innerText();
  await town.selectOption("Ponce");
  await expect(page).toHaveURL(/pueblo=ponce/);
  await page.getByRole("link", { name: "Por millas" }).filter({ visible: true }).click();
  // Home's own address also has the car, as "?carro=". Without the slash, this wouldn't wait.
  await expect(page).toHaveURL(/\/carro\/yunque-coqui/);
  await page.getByRole("banner").getByRole("link", { name: "Puerto Rico Car Market" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(year(page).locator("option:checked")).toHaveText("2021");
  await expect(usual).toHaveText(before, { useInnerText: true });
  await expect(town.locator("option:checked")).toHaveText(first);
});

test("a make picked the moment the page appears keeps the year in the address", async ({
  page,
}) => {
  await page.goto("/?carro=yunque-reinita-2020");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const watch = new MutationObserver(() => {
      const list = [...document.querySelectorAll("select")].find(
        (one) => one.labels?.[0]?.textContent?.trim() === "Make" || one.ariaLabel === "Make",
      );
      if (!list) return;
      watch.disconnect();
      list.selectedIndex = [...list.options].findIndex(({ text }) => text === "Cordillera");
      list.dispatchEvent(new Event("change", { bubbles: true }));
    });
    watch.observe(document.body, { childList: true, subtree: true });
  });
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/en?carro=cordillera-flamboyan-cross-2020");
  await expect(year(page).locator("option:checked")).toHaveText("2020");
});
