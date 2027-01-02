import { expect, test } from "vitest";
import { findModels } from "@/lib/find-model";

const models = [
  { slug: "toyota-corolla", versions: ["LE", "SE"] },
  { slug: "toyota-corolla-cross", versions: ["LE"] },
  { slug: "ford-f-150", versions: ["XLT", "KING RANCH"] },
  { slug: "ram-2500" },
  { slug: "hyundai-tucson" },
  { slug: "hyundai-kona" },
  { slug: "chevrolet-silverado" },
  { slug: "genesis-gv70", versions: ["2.5T"] },
  { slug: "honda-civic", versions: ["SPORT"] },
  { slug: "honda-cr-v" },
  { slug: "mercedes-benz-glc", versions: ["300", "350E"] },
  { slug: "toyota-rav4", versions: ["XLE PREMIUM"] },
  { slug: "peugeot-2008" },
  { slug: "mercedes-benz-c-class", versions: ["C 300"] },
  { slug: "lexus-is", versions: ["350"] },
  { slug: "lexus-es", versions: ["300H"] },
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
    ["un civic del 2018", "honda-civic"],
    ["2022 rav 4", "toyota-rav4"],
    ["Mercedes-Benz GLC 300 2020", "mercedes-benz-glc"],
    ["glc 300", "mercedes-benz-glc"],
    ["mercedes glc300", "mercedes-benz-glc"],
    ["c300", "mercedes-benz-c-class"],
    ["king ranch", "ford-f-150"],
    ["Chevy Silverado", "chevrolet-silverado"],
    ["cr v", "honda-cr-v"],
    ["RAM 2500", "ram-2500"],
    ["CRÓSS corolla", "toyota-corolla-cross"],
    ["2008", "peugeot-2008"],
  ])
    expect(find(search), search).toEqual(["found", ...slugs]);
  expect(find("  ")).toHaveLength(models.length + 1);
});

test("without a model with every word, the closest ones, or none", () => {
  expect(find("civic si")).toEqual(["close", "honda-civic"]);
  expect(find("tuscon")).toEqual(["close", "hyundai-tucson"]);
  expect(find("Hyundai Tuscon")).toEqual(["close", "hyundai-tucson"]);
  expect(find("corola")).toEqual(["close", "toyota-corolla", "toyota-corolla-cross"]);
  expect(find("corrola 2021")).toEqual(["close", "toyota-corolla", "toyota-corolla-cross"]);
  expect(find("toyota corolla azul")).toEqual(["close", "toyota-corolla", "toyota-corolla-cross"]);
  expect(find("lexus is 300")).toEqual(["close", "lexus-is"]);
  expect(find("???")).toEqual(["found"]);
  expect(find("juan 787-555-0100")).toEqual(["found"]);
  expect(find("Tesla Model 3")).toEqual(["found"]);
  expect(find("2031")).toEqual(["found"]);
});

test("it says the year that didn't count", () => {
  expect(findModels(models, "corolla 2021").year).toBe(2021);
  for (const search of ["corolla", "2008", "ram 2500", ""])
    expect(findModels(models, search).year, search).toBeUndefined();
});
