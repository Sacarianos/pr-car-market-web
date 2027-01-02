import { expect, test } from "vitest";
import type { Region } from "@/data/types";
import { findingOf } from "@/lib/region-finding";

const region = (name: string, middle: number, countsAs: "more" | "less" | "same" = "same") =>
  ({
    name,
    ads: { all: 200, compared: 100 },
    result: { middle, difference: 1, countsAs },
  }) satisfies Region;
const few: Region = { name: "Centro", ads: { all: 30, compared: 20 } };

test("only the answer of pr-car-market makes a region different", () => {
  expect(findingOf([region("Sur", 9000), region("Metro", 28_000)])).toEqual({
    more: [],
    less: [],
    priciest: "Metro",
    only: undefined,
  });
  expect(
    findingOf([region("Sur", 9000, "more"), region("Metro", 9000, "less"), region("Este", 1)]),
  ).toMatchObject({ more: ["Sur"], less: ["Metro"] });
});

test("two regions with the same price are not the priciest", () => {
  expect(findingOf([region("Sur", 9000), region("Metro", 9000)])?.priciest).toBeUndefined();
});

test("a region without an answer is not in the whole island", () => {
  expect(findingOf([few, region("Sur", 9000), region("Metro", 9500)])).toMatchObject({
    only: ["Sur", "Metro"],
    priciest: undefined, // Centro could be pricier.
  });
  expect(findingOf([few])).toBeUndefined();
  expect(findingOf([])).toBeUndefined();
});
