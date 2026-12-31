/**
 * Made-up cars and made-up numbers, until issue #10 brings the real ones. This is the only file
 * with numbers in it. The cars have invented names so that nobody takes them for a real finding.
 *
 * Nothing here is worked out by the site: every number arrives finished, like the real ones will.
 */
type Seller = {
  /** The typical price. Missing with fewer than 8 ads. */
  price?: number;
  ads: number;
};

type Year = {
  year: number;
  ads: number;
  /** The middle half of the ads goes from "low" to "high". Missing with fewer than 8 ads. */
  price?: { low: number; high: number; dealers: Seller; owners: Seller };
  /** How many ads ask each price: the first number is for "from" up to "from + step". */
  lot?: { from: number; step: number; cars: number[] };
};

export type Model = {
  model: string;
  body: Comparison["body"];
  /** Every used one, of any year. */
  ads: number;
  years: [Year, ...Year[]];
};

export type Comparison = {
  model: string;
  /** In Puerto Rico a "guagua" is an SUV, and it takes "una" instead of "un". */
  body: "car" | "suv";
  /** How far the asking price here is from the US one, in percent. Below zero is cheaper here. */
  gap: number;
  /** One typical car of this model, to show the gap in dollars. */
  example: { year: number; miles: number; here: number; us: number; apart: number };
  /** Of the example's year. The ones here are the dealers' ads in the search. */
  ads: { here: number; us: number };
};

/** From the most expensive here to the cheapest. The first one is shown first. */
export const comparisons: [Comparison, ...Comparison[]] = [
  {
    model: "Coquí",
    body: "car",
    gap: 28,
    example: { year: 2021, miles: 45_000, here: 21_500, us: 16_800, apart: 4_700 },
    ads: { here: 40, us: 96 },
  },
  {
    model: "Guaraguao",
    body: "suv",
    gap: 21,
    example: { year: 2022, miles: 38_000, here: 33_900, us: 28_000, apart: 5_900 },
    ads: { here: 32, us: 80 },
  },
  {
    model: "Pitirre",
    body: "car",
    gap: 14,
    example: { year: 2020, miles: 52_000, here: 17_100, us: 15_000, apart: 2_100 },
    ads: { here: 31, us: 91 },
  },
  {
    model: "Flamboyán Cross",
    body: "suv",
    gap: 9,
    example: { year: 2021, miles: 47_000, here: 25_600, us: 23_500, apart: 2_100 },
    ads: { here: 35, us: 100 },
  },
  {
    model: "Yagrumo",
    body: "suv",
    gap: 4,
    example: { year: 2019, miles: 61_000, here: 20_800, us: 20_000, apart: 800 },
    ads: { here: 25, us: 78 },
  },
  {
    model: "Ceiba",
    body: "suv",
    gap: 0,
    example: { year: 2022, miles: 33_000, here: 28_900, us: 28_900, apart: 0 },
    ads: { here: 14, us: 72 },
  },
  {
    model: "Múcaro",
    body: "car",
    gap: -5,
    example: { year: 2020, miles: 49_000, here: 17_100, us: 18_000, apart: 900 },
    ads: { here: 16, us: 85 },
  },
  {
    model: "Reinita",
    body: "car",
    gap: -12,
    example: { year: 2021, miles: 40_000, here: 13_200, us: 15_000, apart: 1_800 },
    ads: { here: 20, us: 88 },
  },
];

