import { expect, test } from "vitest";
import { findModels } from "@/lib/find-model";

const models = [
  { slug: "toyota-corolla", versions: ["LE", "SE"] },
  { slug: "toyota-corolla-cross", versions: ["LE"] },
  { slug: "ford-f-150", versions: ["XLT", "KING RANCH"] },
  { slug: "ram-2500" },
  { slug: "mercedes-benz-glc", versions: ["300", "350E"] },
  { slug: "toyota-rav4", versions: ["XLE PREMIUM"] },
  { slug: "peugeot-2008" },
];
const find = (search: string) => {
  const { models: found, close } = findModels(models, search);
  return [close ? "close" : "found", ...found.map(({ slug }) => slug)];
};

test("a model is found however it is written, with its year or its version too", () => {
  for (const [search, ...slugs] of [
    ["Toyota Corolla 2021", "toyota-corolla", "toyota-corolla-cross"],
    ["Ford F-150 2022", "ford-f-150"],
    ["f150", "ford-f-150"],
    ["2022 rav 4", "toyota-rav4"],
    ["Mercedes-Benz GLC 300 2020", "mercedes-benz-glc"],
    ["glc 300", "mercedes-benz-glc"],
    ["king ranch", "ford-f-150"],
    ["RAM 2500", "ram-2500"],
    ["CRÓSS corolla", "toyota-corolla-cross"],
    ["2008", "peugeot-2008"],
  ])
    expect(find(search), search).toEqual(["found", ...slugs]);
  expect(find("  ")).toHaveLength(models.length + 1);
});

test("without a model with every word, the closest ones, or none", () => {
  expect(find("toyota corolla azul")).toEqual(["close", "toyota-corolla", "toyota-corolla-cross"]);
  expect(find("Tesla Model 3")).toEqual(["found"]);
  expect(find("2031")).toEqual(["found"]);
});
