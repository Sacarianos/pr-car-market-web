import { NextIntlClientProvider } from "next-intl";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Regions } from "@/components/regions";
import { sampleMarket } from "@/data/sample";
import type { Region } from "@/data/types";
import en from "../messages/en.json";
import es from "../messages/es.json";

type Answer = "more" | "less" | "same";
const region = (name: string, middle: number, countsAs?: Answer): Region => ({
  name,
  ads: { all: 200, compared: 100 },
  ...(countsAs && { result: { middle, difference: 1, countsAs } }),
});

const titles = (all: Region[]) =>
  (["es", "en"] as const).map((locale) => {
    const page = renderToStaticMarkup(
      createElement(
        NextIntlClientProvider,
        { locale, messages: { es, en }[locale], timeZone: "America/Puerto_Rico" } as never,
        createElement(Regions, { ...sampleMarket, regions: { on: "2026-12-28", all } }),
      ),
    );
    return page
      .match(/<h2[^>]*>(.*?)<\/h2>/)?.[1]
      .replace(/<[^>]+>/g, "")
      .replaceAll("&#x27;", "'");
  });

test.each<[string, Region[], string, string]>([
  [
    "the same car alike, and one region with the priciest cars",
    [region("Metro", 28_000, "same"), region("Sur", 25_000, "same")],
    "En el área metro hay carros más caros, pero para el mismo carro no hay una diferencia clara.",
    "Cars are pricier in the metro area, but for the same car there's no clear difference.",
  ],
  [
    "the same car alike, and no region with the priciest cars",
    [region("Metro", 25_000, "same"), region("Sur", 25_000, "same")],
    "Para el mismo carro no hay una diferencia clara en ninguna región.",
    "For the same car there's no clear difference in any region.",
  ],
  [
    "a region without an answer",
    [region("Metro", 28_000, "same"), region("Sur", 25_000, "same"), region("Centro", 0)],
    "Para el mismo carro no hay una diferencia clara en el área metro y el sur.",
    "For the same car there's no clear difference in the metro area and the south.",
  ],
  [
    "only one region with an answer",
    [region("Metro", 28_000, "same"), region("Centro", 0)],
    "Para el mismo carro no hay una diferencia clara en el área metro.",
    "For the same car there's no clear difference in the metro area.",
  ],
  [
    "more in some",
    [region("Este", 28_000, "more"), region("Sur", 25_000, "more"), region("Norte", 1, "same")],
    "El mismo carro pide más en el este y el sur.",
    "The same car costs more in the east and the south.",
  ],
  [
    "less in one",
    [region("Oeste", 28_000, "less"), region("Norte", 1, "same")],
    "El mismo carro pide menos en el oeste.",
    "The same car costs less in the west.",
  ],
  [
    "more in one and less in another",
    [region("Oeste", 28_000, "less"), region("Centro", 1, "more")],
    "El mismo carro pide más en el centro, y menos en el oeste.",
    "The same car costs more in the center, and less in the west.",
  ],
])("the headline of the regions: %s", (_, all, spanish, english) => {
  expect(titles(all)).toEqual([spanish, english]);
});
