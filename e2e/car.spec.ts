import { expect, type Page, test } from "@playwright/test";
import { touching } from "./touching";

const COQUI = ["/carro/yunque-coqui", "/en/car/yunque-coqui"];
const CEIBA = ["/carro/cordillera-ceiba", "/en/car/cordillera-ceiba"];
const CARS = [
  "yunque-coqui",
  "cordillera-flamboyan-cross",
  "boriken-guaraguao",
  "caguana-pitirre",
  "yunque-yagrumo",
  "yunque-reinita",
  "boriken-mucaro",
  "cordillera-ceiba",
];

const glass = (page: Page) => page.getByTestId("windshield").filter({ visible: true });
const painted = (page: Page) => page.getByTestId("painted").filter({ visible: true });
// Next.js keeps the page in the other language, hidden.
const year = (page: Page) => page.getByLabel(/^(Año|Year)$/).filter({ visible: true });
const miles = (page: Page) => page.getByRole("slider", { name: /^(Millas|Miles)$/ });

test("changing the year or the miles changes the price on the windshield", async ({ page }) => {
  for (const path of COQUI) {
    await page.goto(path);
    await expect(painted(page)).toHaveText("$20,900");
    await expect(glass(page)).toContainText("$19,500");
    await expect(glass(page)).toContainText(/138 .*2026/);
    // Newer cars have fewer miles, so the miles come along until someone moves the car.
    await year(page).selectOption("2023");
    await expect(painted(page)).toHaveText("$25,900");
    await expect(glass(page)).toContainText(/2023.*30,000.*59 /);
    await expect(page).toHaveURL(/\?anio=2023$/);
    await page.reload();
    await expect(painted(page)).toHaveText("$25,900");
    await miles(page).fill("80000");
    await expect(painted(page)).toHaveText("$22,000");
    await expect(glass(page)).toContainText("80,000");
    // The rest of the page is about the same car.
    await expect(page.getByTestId("by-miles")).toContainText("$22,000");
    await expect(page.getByTestId("by-year")).toContainText("80,000");
    // The address has it too: it survives a reload.
    await expect(page).toHaveURL(/\?anio=2023&millas=80000$/);
    await page.reload();
    await expect(painted(page)).toHaveText("$22,000");
    await expect(miles(page)).toHaveValue("80000");
    await year(page).selectOption("2021");
    await expect(miles(page), "the visitor chose these").toHaveValue("80000");
  }
});

test("every year starts with its usual miles, not with the same ones", async ({ page }) => {
  for (const car of CARS) {
    await page.goto(`/carro/${car}`);
    await page.waitForLoadState("networkidle");
    const seen: number[] = [];
    for (const label of await year(page).locator("option").allInnerTexts()) {
      await year(page).selectOption(label);
      if (Number(label) <= 2018) continue;
      await expect(painted(page), `${car} ${label}`).toContainText("$");
      seen.push(Number(await miles(page).inputValue()));
    }
    expect(seen, `${car}: older cars have more miles`).toEqual([...seen].sort((a, b) => a - b));
    expect(new Set(seen).size, car).toBeGreaterThan(2);
  }
});

test("a car with too few ads says so and shows no price", async ({ page }) => {
  for (const [path, few] of [
    [CEIBA[0], "Solo 4 anuncios parecidos"],
    [CEIBA[1], "Only 4 similar ads"],
  ]) {
    await page.goto(path);
    await year(page).selectOption("2018");
    await expect(glass(page)).toContainText(few);
    await expect(glass(page)).toContainText("2026");
    await expect(glass(page)).not.toContainText("$");
    await expect(page.getByTestId("by-miles")).not.toContainText("$");
    // One tap leads to the closest year that has a price.
    await glass(page).getByRole("button").click();
    await expect(year(page).locator("option:checked")).toHaveText("2019");
    await expect(painted(page)).toContainText("$");
    // The button is gone, so a keyboard goes on from the list.
    await expect(year(page)).toBeFocused();
  }
});

