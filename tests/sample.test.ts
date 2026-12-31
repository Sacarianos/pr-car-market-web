import { expect, test } from "vitest";
import { adsByTown, allAds, comparisons, models } from "@/data/sample";
import { towns } from "@/data/towns";

test("the made-up numbers agree with each other and follow the rules", () => {
  for (const { model, gap, example, ads } of comparisons) {
    const { here, us, apart } = example;
    expect(Math.round((here / us - 1) * 100), model).toBe(gap);
    expect(Math.abs(here - us), model).toBe(apart);
    expect(ads.here, `${model}: fewer than 8 ads means no comparison`).toBeGreaterThanOrEqual(8);
  }
  const gaps = comparisons.map(({ gap }) => gap);
  expect(gaps, "most expensive here first").toEqual([...gaps].sort((a, b) => b - a));
});

const sum = (counts: number[]) => counts.reduce((total, count) => total + count, 0);

test("no price comes from fewer than 8 ads, and every ad is counted once", () => {
  for (const { model, ads, years } of models) {
    expect(sum(years.map((year) => year.ads)), model).toBeLessThanOrEqual(ads);
    for (const { year, ads, price, lot } of years) {
      const which = `${model} ${year}`;
      expect(Boolean(price), which).toBe(ads >= 8);
      expect(Boolean(lot), which).toBe(ads >= 8);
      if (!price || !lot) continue;
      expect(price.low, which).toBeLessThan(price.high);
      expect(sum(lot.cars), which).toBe(ads);
      expect(lot.cars, which).toHaveLength(12);
      expect(price.dealers.ads + price.owners.ads, which).toBe(ads);
      for (const seller of [price.dealers, price.owners])
        expect(Boolean(seller.price), which).toBe(seller.ads >= 8);
    }
  }
  const ads = models.map((model) => model.ads);
  expect(ads, "most listed first").toEqual([...ads].sort((a, b) => b - a));
});

test("a car has the same price and ads in the search and in the comparison", () => {
  for (const { model, body, example, ads } of comparisons) {
    const same = models.find((other) => other.model === model);
    expect(same?.body, model).toBe(body);
    const year = same?.years.find((other) => other.year === example.year);
    expect(year?.price?.dealers, model).toEqual({ price: example.here, ads: ads.here });
  }
});

test("every town on the map has its ads, and they add up", () => {
  expect(Object.keys(adsByTown).sort()).toEqual(towns.map(({ name }) => name).sort());
  expect(sum(Object.values(adsByTown))).toBe(allAds);
});
