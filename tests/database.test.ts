import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";
import { readCars, readMarket, readVersus } from "@/data/read-market";
import {
  adsByTown,
  allAds,
  comparisons,
  models,
  moreCars,
  regionByTown,
  regions,
  sampleCars,
  sampleMarket,
  sampleVersus,
  updated,
} from "@/data/sample";
import { pricesByModel } from "@/data/sample-prices";
import { MILES, type YearPrices } from "@/data/types";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";

/**
 * The line of each column in the list of what may go public:
 * https://github.com/Sacarianos/pr-car-market/blob/main/docs/public-data.md
 */
const LINES: Record<string, Record<string, number>> = {
  market: { only_one: 1, ads: 1, ads_on: 2, us_on: 21 },
  regions: { region: 3 },
  towns: { town: 3, region: 3, ads: 3 },
  models: { slug: 4, make: 4, model: 4, body: 4, ads: 5 },
  model_years: {
    slug: 4,
    year: 6,
    ads: 6,
    low: 7,
    high: 7,
    lot_under: 8,
    lot_over: 8,
    lot: 8,
    dealer_ads: 9,
    dealer_price: 9,
    owner_ads: 10,
    owner_price: 10,
    similar_ads: 12,
    fewest_miles: 12,
    most_miles: 12,
    usual_miles: 12,
    miles_drop: 13,
    year_drop: 14,
  },
  model_prices: { slug: 4, year: 11, miles: 11, low: 11, middle: 11, high: 11, similar_ads: 12 },
  versus_us: {
    slug: 4,
    gap: 15,
    here_ads: 18,
    us_ads: 18,
    versions: 19,
    no_gap_reason: 20,
    no_drive_ads: 20,
    example_year: 16,
    example_version: 16,
    example_miles: 16,
    example_here: 17,
    example_us: 17,
    example_apart: 17,
    example_here_ads: 18,
    example_us_ads: 18,
  },
  region_results: {
    region: 22,
    ads_on: 22,
    ads: 22,
    middle: 22,
    difference: 22,
    margin_low: 22,
    margin_high: 22,
    counts_as: 22,
  },
  month_results: {
    slug: 23,
    month: 23,
    ads: 23,
    middle: 23,
    change: 23,
    margin_low: 23,
    margin_high: 23,
    counts_as: 23,
  },
  safety: {
    slug: 24,
    year: 24,
    recalls: 24,
    stars: 24,
    nhtsa_on: 24,
    miles_per_gallon: 24,
    epa_on: 24,
  },
  deals: {
    link: 29,
    slug: 25,
    year: 25,
    miles: 26,
    price: 26,
    percent_under: 27,
    similar_ads: 27,
    town: 28,
    seller: 28,
    checked_on: 30,
  },
};
/** The website may show these. The rest waits until the owner says yes to the Deals page. */
const LAST_PUBLIC_LINE = 24;

const db = new PGlite();
const add = async (
  table: string,
  row: Record<string, unknown>,
  one: Pick<PGlite, "query"> = db,
) => {
  const names = Object.keys(row);
  const places = names.map((_, at) => `$${at + 1}`);
  await one.query(
    `insert into ${table} (${names}) values (${places})`,
    names.map((name) => row[name]),
  );
};
const similarOf = ({ similar, prices }: YearPrices) => ({
  similar_ads: similar,
  fewest_miles: prices?.fewest,
  most_miles: prices?.most,
  usual_miles: prices?.usual,
  miles_drop: prices?.drop,
});
const addPrices = async (
  slug: string,
  { year, similar, prices }: YearPrices,
  one?: Pick<PGlite, "query">,
) => {
  for (const [at, middle] of prices?.middle.entries() ?? [])
    await add(
      "model_prices",
      {
        slug,
        year,
        miles: (prices?.from ?? 0) + at * MILES.step,
        low: prices?.low[at],
        middle,
        high: prices?.high[at],
        similar_ads: similar,
      },
      one,
    );
};
/** Runs as one of the two that can sign in, and leaves everything as it was. */
const as = (role: "website" | "uploader", sql: string) =>
  db.transaction(async (one) => {
    await one.exec(`set local role ${role}`);
    const { rows } = await one.query(sql);
    await one.rollback();
    return rows;
  });

