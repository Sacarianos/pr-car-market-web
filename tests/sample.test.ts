import { expect, test } from "vitest";
import { adsByTown, allAds, comparisons, models, mostAds, previews } from "@/data/sample";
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
      expect(sum(lot), which).toBe(ads);
      expect(lot, which).toHaveLength(12);
      const usual = sum(lot.slice(4, 8)) / ads;
      expect(Math.abs(usual - 0.5), `${which}: the usual price is half of the ads`).toBeLessThan(
        0.1,
      );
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
  const most = Object.keys(adsByTown).sort((a, b) => adsByTown[b] - adsByTown[a]);
  expect(mostAds.towns).toEqual(most.slice(0, 2));
  const together = sum(mostAds.towns.map((town) => adsByTown[town]));
  expect(mostAds.share).toBe(Math.round((together / allAds) * 100));
});

test("a seller's typical price could be the middle one of the ads in the picture", () => {
  for (const { model, years } of models)
    for (const { year, price, lot } of years) {
      if (!price || !lot) continue;
      const step = (price.high - price.low) / 4;
      for (const seller of [price.dealers, price.owners]) {
        if (!seller.price) continue;
        const column = Math.floor((seller.price - price.low) / step) + 4;
        const at = Math.min(Math.max(column, 0), 11);
        const half = Math.floor(seller.ads / 2);
        const which = `${model} ${year}: ${seller.price}`;
        expect(sum(lot.slice(0, at + 1)), `${which}, ads up to it`).toBeGreaterThanOrEqual(half);
        expect(sum(lot.slice(at)), `${which}, ads from it on`).toBeGreaterThanOrEqual(half);
      }
    }
});

test("the previews of the next pages agree with the rest", () => {
  const yearOf = ({ model, year }: { model: string; year: number }) =>
    models.find((one) => one.model === model)?.years.find((one) => one.year === year);
  expect(previews.check.price, "a good price").toBeLessThan(
    yearOf(previews.check)?.price?.low ?? 0,
  );
  expect(yearOf(previews.helper)?.ads).toBe(previews.helper.ads);
  expect(previews.deal.price, "a deal").toBeLessThan(yearOf(previews.deal)?.price?.low ?? 0);
  for (const car of previews.budget.cars) expect(yearOf(car)?.price, car.model).toBeDefined();
  expect(previews.budget.car, "a tenth of the pay").toBe(previews.budget.pay / 10);
});
