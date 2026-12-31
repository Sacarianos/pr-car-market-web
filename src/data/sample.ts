/**
 * Made-up cars and made-up numbers, until issue #10 brings the real ones. This is the only file
 * with numbers in it. The cars have invented names so that nobody takes them for a real finding.
 *
 * Nothing here is worked out by the site: `gap` and `apart` arrive finished, like the real ones will.
 */
export type Comparison = {
  model: string;
  /** In Puerto Rico a "guagua" is an SUV, and it takes "una" instead of "un". */
  body: "car" | "suv";
  /** How far the asking price here is from the US one, in percent. Below zero is cheaper here. */
  gap: number;
  /** One typical car of this model, to show the gap in dollars. */
  example: { year: number; miles: number; here: number; us: number; apart: number };
  ads: { here: number; us: number };
};

/** From the most expensive here to the cheapest. The first one is the headline. */
export const comparisons: [Comparison, ...Comparison[]] = [
  {
    model: "Coquí",
    body: "car",
    gap: 28,
    example: { year: 2021, miles: 45_000, here: 21_500, us: 16_800, apart: 4_700 },
    ads: { here: 142, us: 96 },
  },
  {
    model: "Guaraguao",
    body: "suv",
    gap: 21,
    example: { year: 2022, miles: 38_000, here: 33_900, us: 28_000, apart: 5_900 },
    ads: { here: 87, us: 80 },
  },
  {
    model: "Pitirre",
    body: "car",
    gap: 14,
    example: { year: 2020, miles: 52_000, here: 17_100, us: 15_000, apart: 2_100 },
    ads: { here: 118, us: 91 },
  },
  {
    model: "Flamboyán Cross",
    body: "suv",
    gap: 9,
    example: { year: 2021, miles: 47_000, here: 25_600, us: 23_500, apart: 2_100 },
    ads: { here: 203, us: 100 },
  },
  {
    model: "Yagrumo",
    body: "suv",
    gap: 4,
    example: { year: 2019, miles: 61_000, here: 20_800, us: 20_000, apart: 800 },
    ads: { here: 64, us: 78 },
  },
  {
    model: "Ceiba",
    body: "suv",
    gap: 0,
    example: { year: 2022, miles: 33_000, here: 28_900, us: 28_900, apart: 0 },
    ads: { here: 35, us: 72 },
  },
  {
    model: "Múcaro",
    body: "car",
    gap: -5,
    example: { year: 2020, miles: 49_000, here: 17_100, us: 18_000, apart: 900 },
    ads: { here: 41, us: 85 },
  },
  {
    model: "Reinita",
    body: "car",
    gap: -12,
    example: { year: 2021, miles: 40_000, here: 13_200, us: 15_000, apart: 1_800 },
    ads: { here: 76, us: 88 },
  },
];

export const updated = { here: "2026-12-28", us: "2026-12-01" };