const DEAL = {
  link: "https://www.clasificadosonline.com/UDTransDetail.asp?AutoNumAnuncio=1",
  slug: "yunque-coqui",
  year: 2021,
  miles: 48_000,
  price: 15_900,
  percent_under: 24,
  similar_ads: 138,
  town: "Ponce",
  seller: "owner",
  checked_on: updated.here,
};

// The tables from zero, filled with the made-up cars of the site.
beforeAll(async () => {
  const files = readdirSync("database").filter((name) => name.endsWith(".sql"));
  for (const file of files.sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)))
    await db.exec(readFileSync(`database/${file}`, "utf8"));

  await db.exec("begin");
  await add("market", { ads: allAds, ads_on: updated.here, us_on: updated.us });
  for (const { name } of regions) await add("regions", { region: name });
  for (const [town, ads] of Object.entries(adsByTown))
    await add("towns", { town, region: regionByTown[town], ads });
  for (const { name, ads, result } of regions)
    await add("region_results", {
      region: name,
      ads_on: updated.here,
      ads: ads.compared,
      middle: result?.middle,
      difference: result?.difference,
      margin_low: result && result.difference - 1,
      margin_high: result && result.difference + 1,
      counts_as: result?.countsAs,
    });
  for (const one of models) {
    const slug = slugOf(nameOf(one));
    await add("models", { slug, make: one.make, model: one.model, body: one.body, ads: one.ads });
    for (const { year, similar, prices } of pricesByModel[slug]) {
      const found = one.years.find((other) => other.year === year);
      const { price, lot } = found ?? {};
      await add("model_years", {
        slug,
        year,
        ads: found?.ads ?? 0,
        low: price?.low,
        high: price?.high,
        lot_under: price?.under,
        lot_over: price?.over,
        lot,
        dealer_ads: price?.dealers.ads ?? 0,
        dealer_price: price?.dealers.price,
        owner_ads: price?.owners.ads ?? found?.ads ?? 0,
        owner_price: price?.owners.price,
        ...similarOf({ year, similar, prices }),
      });
      await addPrices(slug, { year, similar, prices });
    }
  }
  for (const one of comparisons) {
    const { versions, noDriveAds } =
      sampleVersus.compared.find(({ model }) => model === one.model) ?? {};
    await add("versus_us", {
      slug: slugOf(nameOf(one)),
      gap: one.gap,
      here_ads: one.ads.here,
      us_ads: one.ads.us,
      versions: `{${versions?.map((one) => `"${one}"`)}}`,
      no_drive_ads: noDriveAds,
      example_year: one.example?.year,
      example_version: one.example?.version,
      example_miles: one.example?.miles,
      example_here: one.example?.here,
      example_us: one.example?.us,
      example_here_ads: one.example?.ads.here,
      example_us_ads: one.example?.ads.us,
    });
  }
  await add("deals", DEAL);
  await db.exec("commit");
}, 30_000);

test("the tables have only what is on the list of public data", async () => {
  const { rows } = await db.query<{ name: string; columns: string[] }>(
    `select table_name as name, array_agg(column_name::text order by column_name) as columns
     from information_schema.columns where table_schema = 'public' group by 1`,
  );
  const found = Object.fromEntries(rows.map(({ name, columns }) => [name, columns]));
  const listed = Object.entries(LINES).map(([name, columns]) => [
    name,
    Object.keys(columns).sort(),
  ]);
  expect(found).toEqual(Object.fromEntries(listed));
});

test("the website reads every approved table, and no other", async () => {
  for (const [table, columns] of Object.entries(LINES)) {
    const reading = as("website", `select * from ${table}`);
    if (Object.values(columns).some((line) => line > LAST_PUBLIC_LINE))
      await expect(reading, table).rejects.toThrow("permission denied");
    else await expect(reading, table).resolves.toBeDefined();
  }
  expect(
    await as(
      "website",
      "select middle from model_prices where slug = 'yunque-coqui' and year = 2021 and miles = 50000",
    ),
  ).toEqual([{ middle: 20_900 }]);
});

