import { expect, type Page, test } from "@playwright/test";

const PAGES = ["/aqui-vs-eeuu", "/en/here-vs-us"];
const real = Boolean(process.env.REAL_NUMBERS);

/** Next.js keeps the page before this one, hidden. */
const shown = (page: Page) => page.locator("main").filter({ visible: true });
const rows = (page: Page) => shown(page).getByTestId("versus-car");
const names = (page: Page) => rows(page).getByRole("heading").allInnerTexts();
const gaps = async (page: Page) =>
  (await rows(page).locator(".versus-value [aria-hidden]").allInnerTexts()).map((text) =>
    Number(text.replace("−", "-").replace(/[+%]/g, "")),
  );
const search = (page: Page) => shown(page).getByRole("searchbox");
// On a phone, the orders go away while there is a search.
const order = (page: Page, name: string) =>
  shown(page).getByRole("radio", { name, includeHidden: true });

test("every model has its gap, its ads, and its versions, from the priciest here", async ({
  page,
}) => {
  for (const path of PAGES) {
    await page.goto(path);
    const all = await gaps(page);
    expect(all.length).toBeGreaterThan(5);
    expect(all).toEqual([...all].sort((a, b) => b - a));
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toContainText(
      new RegExp(`^${all.filter((gap) => gap > 0).length} (de|of) ${all.length} `),
    );
    for (const row of await rows(page).allInnerTexts()) {
      expect(row).toMatch(/\d anuncios aquí, \d+ allá|\d ads here, \d+ there/);
      expect(row).toMatch(/(Comparamos|We compared): \S/);
    }
  }
});

test("the badge of Auto.dev is once, right under the first number", async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const badge = page.getByRole("img", { name: "Powered by Auto.dev", exact: true });
    await expect(badge).toHaveCount(1);
    await expect(badge).toBeInViewport({ ratio: 1 });
    const [title, box] = [
      await page.getByRole("heading", { level: 1 }).boundingBox(),
      await badge.boundingBox(),
    ];
    const under = (box?.y ?? 0) - (title?.y ?? 0) - (title?.height ?? 0);
    expect(under).toBeGreaterThanOrEqual(10);
    expect(under).toBeLessThan(40);
  }
});

test("the picture leads to the cheapest and the priciest car", async ({ page }) => {
  await page.goto("/aqui-vs-eeuu");
  const all = await names(page);
  const ends = page.locator("figure").getByRole("link");
  expect(await ends.allInnerTexts()).toEqual([all[all.length - 1], all[0]]);
});

test("every small car is on its own side of the US price", async ({ page }) => {
  await page.goto("/aqui-vs-eeuu");
  const wrong = await rows(page).evaluateAll((all) =>
    all.flatMap((row) => {
      const [car, line] = [".versus-mini", ".chart-us"].map((part) =>
        (row.querySelector(part) as Element).getBoundingClientRect(),
      );
      const gap = row.querySelector(".versus-value [aria-hidden]")?.textContent ?? "";
      const right = gap.startsWith("+") ? car.left >= line.right - 1 : car.right <= line.left + 1;
      return gap === "0%" || right ? [] : [row.textContent];
    }),
  );
  expect(wrong).toEqual([]);
});

test("the four orders work", async ({ page }) => {
  await page.goto("/aqui-vs-eeuu");
  const start = await names(page);
  await order(page, "Más baratos aquí").check({ force: true });
  const cheaper = await gaps(page);
  expect(cheaper).toEqual([...cheaper].sort((a, b) => a - b));
  await expect(page).toHaveURL(/orden=cheaper/);
  await order(page, "Más anuncios").check({ force: true });
  const ads = (await rows(page).allInnerTexts()).map((text) =>
    Number(text.match(/([\d,]+) anuncios aquí/)?.[1].replace(",", "")),
  );
  expect(ads).toEqual([...ads].sort((a, b) => b - a));
  await order(page, "Nombre").check({ force: true });
  const byName = await names(page);
  expect(byName).toEqual([...byName].sort((a, b) => a.localeCompare(b, "es")));
  await order(page, "Más caros aquí").check({ force: true });
  expect(await names(page)).toEqual(start);
  await expect(page).toHaveURL(/aqui-vs-eeuu$/);
});

