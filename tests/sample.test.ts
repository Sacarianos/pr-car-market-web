import { expect, test } from "vitest";
import { comparisons } from "@/data/sample";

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