test("miles that no similar ad has get no price either", async ({ page }) => {
  await page.goto(`${COQUI[0]}?anio=2023&millas=150000`);
  await expect(glass(page)).toContainText("Ningún anuncio parecido pasa de 88,000 millas");
  await expect(glass(page)).not.toContainText("$");
  // The road ends at its last price, and the chosen miles say that there is none.
  await expect(page.getByTestId("prices")).toHaveText("$27,700$22,000Sin precio");
  await glass(page).getByRole("button", { name: "Ver con 80,000 millas" }).click();
  await expect(painted(page)).toHaveText("$22,000");
  await expect(miles(page)).toBeFocused();
});

test("the language button keeps the car, its year, and its miles", async ({ page }) => {
  await page.goto(COQUI[0]);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(COQUI[1]);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Yunque Coquí");
  await year(page).selectOption("2019");
  await miles(page).fill("100000");
  await expect(page).toHaveURL(/anio=2019&millas=100000$/);
  const price = await painted(page).innerText();
  await page.getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(`${COQUI[0]}?anio=2019&millas=100000`);
  await expect(painted(page)).toHaveText(price);
  await expect(year(page).locator("option:checked")).toHaveText("2019");
});

test("the slider works with only a keyboard, and is read out loud", async ({ page }) => {
  await page.goto(COQUI[0]);
  await miles(page).focus();
  await expect(miles(page)).toHaveAttribute("aria-valuetext", "50,000 millas");
  await page.keyboard.press("ArrowRight");
  await expect(miles(page)).toHaveAttribute("aria-valuetext", "60,000 millas");
  await expect(painted(page)).toHaveText("$20,100");
  await expect(glass(page).locator("[aria-live=polite]")).toContainText("$20,100");
  await expect(page).toHaveURL(/anio=2021&millas=60000$/);
});

test("a keyboard can be seen on the year and on the miles", async ({ page }) => {
  await page.goto(COQUI[0]);
  for (const [control, ringed] of [
    [year(page), ".year-field"],
    [miles(page), ".slider-car"],
  ] as const) {
    await page.keyboard.press("Tab");
    await control.focus();
    const ring = await page
      .locator(ringed)
      .evaluate(
        (one) => `${getComputedStyle(one).outlineStyle} ${getComputedStyle(one).outlineColor}`,
      );
    expect(ring, `${ringed} on the dark hood`).toBe("solid rgb(238, 241, 244)");
  }
});

test("a tap on the road of prices picks those miles", async ({ page }) => {
  await page.goto(COQUI[0]);
  const road = page.getByTestId("road");
  await road.scrollIntoViewIfNeeded();
  const box = await road.boundingBox();
  if (!box) throw new Error("No road");
  await road.click({ position: { x: box.width * 0.9, y: box.height / 2 } });
  await expect(miles(page)).toHaveValue("140000");
  await expect(painted(page)).toHaveText("$15,200");
});

test("scrolling a phone over the slider doesn't change the miles", async ({ page, isMobile }) => {
  test.skip(!isMobile, "only a finger scrolls this way");
  await page.goto(COQUI[0]);
  await miles(page).fill("60000");
  await expect(page).toHaveURL(/millas=60000/);
  const box = await miles(page).boundingBox();
  if (!box) throw new Error("No slider");
  const finger = await page.context().newCDPSession(page);
  const x = box.x + box.width * 0.9;
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
    finger.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y === undefined ? [] : [{ x, y }],
    });
  const start = box.y + box.height / 2;
  await touch("touchStart", start);
  for (let y = start; y > start - 300; y -= 10) await touch("touchMove", y);
  await touch("touchEnd");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(miles(page)).toHaveValue("60000");
  await expect(painted(page)).toHaveText("$20,100");
  // A finger that goes sideways still moves it.
  await page.evaluate(() => window.scrollTo(0, 0));
  await finger.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width * 0.4, y: start }],
  });
  for (let part = 0.4; part <= 1; part += 0.05)
    await finger.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: box.x + box.width * part, y: start }],
    });
  await touch("touchEnd");
  await expect(miles(page)).toHaveValue("150000");
  await expect(page).toHaveURL(/millas=150000$/);
});

