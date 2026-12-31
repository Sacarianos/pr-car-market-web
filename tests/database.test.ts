import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";
import { adsByTown, allAds, comparisons, models, updated } from "@/data/sample";
import { MILES, pricesByModel } from "@/data/sample-prices";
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
    miles_drop: 13,
    year_drop: 14,
  },
  model_prices: { slug: 4, year: 11, miles: 11, low: 11, middle: 11, high: 11, similar_ads: 12 },
  versus_us: {
    slug: 4,
    gap: 15,
    versions: 19,
    example_year: 16,
    example_version: 16,
    example_miles: 16,
    example_here: 17,
    example_us: 17,
    example_apart: 17,
    example_here_ads: 18,
    example_us_ads: 18,
    no_gap_reason: 20,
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
    miles_per_gallon: 24,
    source: 24,
    source_on: 24,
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
const add = async (table: string, row: Record<string, unknown>) => {
  const names = Object.keys(row);
  const places = names.map((_, at) => `$${at + 1}`);
  await db.query(
    `insert into ${table} (${names}) values (${places})`,
    names.map((name) => row[name]),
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
  await add("regions", { region: "Sur" });
  for (const [town, ads] of Object.entries(adsByTown))
    await add("towns", { town, region: "Sur", ads });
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
        similar_ads: similar,
        fewest_miles: prices?.fewest,
        most_miles: prices?.most,
        miles_drop: prices?.drop,
      });
      for (const [at, middle] of prices?.middle.entries() ?? [])
        await add("model_prices", {
          slug,
          year,
          miles: (prices?.from ?? 0) + at * MILES.step,
          low: prices?.low[at],
          middle,
          high: prices?.high[at],
          similar_ads: similar,
        });
    }
  }
  for (const one of comparisons)
    await add("versus_us", {
      slug: slugOf(nameOf(one)),
      gap: one.gap,
      versions: [one.example.version],
      example_year: one.example.year,
      example_version: one.example.version,
      example_miles: one.example.miles,
      example_here: one.example.here,
      example_us: one.example.us,
      example_here_ads: one.ads.here,
      example_us_ads: one.ads.us,
    });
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

test("half of a price can't get in", async () => {
  const year = { slug: "yunque-coqui", year: 1999, dealer_ads: 9, owner_ads: 0, similar_ads: 9 };
  await expect(add("model_years", { ...year, ads: 9, low: 9 })).rejects.toThrow("violates check");
  await expect(
    add("month_results", { month: "2027-04-01", ads: 90, middle: 9, change: 1 }),
  ).rejects.toThrow("violates check");
  await db.exec("delete from versus_us where slug = 'yunque-reinita'");
  const model = { slug: "yunque-reinita" };
  await expect(add("versus_us", model)).rejects.toThrow("violates check");
  await expect(add("versus_us", { ...model, gap: 3 })).rejects.toThrow("violates check");
  await add("versus_us", { ...model, no_gap_reason: "Only 5 ads with a clear version" });
});

test("a phone or an email can't get in", async () => {
  for (const name of ["Coquí 787-555-0100", "(787) 555 0100", "7875550100", "a@example.com"]) {
    await expect(add("regions", { region: name }), name).rejects.toThrow("violates check");
    await expect(
      add("models", { slug: "x", make: "Yunque", model: name, body: "car", ads: 1 }),
      name,
    ).rejects.toThrow("violates check");
  }
  const link =
    "https://www.clasificadosonline.com/UDTransDetail.asp?AutoNumAnuncio=2&tel=7875550100";
  await expect(add("deals", { ...DEAL, link })).rejects.toThrow("violates check");
});