test("the website can't change anything", async () => {
  for (const table of Object.keys(LINES)) {
    const [column] = Object.keys(LINES[table]);
    for (const change of [
      `delete from ${table}`,
      `truncate ${table}`,
      `update ${table} set ${column} = ${column}`,
      `insert into ${table} default values`,
      `drop table ${table}`,
    ])
      await expect(as("website", change), change).rejects.toThrow(
        /permission denied|must be owner/,
      );
  }
  await expect(as("website", "create table mine (a int)")).rejects.toThrow("permission denied");
  await expect(as("website", "create temporary table mine (a int)")).rejects.toThrow(
    "permission denied",
  );
});

/** What Home gets, after a change that is undone right away. */
const homeAfter = (change = "") =>
  db.transaction(async (one) => {
    await one.exec(change);
    await one.exec("set local role website");
    const market = await readMarket(async (question) => {
      const { rows } = await one.query<Record<string, unknown>>(question);
      return rows;
    });
    await one.rollback();
    return market;
  });

test("Home gets every number as it was uploaded, and a missing one stays missing", async () => {
  expect(await homeAfter()).toEqual(sampleMarket);
});

test("Home leaves out an example that goes the other way, and a price of $0 or less", async () => {
  const { models, comparisons } = await homeAfter(`
    update versus_us set gap = -1 where slug = 'yunque-coqui';
    update model_years set lot_under = -150 where slug = 'yunque-coqui' and year = 2021;
  `);
  const coqui = comparisons.find(({ model }) => model === "Coquí");
  expect(coqui).toMatchObject({ gap: -1, ads: { here: 71, us: 240 } });
  expect(coqui).not.toHaveProperty("example");
  const price = models[0].years.find(({ year }) => year === 2021)?.price;
  expect(price).toMatchObject({ low: 19_000, over: 24_250 });
  expect(price).not.toHaveProperty("under");
});

test("the regions are the ones of the newest update, and without any there are none", async () => {
  const older = await homeAfter(`
    insert into region_results (region, ads_on, ads, middle, difference, margin_low, margin_high, counts_as)
    values ('Sur', '2026-12-01', 400, 9000, 9, 5, 12, 'more')
  `);
  expect(older.regions).toEqual(sampleMarket.regions);
  for (const change of [
    "delete from region_results",
    "update region_results set middle = null, difference = null, margin_low = null, margin_high = null, counts_as = null",
  ])
    expect(await homeAfter(change)).not.toHaveProperty("regions");
});

test("a model without years is nowhere on Home", async () => {
  const { models, comparisons } = await homeAfter(
    "delete from model_years where slug = 'yunque-coqui'",
  );
  for (const cars of [models, comparisons])
    expect(cars.map(({ model }) => model)).not.toContain("Coquí");
});

test("without US prices there is no comparison, and without cars there is no page", async () => {
  const { comparisons, updated } = await homeAfter(
    "delete from versus_us; update market set us_on = null",
  );
  expect(comparisons).toEqual([]);
  expect(updated).toEqual({ here: sampleMarket.updated.here });
  await expect(homeAfter("delete from models")).rejects.toThrow("no numbers yet");
  await expect(homeAfter("delete from market")).rejects.toThrow("no numbers yet");
});

test("US prices without a date aren't shown, and neither is a map without a town", async () => {
  expect((await homeAfter("update market set us_on = null")).comparisons).toEqual([]);
  await expect(
    homeAfter("delete from deals; delete from towns where town = 'Ponce'"),
  ).rejects.toThrow("no Ponce");
});