test("a scroll over the slider picks nothing", async ({ page, isMobile }) => {
  test.skip(!isMobile, "only a finger scrolls this way");
  const asked = `${COQUI[0]}?anio=1998`;
  await page.goto(asked);
  await page.waitForLoadState("networkidle");
  const notice = page.getByText("Este es el del 2021").filter({ visible: true });
  await expect(notice).toBeVisible();
  const box = await miles(page).boundingBox();
  if (!box) throw new Error("No slider");
  const finger = await page.context().newCDPSession(page);
  const [x, start] = [box.x + box.width * 0.9, box.y + box.height / 2];
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
    finger.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y === undefined ? [] : [{ x, y }],
    });
  await touch("touchStart", start);
  for (let y = start; y > start - 300; y -= 10) await touch("touchMove", y);
  await touch("touchEnd");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(miles(page)).toHaveValue("50000");
  await expect(notice).toBeVisible();
  await expect(page).toHaveURL(asked);
});

test("the price can be read while the miles change", async ({ page }) => {
  await page.goto(COQUI[0]);
  await page.waitForLoadState("networkidle");
  await expect(painted(page)).toHaveCSS("clip-path", "none");
  await miles(page).focus();
  // How much of the price is painted, right after each step.
  const whole = await page.evaluate(async () => {
    const slider = document.querySelector("input[type=range]") as HTMLInputElement;
    const found: string[] = [];
    for (let at = 0; at < 5; at++) {
      slider.stepUp();
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((done) => setTimeout(done, 60));
      const price = document.querySelector("[data-testid=painted]") as HTMLElement;
      found.push(getComputedStyle(price).clipPath);
    }
    return found;
  });
  expect(whole).toEqual(Array(5).fill("none"));
});