test.describe("with the made-up cars", () => {
  test.skip(real, "they are made up");

  test("the list says where the cars go to the other side of the US price", async ({ page }) => {
    await page.goto("/aqui-vs-eeuu");
    const turns = shown(page).locator(".versus-turn");
    await expect(turns).toHaveText(["1 modelo pide lo mismo aquí", "2 modelos piden menos aquí"]);
    await order(page, "Más baratos aquí").check({ force: true });
    await expect(turns).toHaveText(["1 modelo pide lo mismo aquí", "4 modelos piden más aquí"]);
    await order(page, "Nombre").check({ force: true });
    await expect(turns).toHaveCount(0);
  });

  test("on a phone, the answer of a search fits over the keyboard", async ({ page, isMobile }) => {
    test.skip(!isMobile, "a computer has no keyboard on the screen");
    await page.setViewportSize({ width: 390, height: 440 });
    await page.goto("/aqui-vs-eeuu");
    await search(page).tap();
    await search(page).fill("coquí");
    await expect(rows(page)).toHaveCount(1);
    await expect(search(page)).toBeInViewport({ ratio: 1 });
    await expect(rows(page).locator(".versus-value")).toBeInViewport({ ratio: 1 });
    // And the box stays where it was, with one result or with none.
    const before = (await search(page).boundingBox())?.y ?? 0;
    for (const text of ["c", "xyz", "yunque"]) {
      await search(page).fill(text);
      expect(Math.abs(((await search(page).boundingBox())?.y ?? 0) - before), text).toBeLessThan(2);
    }
    // The reason why a car isn't compared is as close.
    await search(page).fill("carey");
    await expect(page.getByRole("heading", { name: "Sin comparar" })).toBeInViewport();
  });

  test("an unsure number says why", async ({ page }) => {
    await page.goto("/aqui-vs-eeuu");
    const row = (name: string) => rows(page).filter({ hasText: name });
    await expect(row("Cordillera Ceiba")).toContainText("Pocos anuncios aquí");
    await expect(row("Yunque Yagrumo")).toContainText(
      "30 anuncios aquí no dicen si son 4x2, 4x4 o AWD: puede cambiar.",
    );
    // The cheapest car is also in the picture, with the same reasons.
    await expect(page.locator("figure")).toContainText("Pocos anuncios aquí: puede cambiar.");
    await expect(page.locator("figure")).toContainText("12 anuncios aquí no dicen si son 4x2");
    await expect(row("Yunque Coquí")).not.toContainText(/Pocos|4x2/);
    const without = shown(page).locator("section").last();
    await expect(without).toContainText("Todavía no distinguimos sus versiones.");
    await expect(without).toContainText("Faltan anuncios de la misma versión");
    await expect(without).toContainText(
      "Y otro modelo con pocos anuncios de dealers, o con versiones que todavía no distinguimos.",
    );
  });

  test("the search finds a car however it is written, also one without a comparison", async ({
    page,
  }) => {
    await page.goto("/aqui-vs-eeuu");
    for (const [text, expected, says] of [
      ["coqui", ["Yunque Coquí"], "1 modelo."],
      ["Coquí XSE 2021", ["Yunque Coquí"], "1 modelo. El porciento junta los años desde el 2015."],
      [
        "coquí 2010",
        ["Yunque Coquí"],
        "1 modelo. El porciento no incluye el 2010: solo comparamos desde el 2015.",
      ],
      ["coquí azul", ["Yunque Coquí"], "No hay uno así. Quizás buscas:"],
      [
        "coquí azul 2010",
        ["Yunque Coquí"],
        "El porciento no incluye el 2010: solo comparamos desde el 2015. No hay uno así. Quizás buscas:",
      ],
      ["  COQUÍ yunque ", ["Yunque Coquí"], "1 modelo."],
      ["flamboyancross", ["Cordillera Flamboyán Cross"], "1 modelo."],
      ["caguana carey", [], "No lo comparamos todavía. Abajo está la razón."],
      ["tabonuco xl", [], "No lo comparamos todavía. Abajo está la razón."],
      ["cordillera", ["Cordillera Flamboyán Cross", "Cordillera Ceiba"], "2 modelos."],
      ["xyz", [], "No tenemos ningún carro con ese nombre."],
    ] as const) {
      await search(page).fill(text);
      await expect(shown(page).getByRole("status")).toContainText(says);
      expect(await names(page), text).toEqual(expected);
    }
    // The last search found nothing at all.
    await expect(page.getByRole("heading", { name: "Sin comparar" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Busca cuánto vale cualquier carro" })).toHaveCount(
      1,
    );
    await search(page).fill("carey 2020");
    await expect(shown(page)).toContainText(
      "Pocos anuncios de dealers, o todavía no distinguimos sus versiones.",
    );
    await expect(page.getByRole("link", { name: "Caguana Carey" })).toHaveAttribute(
      "href",
      "/carro/caguana-carey",
    );
    await search(page).fill("tabonuco");
    await expect(page.getByRole("link", { name: "Caguana Tabonuco-XL" })).toBeVisible();
    await search(page).fill("");
    await expect(rows(page)).toHaveCount(7);
    await expect(page).toHaveURL(/aqui-vs-eeuu$/);
  });

  test("only the name of a car goes to the address, not any text", async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (request) => asked.push(request.url(), request.headers().referer ?? ""));
    const clean = async () => {
      await expect(page).toHaveURL(/aqui-vs-eeuu$/);
      expect(asked.filter((url) => url.includes("555"))).toEqual([]);
    };
    await page.goto("/aqui-vs-eeuu");
    for (const text of ["juan 787-555-0100", "coquí 787-555-0100", "7875550100"]) {
      await search(page).fill("coquí");
      await expect(page).toHaveURL(/busca=coqu/);
      await search(page).fill(text);
      await clean();
    }
    // From a link that somebody else made.
    await page.goto("/aqui-vs-eeuu?busca=juan");
    await expect(page).toHaveURL(/aqui-vs-eeuu$/);
  });

  test("the search survives a reload, the other language, and Back, but not a new visit", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ver todos los carros comparados" }).click();
    await expect(page).toHaveURL(/aqui-vs-eeuu$/);
    await order(page, "Nombre").check({ force: true });
    await search(page).fill("yunque");
    const found = ["Yunque Coquí", "Yunque Reinita", "Yunque Yagrumo"];
    await expect.poll(() => names(page)).toEqual(found);
    await page.reload();
    await expect.poll(() => names(page)).toEqual(found);
    await expect(search(page)).toHaveValue("yunque");

    await rows(page).filter({ hasText: "Reinita" }).getByRole("link").click();
    await expect(page).toHaveURL(/carro\/yunque-reinita$/);
    await page.goBack();
    await expect(page).toHaveURL(/busca=yunque/);
    await expect.poll(() => names(page)).toEqual(found);

    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/here-vs-us\?orden=name&busca=yunque/);
    await expect.poll(() => names(page)).toEqual(found);
    await expect(order(page, "Name")).toBeChecked();

    // From another page, by a link: it starts from zero.
    await rows(page).filter({ hasText: "Reinita" }).getByRole("link").click();
    await expect(page).toHaveURL(/car\/yunque-reinita$/);
    await shown(page).getByRole("link", { name: "See every car we compare" }).click();
    await expect(page).toHaveURL(/here-vs-us$/);
    await expect(rows(page)).toHaveCount(7);
    await expect(search(page)).toHaveValue("");
    await expect(order(page, "Priciest here")).toBeChecked();
  });

  test("a search typed before the page's code arrives is kept", async ({ page }) => {
    let release = () => {};
    const wait = new Promise<void>((done) => {
      release = done;
    });
    await page.route(/\/_next\/static\/.*\.js/, async (route) => {
      await wait;
      await route.continue();
    });
    await page.goto("/aqui-vs-eeuu", { waitUntil: "commit" });
    // Without the styles the page still moves, and a tap lands on something else.
    await expect
      .poll(() =>
        shown(page)
          .locator(".list-order")
          .first()
          .evaluate((label) => getComputedStyle(label).cursor)
          .catch(() => ""),
      )
      .toBe("pointer");
    await search(page).fill("yunque");
    await order(page, "Más baratos aquí").check({ force: true });
    release();
    await expect
      .poll(() => names(page))
      .toEqual(["Yunque Reinita", "Yunque Yagrumo", "Yunque Coquí"]);
    await expect(page).toHaveURL(/busca=yunque&orden=cheaper/);
  });

  test("a wrong order in the address is taken out", async ({ page }) => {
    await page.goto("/aqui-vs-eeuu?orden=toString");
    await expect(page).toHaveURL(/aqui-vs-eeuu$/);
    await expect(order(page, "Más caros aquí")).toBeChecked();
    await expect(rows(page)).toHaveCount(7);
  });
});