/** What the pages of the cars get, after a change that is undone right away. */
const carsAfter = (change = "") =>
  db.transaction(async (one) => {
    for (const { make, model, body, ads, similar, years } of moreCars) {
      const slug = slugOf(nameOf({ make, model }));
      await add("models", { slug, make, model, body, ads }, one);
      // A year with enough similar ads, and still no price.
      const all = similar ? [{ year: 2020, similar }] : years;
      for (const each of all) {
        const row = { slug, year: each.year, ads: 0, dealer_ads: 0, owner_ads: 0 };
        await add("model_years", { ...row, ...similarOf(each) }, one);
        await addPrices(slug, each, one);
      }
    }
    await one.exec(change);
    await one.exec("set local role website");
    const found = await readCars(async (question) => {
      const { rows } = await one.query<Record<string, unknown>>(question);
      return rows;
    });
    await one.rollback();
    return found;
  });

test("the pages of the cars get every number as it was uploaded", async () => {
  const { cars, updated } = await carsAfter();
  expect(updated).toEqual(sampleCars.updated);
  for (const [at, { main, ...car }] of cars.entries()) {
    const { main: expected, ...rest } = sampleCars.cars[at];
    expect(car).toEqual(rest);
    if (expected) expect(main, car.model).toBe(expected);
  }
  expect(cars).toHaveLength(sampleCars.cars.length);
});

test("a car without a price by miles has no page, and Home knows it", async () => {
  const gone = "delete from model_prices where slug = 'yunque-coqui'";
  const { cars } = await carsAfter(gone);
  const coqui = cars.find(({ model }) => model === "Coquí");
  expect(coqui).toMatchObject({ ads: 640, years: [], main: 2021, similar: 138 });
  const { models } = await homeAfter(gone);
  expect(models.filter(({ page }) => !page).map(({ model }) => model)).toEqual(["Coquí"]);
  await expect(carsAfter("delete from model_prices")).rejects.toThrow("no prices by miles yet");
});

test("a year with a hole in its prices shows none, and never one of other miles", async () => {
  const { cars } = await carsAfter(
    "delete from model_prices where slug = 'yunque-coqui' and year = 2021 and miles = 50000",
  );
  const years = cars.find(({ model }) => model === "Coquí")?.years;
  expect(years?.find(({ year }) => year === 2021)).toEqual({ year: 2021, similar: 138 });
  expect(years?.find(({ year }) => year === 2022)?.prices).toBeDefined();
});

test("a car's page has no US number without its date, nor an example that goes the other way", async () => {
  const coquiAfter = async (change: string) =>
    (await carsAfter(change)).cars.find(({ model }) => model === "Coquí");
  expect(await coquiAfter("update market set us_on = null")).not.toHaveProperty("comparison");
  const other = await coquiAfter("update versus_us set gap = -1 where slug = 'yunque-coqui'");
  expect(other?.comparison).toMatchObject({ gap: -1 });
  expect(other?.comparison).not.toHaveProperty("example");
});

/** The full list, after a change that is forgotten right away. */
const versusAfter = (change = "") =>
  db.transaction(async (one) => {
    for (const { make, model, body, ads } of moreCars)
      await add("models", { slug: slugOf(nameOf({ make, model })), make, model, body, ads }, one);
    for (const { reason, ...car } of sampleVersus.uncompared)
      await add(
        "versus_us",
        { slug: slugOf(nameOf(car)), here_ads: 0, no_gap_reason: reason },
        one,
      );
    await one.exec(change);
    await one.exec("set local role website");
    const found = await readVersus(async (question) => {
      const { rows } = await one.query<Record<string, unknown>>(question);
      return rows;
    });
    await one.rollback();
    return found;
  });

test("the full list gets every number as it was uploaded", async () => {
  expect(await versusAfter()).toEqual(sampleVersus);
});

test("the full list works before its new column is there, and when all are compared", async () => {
  const { compared } = await versusAfter("alter table versus_us drop column no_drive_ads");
  expect(compared).toHaveLength(comparisons.length);
  expect(compared.filter(({ noDriveAds }) => noDriveAds)).toEqual([]);
  expect((await versusAfter("delete from versus_us where gap is null")).uncompared).toEqual([]);
});

test("the full list never comes without the date of its US prices, nor empty", async () => {
  for (const change of [
    "update market set us_on = null",
    "delete from versus_us where gap is not null",
    "delete from market",
  ])
    await expect(versusAfter(change), change).rejects.toThrow("no comparison with the US yet");
});