/** From the most listed to the least. The search starts with the first one, from 2021. */
export const models: [Model, ...Model[]] = [
  {
    model: "Coquí",
    body: "car",
    ads: 640,
    years: [
      {
        year: 2023,
        ads: 31,
        price: {
          low: 24200,
          high: 27700,
          dealers: { price: 26900, ads: 20 },
          owners: { price: 24000, ads: 11 },
        },
        lot: { from: 20000, step: 1000, cars: [3, 0, 0, 2, 4, 5, 2, 10, 1, 3, 0, 1] },
      },
      {
        year: 2022,
        ads: 46,
        price: {
          low: 22700,
          high: 25400,
          dealers: { price: 24000, ads: 28 },
          owners: { price: 22100, ads: 18 },
        },
        lot: { from: 19000, step: 1000, cars: [1, 2, 2, 8, 10, 9, 6, 4, 2, 2, 0, 0] },
      },
      {
        year: 2021,
        ads: 64,
        price: {
          low: 19000,
          high: 22800,
          dealers: { price: 21500, ads: 40 },
          owners: { price: 18700, ads: 24 },
        },
        lot: { from: 14000, step: 1000, cars: [1, 3, 3, 5, 4, 9, 10, 8, 9, 7, 4, 1] },
      },
      {
        year: 2020,
        ads: 58,
        price: {
          low: 17500,
          high: 19900,
          dealers: { price: 18900, ads: 35 },
          owners: { price: 17300, ads: 23 },
        },
        lot: { from: 11000, step: 1000, cars: [1, 0, 1, 0, 2, 7, 12, 15, 8, 3, 8, 1] },
      },
      {
        year: 2019,
        ads: 49,
        price: {
          low: 15700,
          high: 17900,
          dealers: { price: 16800, ads: 29 },
          owners: { price: 15300, ads: 20 },
        },
        lot: { from: 12000, step: 1000, cars: [3, 2, 4, 9, 10, 10, 8, 1, 0, 2, 0, 0] },
      },
    ],
  },
  {
    model: "Flamboyán Cross",
    body: "suv",
    ads: 520,
    years: [
      {
        year: 2023,
        ads: 38,
        price: {
          low: 28500,
          high: 33800,
          dealers: { price: 30800, ads: 25 },
          owners: { price: 27800, ads: 13 },
        },
        lot: { from: 20000, step: 2000, cars: [1, 2, 2, 2, 12, 6, 4, 8, 0, 1, 0, 0] },
      },
      {
        year: 2022,
        ads: 55,
        price: {
          low: 25700,
          high: 29800,
          dealers: { price: 28100, ads: 37 },
          owners: { price: 25000, ads: 18 },
        },
        lot: { from: 21000, step: 1500, cars: [3, 3, 6, 9, 15, 7, 3, 6, 2, 1, 0, 0] },
      },
      {
        year: 2021,
        ads: 61,
        price: {
          low: 23400,
          high: 27300,
          dealers: { price: 25600, ads: 35 },
          owners: { price: 22300, ads: 26 },
        },
        lot: { from: 16500, step: 1500, cars: [2, 2, 4, 4, 6, 12, 13, 11, 5, 1, 1, 0] },
      },
      {
        year: 2020,
        ads: 43,
        price: {
          low: 20500,
          high: 23600,
          dealers: { price: 23000, ads: 27 },
          owners: { price: 20700, ads: 16 },
        },
        lot: { from: 18000, step: 1000, cars: [4, 4, 6, 6, 7, 8, 2, 1, 4, 0, 1, 0] },
      },
      {
        year: 2019,
        ads: 36,
        price: {
          low: 19000,
          high: 21500,
          dealers: { price: 20400, ads: 23 },
          owners: { price: 18800, ads: 13 },
        },
        lot: { from: 15000, step: 1000, cars: [1, 3, 2, 3, 6, 5, 10, 3, 2, 0, 1, 0] },
      },
    ],
  },
  {
    model: "Guaraguao",
    body: "suv",
    ads: 480,
    years: [
      {
        year: 2023,
        ads: 29,
        price: {
          low: 34900,
          high: 40000,
          dealers: { price: 37400, ads: 16 },
          owners: { price: 33100, ads: 13 },
        },
        lot: { from: 28500, step: 1500, cars: [1, 1, 2, 2, 5, 4, 4, 6, 1, 2, 0, 1] },
      },
      {
        year: 2022,
        ads: 52,
        price: {
          low: 30600,
          high: 35700,
          dealers: { price: 33900, ads: 32 },
          owners: { price: 31200, ads: 20 },
        },
        lot: { from: 22000, step: 2000, cars: [2, 3, 3, 4, 7, 16, 8, 3, 3, 2, 1, 0] },
      },
      {
        year: 2021,
        ads: 48,
        price: {
          low: 27200,
          high: 31900,
          dealers: { price: 30600, ads: 27 },
          owners: { price: 26800, ads: 21 },
        },
        lot: { from: 19500, step: 1500, cars: [1, 0, 3, 1, 5, 7, 10, 8, 6, 5, 1, 1] },
      },
      {
        year: 2020,
        ads: 40,
        price: {
          low: 25200,
          high: 29400,
          dealers: { price: 27700, ads: 25 },
          owners: { price: 24100, ads: 15 },
        },
        lot: { from: 18000, step: 1500, cars: [1, 0, 2, 2, 7, 7, 8, 9, 3, 1, 0, 0] },
      },
      {
        year: 2019,
        ads: 33,
        price: {
          low: 22000,
          high: 26600,
          dealers: { price: 24900, ads: 20 },
          owners: { price: 22800, ads: 13 },
        },
        lot: { from: 16500, step: 1500, cars: [2, 3, 1, 4, 3, 6, 9, 3, 0, 1, 1, 0] },
      },
    ],
  },
  {
    model: "Pitirre",
    body: "car",
    ads: 410,
    years: [
      {
        year: 2023,
        ads: 27,
        price: {
          low: 20200,
          high: 25600,
          dealers: { price: 23600, ads: 18 },
          owners: { price: 20700, ads: 9 },
        },
        lot: { from: 18000, step: 1000, cars: [3, 3, 1, 2, 2, 4, 3, 5, 2, 2, 0, 0] },
      },
      {
        year: 2022,
        ads: 39,
        price: {
          low: 19200,
          high: 22200,
          dealers: { price: 21400, ads: 23 },
          owners: { price: 19000, ads: 16 },
        },
        lot: { from: 13500, step: 1500, cars: [1, 3, 2, 4, 14, 8, 4, 1, 1, 1, 0, 0] },
      },
      {
        year: 2021,
        ads: 45,
        price: {
          low: 17700,
          high: 21100,
          dealers: { price: 19200, ads: 25 },
          owners: { price: 16700, ads: 20 },
        },
        lot: { from: 15000, step: 1000, cars: [4, 2, 10, 7, 7, 3, 6, 4, 1, 0, 1, 0] },
      },
      {
        year: 2020,
        ads: 51,
        price: {
          low: 14300,
          high: 18200,
          dealers: { price: 17100, ads: 31 },
          owners: { price: 15400, ads: 20 },
        },
        lot: { from: 11000, step: 1000, cars: [2, 3, 5, 5, 7, 7, 9, 4, 4, 5, 0, 0] },
      },
      {
        year: 2019,
        ads: 38,
        price: {
          low: 13900,
          high: 15900,
          dealers: { price: 15200, ads: 22 },
          owners: { price: 13300, ads: 16 },
        },
        lot: { from: 10000, step: 1000, cars: [1, 3, 1, 7, 8, 11, 4, 1, 1, 1, 0, 0] },
      },
    ],
  },
  {
    model: "Yagrumo",
    body: "suv",
    ads: 330,
    years: [
      {
        year: 2022,
        ads: 22,
        price: {
          low: 23600,
          high: 29000,
          dealers: { price: 28300, ads: 13 },
          owners: { price: 25800, ads: 9 },
        },
        lot: { from: 20000, step: 1000, cars: [1, 0, 4, 1, 3, 2, 3, 0, 3, 0, 5, 0] },
      },
      {
        year: 2021,
        ads: 31,
        price: {
          low: 21700,
          high: 25900,
          dealers: { price: 25800, ads: 21 },
          owners: { price: 23300, ads: 10 },
        },
        lot: { from: 18000, step: 1000, cars: [1, 0, 3, 4, 3, 3, 7, 3, 3, 3, 1, 0] },
      },
      {
        year: 2020,
        ads: 37,
        price: {
          low: 20800,
          high: 23700,
          dealers: { price: 23200, ads: 21 },
          owners: { price: 20000, ads: 16 },
        },
        lot: { from: 16000, step: 1000, cars: [1, 2, 2, 2, 2, 9, 6, 6, 1, 6, 0, 0] },
      },
      {
        year: 2019,
        ads: 42,
        price: {
          low: 17800,
          high: 21500,
          dealers: { price: 20800, ads: 25 },
          owners: { price: 19000, ads: 17 },
        },
        lot: { from: 14000, step: 1000, cars: [2, 0, 3, 8, 5, 6, 4, 7, 4, 2, 1, 0] },
      },
    ],
  },
  {
    model: "Reinita",
    body: "car",
    ads: 270,
    years: [
      {
        year: 2023,
        ads: 18,
        price: { low: 15200, high: 19100, dealers: { price: 16900, ads: 11 }, owners: { ads: 7 } },
        lot: { from: 12000, step: 1000, cars: [1, 1, 1, 4, 5, 0, 2, 2, 1, 0, 1, 0] },
      },
      {
        year: 2022,
        ads: 29,
        price: {
          low: 14000,
          high: 16300,
          dealers: { price: 15000, ads: 19 },
          owners: { price: 13700, ads: 10 },
        },
        lot: { from: 12000, step: 500, cars: [2, 0, 0, 5, 2, 4, 3, 5, 2, 4, 2, 0] },
      },
      {
        year: 2021,
        ads: 35,
        price: {
          low: 11500,
          high: 13600,
          dealers: { price: 13200, ads: 20 },
          owners: { price: 12000, ads: 15 },
        },
        lot: { from: 10000, step: 500, cars: [1, 2, 5, 4, 2, 7, 4, 4, 3, 2, 1, 0] },
      },
      {
        year: 2020,
        ads: 30,
        price: {
          low: 10700,
          high: 12600,
          dealers: { price: 11700, ads: 18 },
          owners: { price: 10700, ads: 12 },
        },
        lot: { from: 9000, step: 500, cars: [2, 1, 3, 5, 3, 1, 5, 6, 1, 3, 0, 0] },
      },
    ],
  },
  {
    model: "Múcaro",
    body: "car",
    ads: 210,
    years: [
      {
        year: 2022,
        ads: 16,
        price: { low: 18500, high: 21700, dealers: { price: 20600, ads: 9 }, owners: { ads: 7 } },
        lot: { from: 15000, step: 1000, cars: [1, 0, 1, 3, 4, 1, 3, 2, 0, 0, 1, 0] },
      },
      {
        year: 2021,
        ads: 24,
        price: {
          low: 16100,
          high: 18900,
          dealers: { price: 18800, ads: 14 },
          owners: { price: 16400, ads: 10 },
        },
        lot: { from: 14000, step: 500, cars: [1, 0, 2, 2, 3, 2, 4, 1, 2, 2, 4, 1] },
      },
      {
        year: 2020,
        ads: 27,
        price: {
          low: 15600,
          high: 18400,
          dealers: { price: 17100, ads: 16 },
          owners: { price: 14900, ads: 11 },
        },
        lot: { from: 13000, step: 1000, cars: [1, 2, 6, 3, 7, 5, 2, 0, 0, 1, 0, 0] },
      },
      {
        year: 2019,
        ads: 21,
        price: {
          low: 14600,
          high: 16700,
          dealers: { price: 15400, ads: 12 },
          owners: { price: 13600, ads: 9 },
        },
        lot: { from: 12500, step: 500, cars: [1, 0, 1, 3, 1, 4, 4, 1, 3, 2, 0, 1] },
      },
    ],
  },
  {
    model: "Ceiba",
    body: "suv",
    ads: 150,
    years: [
      { year: 2023, ads: 5 },
      {
        year: 2022,
        ads: 23,
        price: {
          low: 23800,
          high: 29800,
          dealers: { price: 28900, ads: 14 },
          owners: { price: 26100, ads: 9 },
        },
        lot: { from: 19500, step: 1500, cars: [2, 1, 3, 4, 1, 3, 4, 2, 0, 1, 2, 0] },
      },
      {
        year: 2021,
        ads: 19,
        price: {
          low: 26000,
          high: 28100,
          dealers: { price: 26300, ads: 11 },
          owners: { price: 23000, ads: 8 },
        },
        lot: { from: 23000, step: 1000, cars: [3, 1, 1, 5, 1, 6, 1, 0, 0, 0, 1, 0] },
      },
      {
        year: 2020,
        ads: 14,
        price: { low: 21000, high: 24500, dealers: { price: 23900, ads: 9 }, owners: { ads: 5 } },
        lot: { from: 17000, step: 1000, cars: [1, 0, 0, 2, 3, 3, 1, 3, 0, 0, 1, 0] },
      },
    ],
  },
];