test("all of a row leads to its car, and a keyboard sees where it is", async ({
  page,
  isMobile,
}) => {
  await page.goto("/aqui-vs-eeuu");
  const row = rows(page).nth(1);
  const link = row.getByRole("link");
  const address = await link.getAttribute("href");
  if (!isMobile) {
    await order(page, "Más caros aquí").focus();
    await page.keyboard.press("Tab");
    await expect(rows(page).first().getByRole("link")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    const ring = await link.evaluate((one) => getComputedStyle(one, "::after").outlineStyle);
    expect(ring).toBe("solid");
  }
  await row.click({ position: { x: 12, y: 60 } });
  await expect(page).toHaveURL(new RegExp(`${address}$`));
});

for (const width of [320, 390, 768, 1024, 1280])
  test(`every row fits and nothing touches, ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    // A phone can write everything at twice the size. A computer then shows the page as a phone.
    for (const path of PAGES)
      for (const letters of width < 1024 ? ["100%", "200%"] : ["100%"]) {
        await page.goto(path);
        const wrong = await page.evaluate(async (letters) => {
          await document.fonts.ready;
          document.documentElement.style.fontSize = letters;
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          const wrong: string[] = [];
          const { scrollWidth, clientWidth } = document.documentElement;
          if (scrollWidth > clientWidth) wrong.push(`page ${scrollWidth - clientWidth} too wide`);
          const wordsOf = (part: Element) => {
            const range = document.createRange();
            range.selectNodeContents(part);
            return range.getBoundingClientRect();
          };
          const touch = (all: DOMRect[]) =>
            all.some((one, at) =>
              all
                .slice(at + 1)
                .some(
                  (other) =>
                    one.left < other.right &&
                    other.left < one.right &&
                    one.top < other.bottom - 1 &&
                    other.top < one.bottom - 1,
                ),
            );
          for (const row of document.querySelectorAll("[data-testid=versus-car]")) {
            const name = row.querySelector("h3")?.textContent;
            const parts = [".versus-name a", ".versus-value [aria-hidden]", ".versus-more"].map(
              (part) => wordsOf(row.querySelector(part) as Element),
            );
            const car = (row.querySelector(".versus-mini") as Element).getBoundingClientRect();
            if (touch([...parts, car])) wrong.push(`${name}: two things touch`);
            if ([...parts, car].some(({ left, right }) => left < 0 || right > clientWidth))
              wrong.push(`${name}: off the screen`);
          }
          const sides = [...document.querySelectorAll(".versus-sides span, .lot-edge")];
          if (sides.some((one) => one.getBoundingClientRect().left < 0))
            wrong.push("a label is cut");
          if (touch([...document.querySelectorAll(".lot-edge")].map(wordsOf)))
            wrong.push("two percents touch");
          if (touch([...document.querySelectorAll(".versus-sides span")].map(wordsOf)))
            wrong.push("two labels touch");
          return wrong;
        }, letters);
        expect(wrong, `${path}, letters at ${letters}`).toEqual([]);
      }
  });