test("the laptop replaces every number, and can't change the tables", async () => {
  const tables = Object.keys(LINES);
  // What others point to goes last.
  const empty = tables.toReversed().map((table) => `delete from ${table};`);
  const left = tables.map((table) => `(select count(*) from ${table})`).join(" + ");
  await db.transaction(async (one) => {
    await one.exec(`set local role uploader; ${empty.join(" ")}`);
    await one.exec(
      `insert into regions values ('Sur'); insert into towns values ('Ponce', 'Sur', 9)`,
    );
    const { rows } = await one.query(`select ${left} as rows`);
    expect(rows).toEqual([{ rows: 2 }]);
    await one.rollback();
  });
  for (const table of tables)
    await expect(as("uploader", `drop table ${table}`), table).rejects.toThrow("must be owner");
  await expect(as("uploader", "create table mine (a int)")).rejects.toThrow("permission denied");
});

test("a price from fewer than 8 ads can't get in", async () => {
  const year = { slug: "yunque-coqui", year: 1999 };
  const none = { ads: 0, dealer_ads: 0, owner_ads: 0, similar_ads: 0 };
  const price = { low: 1, high: 2, lot_under: 1, lot_over: 2, lot: Array(12).fill(0) };
  const few = { ...year, ...none, ads: 7, dealer_ads: 7 };
  await expect(add("model_years", { ...few, ...price })).rejects.toThrow("violates check");
  await expect(add("model_years", { ...few, dealer_price: 9 })).rejects.toThrow("violates check");
  await expect(add("model_years", { ...few, year_drop: 9 })).rejects.toThrow("violates check");
  const at = { ...year, miles: 50_000, low: 1, middle: 2, high: 3 };
  await expect(add("model_prices", { ...at, similar_ads: 7 })).rejects.toThrow("violates check");
  // Nor one that says more ads than its year has.
  await expect(
    add("model_prices", { ...at, year: 2021, miles: 150_000, similar_ads: 999 }),
  ).rejects.toThrow("violates foreign key");
});

test("prices that are far apart, or change their number of ads, get in", async () => {
  const slug = "yunque-coqui";
  const wide = { low: 20_000, high: 82_000, lot_under: -26_500, lot_over: 128_500 };
  const ads = { ads: 15, dealer_ads: 15, owner_ads: 0, similar_ads: 15 };
  await add("model_years", { slug, year: 1998, ...ads, ...wide, lot: Array(12).fill(1) });
  const prices = { miles: 50_000, low: 1, middle: 2, high: 3, similar_ads: 15 };
  await add("model_prices", { slug, year: 1998, ...prices });
  await db.exec("update model_years set similar_ads = 16 where year = 1998");
  const { rows } = await db.query("select similar_ads from model_prices where year = 1998");
  expect(rows).toEqual([{ similar_ads: 16 }]);
});

test("a drop can be missing while the miles are known, and never the other way around", async () => {
  const year = { slug: "yunque-coqui", year: 1997, ads: 9, dealer_ads: 9, owner_ads: 0 };
  const miles = { similar_ads: 9, fewest_miles: 8000, most_miles: 90_000, usual_miles: 30_000 };
  await add("model_years", { ...year, ...miles });
  const next = { ...year, year: 1996, similar_ads: 9 };
  await expect(add("model_years", { ...next, miles_drop: 900 })).rejects.toThrow("violates check");
  await expect(add("model_years", { ...next, most_miles: 900 })).rejects.toThrow("violates check");
  const { usual_miles: _, ...noUsual } = miles;
  await expect(add("model_years", { ...next, ...noUsual })).rejects.toThrow("violates check");
  await expect(add("model_years", { ...next, ...miles, usual_miles: 91_000 })).rejects.toThrow(
    "violates check",
  );
  // The miles of one ad aren't for everyone to see.
  await expect(add("model_years", { ...next, ...miles, similar_ads: 7 })).rejects.toThrow(
    "violates check",
  );
});