/** Every used car, of any model. */
export const allAds = 16650;

/** How many ads each town has. */
export const adsByTown: Record<string, number> = {
  Adjuntas: 90,
  Aguada: 30,
  Aguadilla: 230,
  "Aguas Buenas": 40,
  Aibonito: 90,
  Añasco: 50,
  Arecibo: 870,
  Arroyo: 10,
  Barceloneta: 30,
  Barranquitas: 60,
  Bayamón: 1390,
  "Cabo Rojo": 120,
  Caguas: 2480,
  Camuy: 40,
  Canóvanas: 140,
  Carolina: 1210,
  Cataño: 30,
  Cayey: 190,
  Ceiba: 110,
  Ciales: 80,
  Cidra: 110,
  Coamo: 80,
  Comerío: 40,
  Corozal: 40,
  Culebra: 0,
  Dorado: 360,
  Fajardo: 180,
  Florida: 30,
  Guánica: 110,
  Guayama: 60,
  Guayanilla: 50,
  Guaynabo: 520,
  Gurabo: 160,
  Hatillo: 170,
  Hormigueros: 100,
  Humacao: 310,
  Isabela: 140,
  Jayuya: 110,
  "Juana Díaz": 20,
  Juncos: 150,
  Lajas: 70,
  Lares: 30,
  "Las Marías": 110,
  "Las Piedras": 110,
  Loíza: 30,
  Luquillo: 100,
  Manatí: 250,
  Maricao: 0,
  Maunabo: 40,
  Mayagüez: 300,
  Moca: 50,
  Morovis: 10,
  Naguabo: 60,
  Naranjito: 80,
  Orocovis: 40,
  Patillas: 10,
  Peñuelas: 10,
  Ponce: 690,
  Quebradillas: 50,
  Rincón: 40,
  "Río Grande": 170,
  "Sabana Grande": 50,
  Salinas: 80,
  "San Germán": 20,
  "San Juan": 2710,
  "San Lorenzo": 60,
  "San Sebastián": 80,
  "Santa Isabel": 80,
  "Toa Alta": 130,
  "Toa Baja": 280,
  "Trujillo Alto": 240,
  Utuado: 30,
  "Vega Alta": 90,
  "Vega Baja": 340,
  Vieques: 10,
  Villalba: 10,
  Yabucoa: 80,
  Yauco: 80,
};

export const updated = { here: "2026-12-28", us: "2026-12-01" };
