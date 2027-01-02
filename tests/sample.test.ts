import { expect, test } from "vitest";
import {
  adsByTown,
  allAds,
  comparisons,
  models,
  placeByTown,
  previews,
  regionByTown,
  regions,
  sampleCars,
  sampleVersus,
} from "@/data/sample";
import { pricesByModel } from "@/data/sample-prices";
import { towns } from "@/data/towns";
import { MILES } from "@/data/types";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";

test("the made-up numbers agree with each other and follow the rules", () => {
  for (const { model, gap, example, ads } of comparisons) {
    expect(ads.here, `${model}: fewer than 8 ads means no comparison`).toBeGreaterThanOrEqual(8);
    if (!example) continue;
    const { here, us, apart } = example;
    expect(example.ads.here, model).toBeLessThanOrEqual(ads.here);
    expect(example.ads.us, model).toBeLessThanOrEqual(ads.us);
    expect(Math.round((here / us - 1) * 100), model).toBe(gap);
    expect(Math.abs(here - us), model).toBe(apart);
    expect(example.ads.here, `${model}: no example either`).toBeGreaterThanOrEqual(8);
  }
  const gaps = comparisons.map(({ gap }) => gap);
  expect(gaps, "most expensive here first").toEqual([...gaps].sort((a, b) => b - a));
});