test("half of a price can't get in", async () => {
  const year = { slug: "yunque-coqui", year: 1999, dealer_ads: 9, owner_ads: 0, similar_ads: 9 };
  await expect(add("model_years", { ...year, ads: 9, low: 9 })).rejects.toThrow("violates check");
  const lot = `{1${",null".repeat(10)},5}`;
  await expect(
    db.query(`update model_years set lot = $1 where slug = 'yunque-coqui' and year = 2021`, [lot]),
  ).rejects.toThrow("violates check");
  await expect(
    add("month_results", { month: "2027-04-01", ads: 90, middle: 9, change: 1 }),
  ).rejects.toThrow("violates check");
  await expect(
    add("safety", { slug: "yunque-coqui", year: 2021, recalls: 2 }),
    "without its date",
  ).rejects.toThrow("violates check");
});

test("a model has a gap with enough ads on both sides, or the reason why not", async () => {
  await db.exec("delete from versus_us where slug = 'yunque-reinita'");
  const model = { slug: "yunque-reinita", here_ads: 40 };
  const gap = { ...model, gap: 3, us_ads: 90, versions: "{SE}" };
  const example = {
    example_year: 2021,
    example_version: "SE",
    example_miles: 40_000,
    example_here: 2,
    example_us: 1,
    example_here_ads: 9,
    example_us_ads: 9,
  };
  for (const [why, wrong] of Object.entries({
    "no gap and no reason": model,
    "a gap without its versions": { ...model, gap: 3 },
    "few ads here": { ...gap, here_ads: 7 },
    "few ads there": { ...gap, us_ads: 7 },
    "few ads there in the example": { ...gap, ...example, example_us_ads: 7 },
    "half of an example": { ...gap, example_year: 2021 },
    "a reason in words": { ...model, no_gap_reason: "Juan Auto Sales" },
    "a long text as a version": { ...gap, versions: `{${"a".repeat(61)}}` },
    "no version at all": { ...gap, versions: "{}" },
    "more ads without a drive than ads": { ...gap, no_drive_ads: gap.here_ads + 1 },
    "no ads without a drive": { ...gap, no_drive_ads: 0 },
    "ads without a drive and no gap": { ...model, no_gap_reason: "few_matches", no_drive_ads: 8 },
  }))
    await expect(add("versus_us", wrong), why).rejects.toThrow("violates check");
  const drives = { ...gap, no_drive_ads: gap.here_ads };
  for (const right of [
    { ...gap, ...example },
    gap,
    drives,
    { ...model, no_gap_reason: "few_matches" },
  ]) {
    await add("versus_us", right);
    await db.exec("delete from versus_us where slug = 'yunque-reinita'");
  }
});

test("a phone or an email can't get in, and real names can", async () => {
  const model = { slug: "x", make: "Yunque", model: "Coquí", body: "car", ads: 1 };
  for (const text of [
    "Coquí 787-555-0100",
    "(787) 555 0100",
    "787 - 555 - 0100",
    "7 8 7 5 5 5 0 1 0 0",
    "555-0100",
    "a@example.com",
    "７８７５５５０１００",
    "٧٨٧٥٥٥٠١٠٠",
  ]) {
    await expect(add("regions", { region: text }), text).rejects.toThrow("violates check");
    await expect(add("models", { ...model, model: text }), text).rejects.toThrow("violates check");
    const slug = slugOf(text);
    if (/\d/.test(slug))
      await expect(add("models", { ...model, slug }), slug).rejects.toThrow("violates check");
  }
  const link = `${DEAL.link}&tel=7875550100`;
  await expect(add("deals", { ...DEAL, link })).rejects.toThrow("violates check");
  for (const [make, name] of [
    ["Mercedes-Benz", "C 300"],
    ["Ram", "1500"],
    ["Ford", "F-150"],
    ["Chrysler", "300C"],
    ["Mazda", "3"],
    ["Chrysler", "Town & Country"],
    ["Citroën", "ë-C4 (Sport+)"],
  ])
    await add("models", { ...model, slug: slugOf(`${make} ${name}`), make, model: name });
});