test("a tap on the prices by year picks that year, also on its name", async ({ page }) => {
  await page.goto(COQUI[0]);
  const tap = async (picture: string, words: string) => {
    const label = page.getByTestId(picture).getByText(words, { exact: true }).last();
    await label.scrollIntoViewIfNeeded();
    const box = await label.boundingBox();
    if (!box) throw new Error(`No ${words}`);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  await tap("by-year", "$24,200");
  await expect(year(page).locator("option:checked")).toHaveText("2023");
  await expect(painted(page)).toHaveText("$24,200");
  await expect(miles(page), "the price that was tapped is for these").toHaveValue("50000");
  await tap("by-year", "2019");
  await expect(year(page).locator("option:checked")).toHaveText("2019");
  await tap("by-miles", "90,000");
  await expect(miles(page)).toHaveValue("90000");
});

test("the comparison says so when it is about another year or other miles", async ({ page }) => {
  await page.goto(COQUI[0]);
  const section = page.locator("section").filter({ has: page.getByTestId("us-price") });
  const note = "Esta comparación es del 2021, con 45,000 millas.";
  await expect(section).toContainText("El Yunque Coquí 2021");
  await expect(section).not.toContainText(note);
  await year(page).selectOption("2020");
  await expect(section).toContainText(note);
  await year(page).selectOption("2021");
  await expect(section).not.toContainText(note);
  await miles(page).fill("100000");
  await expect(section).toContainText(note);
});

test("a year or miles picked before the page finishes loading are the ones it shows", async ({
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
  await page.goto(COQUI[0], { waitUntil: "domcontentloaded" });
  await year(page).selectOption("2023");
  await miles(page).fill("80000");
  await expect(painted(page)).toHaveText("$20,900");
  release();
  await expect(painted(page)).toHaveText("$22,000");
  await expect(year(page).locator("option:checked")).toHaveText("2023");
});

test("a year picked before the page finishes loading also brings its miles", async ({ page }) => {
  let release = () => {};
  let held = Promise.resolve();
  await page.route("**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  // Miles in the address are the visitor's own, so they stay. A reload shows the same price.
  for (const [asked, price, amount] of [
    ["", "$25,900", "30000"],
    ["?millas=80000", "$22,000", "80000"],
    ["?anio=2022&millas=80000", "$22,000", "80000"],
  ]) {
    held = new Promise((resolve) => {
      release = resolve;
    });
    await page.goto(`${COQUI[0]}${asked}`, { waitUntil: "domcontentloaded" });
    await year(page).selectOption("2023");
    release();
    await expect(painted(page), asked).toHaveText(price);
    await expect(miles(page)).toHaveValue(amount);
    await expect(page).toHaveURL(/anio=2023/);
    await page.reload();
    await expect(painted(page), `${asked}, again`).toHaveText(price);
  }
});

test("the button to a year with a price doesn't choose the miles", async ({ page }) => {
  await page.goto(CEIBA[0]);
  await page.waitForLoadState("networkidle");
  await year(page).selectOption("2018");
  await glass(page).getByRole("button").click();
  await expect(year(page).locator("option:checked")).toHaveText("2019");
  await expect(painted(page)).toContainText("$");
  await expect(page).toHaveURL(/\?anio=2019$/);
  await year(page).selectOption("2023");
  await expect(miles(page), "the usual miles of a 2023").toHaveValue("30000");
});

test("the car is still there after leaving the site and coming back", async ({ page }) => {
  await page.goto(COQUI[0]);
  await year(page).selectOption("2020");
  await miles(page).fill("90000");
  await expect(page).toHaveURL(/anio=2020&millas=90000$/);
  const price = await painted(page).innerText();
  await page.goto("/robots.txt");
  await page.goBack();
  await expect(painted(page)).toHaveText(price);
  await expect(year(page).locator("option:checked")).toHaveText("2020");
  await expect(miles(page)).toHaveValue("90000");
});

test("an address with a year that isn't here says which one it shows", async ({ page }) => {
  await page.goto(`${COQUI[0]}?anio=1998&millas=62000`);
  await expect(page.getByRole("status").first()).toContainText("Este es el del 2021");
  await expect(miles(page), "the closest miles").toHaveValue("60000");
  await year(page).selectOption("2022");
  await expect(page.getByText("Este es el del 2021")).toHaveCount(0);
  await page.goto(`${COQUI[0]}?millas=mucho`);
  await expect(painted(page)).toHaveText("$20,900");
});

test("a car that isn't here is a page that doesn't exist", async ({ page }) => {
  // Never asked for before: only the first answer was wrong once.
  const never = Date.now();
  for (const path of [`/carro/no-${never}`, `/en/car/no-${never}`, "/carro", "/carro/constructor"])
    expect((await page.goto(path))?.status(), path).toBe(404);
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

test("the US car stays while any of it is on the screen", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(COQUI[0]);
  const car = page.locator(".car-scene").last();
  for (const top of [600, 300, 100, 0, -80]) {
    await car.evaluate(
      (drawing, wanted) => window.scrollBy(0, drawing.getBoundingClientRect().top - wanted),
      top,
    );
    const seen = await car.evaluate((drawing) => {
      let opacity = 1;
      for (let part: Element | null = drawing; part; part = part.parentElement)
        opacity *= Number(getComputedStyle(part).opacity);
      return opacity;
    });
    expect(seen, `${top} pixels from the top`).toBe(1);
  }
});

test("the chosen miles stay for the other cars", async ({ page }) => {
  await page.goto(COQUI[0]);
  const ceiba = page.getByRole("link", { name: /Cordillera Ceiba/ });
  // Until the car moves, each one is for its own usual miles, as its page is.
  await expect(ceiba).toHaveAccessibleName(
    /^Cordillera Ceiba 2022 \$28,000 ?, 40,000 millas, 39\sanuncios$/,
  );
  await ceiba.click();
  await expect(page).toHaveURL(/cordillera-ceiba$/);
  await expect(painted(page)).toHaveText("$28,000");
  await page.goto(COQUI[0]);
  await miles(page).fill("50000");
  await miles(page).fill("60000");
  await miles(page).fill("50000");
  await expect(ceiba).toHaveAccessibleName(/^Cordillera Ceiba 2022 \$27,100 ?, 39 anuncios$/);
  await miles(page).fill("70000");
  await expect(ceiba).not.toContainText("$27,100");
  await expect(ceiba).toContainText("$");
  await miles(page).fill("150000");
  await expect(ceiba, "and why").toContainText(/Sin precio.*hasta [\d,]+ millas/);
  await miles(page).fill("60000");
  const price = (await ceiba.innerText()).match(/\$[\d,]+/)?.[0] ?? "";
  await ceiba.click();
  await expect(page).toHaveURL(/cordillera-ceiba\?millas=60000/);
  await expect(painted(page)).toHaveText(price);
});

test("coming back by a link shows the price that a reload shows", async ({ page }) => {
  await page.goto(COQUI[0]);
  await page.waitForLoadState("networkidle");
  await year(page).selectOption("2023");
  await expect(page).toHaveURL(/anio=2023/);
  const others = (car: string) => page.locator(`main a[href$="${car}"]`).filter({ visible: true });
  await others("cordillera-ceiba").first().click();
  await expect(page).toHaveURL(/cordillera-ceiba$/);
  await others("yunque-coqui").first().click();
  await expect(page).toHaveURL(/yunque-coqui$/);
  await expect(year(page).locator("option:checked")).toHaveText("2021");
  await expect(painted(page)).toHaveText("$20,900");
  await page.reload();
  await expect(painted(page)).toHaveText("$20,900");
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
  await page.getByRole("link", { name: "Busca otro carro" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(year(page).locator("option:checked")).toHaveText("2021");
  await expect(usual).toHaveText(before, { useInnerText: true });
  await expect(town.locator("option:checked")).toHaveText(first);
});

test("a quick tap on another car doesn't take the year along", async ({ page }) => {
  // Coquí starts with 2021 and Ceiba with 2022.
  await page.goto(COQUI[0]);
  await page.waitForLoadState("networkidle");
  for (const wait of [0, 60, 120, 160, 180, 190, 200, 220]) {
    await page.evaluate(async (pause) => {
      const seen = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].find((one) => one.checkVisibility());
      const slider = seen("input[type=range]") as HTMLInputElement;
      slider.value === "150000" ? slider.stepDown() : slider.stepUp();
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      slider.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((done) => setTimeout(done, pause));
      seen("a[href*=cordillera-ceiba]")?.click();
    }, wait);
    await expect(page).toHaveURL(/cordillera-ceiba/);
    // Long enough for anything the last page left behind.
    await page.waitForTimeout(400);
    expect(page.url(), `${wait} ms later`).not.toContain("anio=2021");
    await expect(year(page).locator("option:checked"), `${wait} ms later`).toHaveText("2022");
    await page.goto(COQUI[0]);
    await page.waitForLoadState("networkidle");
  }
});

test("on a computer, the same price is as tall in both pictures", async ({ page, isMobile }) => {
  test.skip(isMobile, "on a phone one is over the other");
  for (const path of [COQUI[0], `${COQUI[0]}?anio=2020&millas=120000`]) {
    await page.goto(path);
    await expect(miles(page)).toHaveValue(path.includes("120000") ? "120000" : "50000");
    const [first, second] = await page.evaluate(() =>
      ["by-miles", "by-year"].map((name) => {
        const pillar = document.querySelector(`[data-testid=${name}] .pillar-picked`);
        if (!pillar) throw new Error(`No picked pillar in ${name}`);
        const { top, bottom } = pillar.getBoundingClientRect();
        return { top, bottom };
      }),
    );
    expect(Math.abs(first.top - second.top), `${path}: the price`).toBeLessThan(2);
    expect(Math.abs(first.bottom - second.bottom), `${path}: the ground`).toBeLessThan(2);
  }
});

// The narrowest phone, a common one, a tablet, the smallest computer, and a big one.
for (const size of ["320x640", "390x800", "768x1024", "1024x768", "1280x720", "1920x1000"])
  test(`every car fits, and picking moves nothing, ${size}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    for (const car of CARS)
      for (const path of [`/carro/${car}`, `/en/car/${car}`]) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const measure = () =>
          page.evaluate(() => {
            const inside = (name: string, part = "") => {
              const found = document.querySelector(`[data-testid=${name}]${part}`);
              if (!found) throw new Error(`No ${name}`);
              return found.getBoundingClientRect();
            };
            const [pane, paint] = [inside("windshield"), inside("painted")];
            const controls = inside("controls");
            return {
              side: Math.min(paint.left - pane.left, pane.right - paint.right),
              wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              controls: controls.top + window.scrollY,
              byMiles: inside("road").bottom + window.scrollY,
              byYear: inside("by-year", " svg").bottom + window.scrollY,
            };
          });
        const start = await measure();
        const years = await year(page).locator("option").count();
        for (let index = 0; index < years; index++)
          for (const pick of ["10000", "50000", "150000"]) {
            await year(page).selectOption({ index });
            await miles(page).fill(pick);
            const now = await measure();
            const which = `${path} ${index} ${pick}`;
            expect(now.wide, `${which}: pixels past the screen`).toBeLessThanOrEqual(0);
            expect(now.side, `${which}: room beside the price`).toBeGreaterThan(0);
            expect(now.controls, `${which}: the controls stay put`).toBeCloseTo(start.controls, 0);
            // A tap on a chart can't move it away from the finger.
            expect.soft(now.byMiles, `${which}: the miles stay put`).toBeCloseTo(start.byMiles, 0);
            expect.soft(now.byYear, `${which}: the years stay put`).toBeCloseTo(start.byYear, 0);
          }
      }
  });

for (const size of ["320x640", "360x740", "412x839", "768x1024", "1280x720", "1440x900"])
  test(`the first screen has the price, the year, and the miles, ${size}`, async ({ page }) => {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    for (const path of COQUI) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
      await expect(painted(page)).toBeInViewport({ ratio: 1 });
      await expect(year(page)).toBeInViewport({ ratio: 1 });
      await expect(miles(page)).toBeInViewport({ ratio: 1 });
    }
  });

test("nothing is cut off with large letters", async ({ page }) => {
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of [COQUI[0], `${CEIBA[1]}?anio=2018`]) {
      await page.goto(path);
      if (path.includes("2018")) await expect(painted(page)).toHaveText("No price");
      await page.addStyleTag({ content: "html { font-size: 32px }" });
      const { extra, spilled } = await page.evaluate(() => {
        const pane = document.querySelector("[data-testid=windshield]") as Element;
        const { top, bottom } = pane.getBoundingClientRect();
        return {
          extra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          spilled: [...pane.querySelectorAll("p, button")].filter((text) => {
            const box = text.getBoundingClientRect();
            return box.top < top - 1 || box.bottom > bottom + 1;
          }).length,
        };
      });
      expect(extra, `${path} at ${width}`).toBeLessThanOrEqual(0);
      expect(spilled, `${path} at ${width}: texts out of the glass`).toBe(0);
    }
  }
});

test("the prices in both pictures never touch", async ({ page }) => {
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of [...COQUI, `${CEIBA[0]}?anio=2020&millas=120000`]) {
      await page.goto(path);
      if (path.includes("120000")) await expect(miles(page)).toHaveValue("120000");
      await page.evaluate(() => document.fonts.ready);
      for (const picture of ["by-miles", "by-year"])
        expect(
          await touching(page.getByTestId(picture)),
          `${picture} on ${path}, ${width}`,
        ).toEqual([]);
    }
  }
});

test("a screen reader gets every price by miles", async ({ page }) => {
  await page.goto(COQUI[0]);
  const list = page.getByTestId("by-miles").getByRole("listitem");
  await expect(list).toHaveCount(14);
  await expect(list.first()).toHaveText("10,000 millas: $24,000");
});