test("the full list has every car once, and counts the ones that cost more here", () => {
  const { compared, pricier, uncompared, others } = sampleVersus;
  expect(compared.filter(({ gap }) => gap > 0)).toHaveLength(pricier);
  const names = [...compared, ...uncompared, ...others].map(nameOf);
  expect(names.sort()).toEqual(sampleCars.cars.map(nameOf).sort());
  for (const { model, ads, noDriveAds = ads.here } of compared) {
    expect(noDriveAds, model).toBeGreaterThanOrEqual(ads.here / 2);
    expect(noDriveAds, model).toBeLessThanOrEqual(ads.here);
  }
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

test("the comparison and the search are about the same cars, and never show one price twice", () => {
  for (const { make, model, body, example } of comparisons) {
    const same = models.find((other) => nameOf(other) === nameOf({ make, model }));
    expect(same?.body, model).toBe(body);
    if (!example) continue;
    const dealers = same?.years.find((other) => other.year === example.year)?.price?.dealers;
    // Only the ads that say their miles are compared, and their price is for those miles.
    expect(example.ads.here, model).toBeLessThan(dealers?.ads ?? 0);
    expect(example.here, `${model}: one price with two numbers of ads`).not.toBe(dealers?.price);
    expect(Math.abs(example.here / (dealers?.price ?? 0) - 1), model).toBeLessThan(0.05);
  }
});

test("the prices under the picture are where its columns end", () => {
  for (const { model, years } of models)
    for (const { year, price } of years) {
      if (!price) continue;
      const column = (price.high - price.low) / 4;
      const which = `${model} ${year}`;
      expect(Math.abs(price.low - 3 * column - (price.under ?? 0)), which).toBeLessThan(1);
      expect(Math.abs(price.high + 3 * column - price.over), which).toBeLessThan(1);
    }
});

test("every town on the map has its ads, and they add up", () => {
  expect(Object.keys(adsByTown).sort()).toEqual(towns.map(({ name }) => name).sort());
  expect(sum(Object.values(adsByTown))).toBe(allAds);
  for (const [town, ads] of Object.entries(adsByTown))
    expect(placeByTown[town], town).toBe(
      1 + Object.values(adsByTown).filter((other) => other > ads).length,
    );
});

test("every town has its region, and a region counts as different only with 2% or more", () => {
  expect(Object.keys(regionByTown).sort()).toEqual(Object.keys(adsByTown).sort());
  expect([...new Set(Object.values(regionByTown))].sort()).toEqual(regions.map(({ name }) => name));
  for (const { name, ads, result } of regions) {
    const ofTowns = Object.keys(adsByTown).filter((town) => regionByTown[town] === name);
    expect(ads.all, name).toBe(sum(ofTowns.map((town) => adsByTown[town])));
    expect(ads.compared, name).toBeLessThanOrEqual(ads.all);
    if (result?.countsAs === "more") expect(result.difference, name).toBeGreaterThanOrEqual(2);
    if (result?.countsAs === "less") expect(result.difference, name).toBeLessThanOrEqual(-2);
  }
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
  const yearOf = (car: { make: string; model: string; year: number }) =>
    models.find((one) => nameOf(one) === nameOf(car))?.years.find(({ year }) => year === car.year);
  expect(previews.check.price, "a good price").toBeLessThan(
    yearOf(previews.check)?.price?.low ?? 0,
  );
  expect(yearOf(previews.helper)?.price).toBeDefined();
  expect(previews.deal.price, "a deal").toBeLessThan(yearOf(previews.deal)?.price?.low ?? 0);
  const { pay, car: perMonth, months, rate: aYear, cars } = previews.budget;
  expect(perMonth, "a tenth of the pay").toBe(pay / 10);
  // A loan with nothing down.
  const rate = aYear / 100 / 12;
  const covers = (perMonth * (1 - (1 + rate) ** -months)) / rate;
  for (const car of cars)
    expect(yearOf(car)?.price?.dealers.price ?? Infinity, car.model).toBeLessThan(covers);
});

test("the prices by year and miles agree with the rest, and none comes from too few ads", () => {
  expect(Object.keys(pricesByModel)).toEqual(models.map((model) => slugOf(nameOf(model))));
  for (const { model, years, ...car } of models) {
    const byYear = pricesByModel[slugOf(nameOf({ model, ...car }))];
    expect(byYear.map(({ year }) => year)).toEqual(years.map(({ year }) => year));
    for (const { year, similar, prices } of byYear) {
      const which = `${model} ${year}`;
      const near = years.filter((other) => Math.abs(other.year - year) <= 1);
      expect(similar, `${which}: up to a year apart`).toBeLessThanOrEqual(
        sum(near.map(({ ads }) => ads)),
      );
      expect(Boolean(prices), which).toBe(similar >= 8);
      if (!prices) continue;
      const { fewest, most, usual, from, low, middle, high, drop } = prices;
      const last = from + (middle.length - 1) * MILES.step;
      expect(from - fewest, `${which}: starts at the first miles it can`).toBeLessThan(MILES.step);
      expect(from, which).toBeGreaterThanOrEqual(fewest);
      expect(usual > fewest && usual < most, `${which}: the usual miles`).toBe(true);
      expect(last, which).toBe(Math.min(Math.floor(most / MILES.step) * MILES.step, MILES.most));
      expect([low.length, high.length], which).toEqual([middle.length, middle.length]);
      expect(drop, which).toBe(middle[0] - middle[middle.length - 1]);
      for (const [at, price] of middle.entries()) {
        expect(low[at], which).toBeLessThan(price);
        expect(high[at], which).toBeGreaterThan(price);
        expect(price, `${which}: more miles never cost more`).toBeLessThanOrEqual(
          middle[at - 1] ?? price,
        );
      }
    }
  }
});

test("a newer car with the same miles never costs less", () => {
  for (const [model, years] of Object.entries(pricesByModel))
    for (let miles = MILES.fewest; miles <= MILES.most; miles += MILES.step) {
      const prices = years.flatMap(({ prices }) => {
        const price = prices?.middle[(miles - prices.from) / MILES.step];
        return price ? [price] : [];
      });
      expect(prices, `${model} at ${miles}`).toEqual([...prices].sort((a, b) => b - a));
    }
});

test("the comparison with the US never repeats a price of the windshield with other ads", () => {
  for (const { make, model, example } of comparisons) {
    if (!example) continue;
    const year = pricesByModel[slugOf(nameOf({ make, model }))].find(
      (other) => other.year === example.year,
    );
    const close = Math.round((example.miles - (year?.prices?.from ?? 0)) / MILES.step);
    const price = year?.prices?.middle[close] ?? 0;
    expect(example.here, model).not.toBe(price);
    expect(Math.abs(example.here / price - 1), `${model}: about the same car`).toBeLessThan(0.08);
  }
});
