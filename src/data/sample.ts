/**
 * Made-up cars and made-up numbers, until issue #10 brings the real ones. Only this file and
 * sample-prices.ts have numbers. The cars have invented names so that nobody takes them for a real
 * finding.
 *
 * Nothing here is worked out by the site: every number arrives finished, like the real ones will.
 */
type Seller = {
  /** The typical price. Missing with fewer than 8 ads. */
  price?: number;
  ads: number;
};

export type Year = {
  year: number;
  ads: number;
  /** The middle half of the ads goes from "low" to "high". Missing with fewer than 8 ads. */
  price?: {
    low: number;
    high: number;
    /** Where the first column of the picture ends, and where the last one starts. */
    under: number;
    over: number;
    dealers: Seller;
    owners: Seller;
  };
  /**
   * How many ads ask each price, in 12 columns. The middle 4 split "low" to "high" evenly. The other
   * columns are as wide, and the first and the last also hold everything past them.
   */
  lot?: number[];
};

export type Model = {
  /** "Toyota" is the make, and "Corolla" is the model. */
  make: string;
  model: string;
  body: Comparison["body"];
  /** Every used one, of any year. */
  ads: number;
  years: [Year, ...Year[]];
};

export type Comparison = {
  make: string;
  model: string;
  /** In Spanish only a "car" takes "un". An SUV, a pickup, and a van take "una". */
  body: "car" | "suv" | "pickup" | "van";
  /** How far the asking price here is from the US one, in percent. Below zero is cheaper here. */
  gap: number;
  /** One typical car of this model, to show the gap in dollars. Both prices are for its miles. */
  example: {
    year: number;
    version: string;
    miles: number;
    here: number;
    us: number;
    apart: number;
  };
  /** Of the example's year. Here, the dealers' ads that say their miles: the price needs them. */
  ads: { here: number; us: number };
};

/** From the most expensive here to the cheapest. The first one is shown first. */
export const comparisons: [Comparison, ...Comparison[]] = [
  {
    make: "Yunque",
    model: "Coquí",
    body: "car",
    gap: 28,
    example: { year: 2021, version: "SE", miles: 45_000, here: 21_500, us: 16_800, apart: 4_700 },
    ads: { here: 33, us: 96 },
  },
  {
    make: "Borikén",
    model: "Guaraguao",
    body: "pickup",
    gap: 21,
    example: { year: 2022, version: "XLT", miles: 38_000, here: 33_900, us: 28_000, apart: 5_900 },
    ads: { here: 25, us: 80 },
  },
  {
    make: "Caguana",
    model: "Pitirre",
    body: "car",
    gap: 14,
    example: { year: 2020, version: "LE", miles: 52_000, here: 17_100, us: 15_000, apart: 2_100 },
    ads: { here: 24, us: 91 },
  },
  {
    make: "Cordillera",
    model: "Flamboyán Cross",
    body: "suv",
    gap: 9,
    example: { year: 2021, version: "SE", miles: 47_000, here: 25_600, us: 23_500, apart: 2_100 },
    ads: { here: 28, us: 100 },
  },
  {
    make: "Yunque",
    model: "Yagrumo",
    body: "suv",
    gap: 4,
    example: { year: 2019, version: "LX", miles: 61_000, here: 20_800, us: 20_000, apart: 800 },
    ads: { here: 19, us: 78 },
  },
  {
    make: "Cordillera",
    model: "Ceiba",
    body: "suv",
    gap: 0,
    example: { year: 2022, version: "XLT", miles: 33_000, here: 28_900, us: 28_900, apart: 0 },
    ads: { here: 11, us: 72 },
  },
  {
    make: "Borikén",
    model: "Múcaro",
    body: "van",
    gap: -5,
    example: { year: 2020, version: "LX", miles: 49_000, here: 17_100, us: 18_000, apart: 900 },
    ads: { here: 13, us: 85 },
  },
  {
    make: "Yunque",
    model: "Reinita",
    body: "car",
    gap: -12,
    example: { year: 2021, version: "LE", miles: 40_000, here: 13_200, us: 15_000, apart: 1_800 },
    ads: { here: 16, us: 88 },
  },
];

/** From the most listed to the least. The search starts with the first one, from 2021. */
export const models: [Model, ...Model[]] = [
  {
    make: "Yunque",
    model: "Coquí",
    body: "car",
    ads: 640,
    years: [
      {
        year: 2023,
        ads: 31,
        price: {
          low: 24100,
          high: 27700,
          under: 21400,
          over: 30400,
          dealers: { price: 26900, ads: 20 },
          owners: { price: 24000, ads: 11 },
        },
        lot: [1, 1, 3, 3, 4, 4, 4, 4, 3, 2, 1, 1],
      },
      {
        year: 2022,
        ads: 46,
        price: {
          low: 21800,
          high: 24500,
          under: 19775,
          over: 26525,
          dealers: { price: 24000, ads: 28 },
          owners: { price: 22100, ads: 18 },
        },
        lot: [0, 3, 4, 5, 5, 6, 6, 6, 3, 3, 3, 2],
      },
      {
        year: 2021,
        ads: 64,
        price: {
          low: 19000,
          high: 22000,
          under: 16750,
          over: 24250,
          dealers: { price: 21200, ads: 40 },
          owners: { price: 18700, ads: 24 },
        },
        lot: [1, 4, 5, 7, 8, 8, 8, 8, 6, 5, 3, 1],
      },
      {
        year: 2020,
        ads: 58,
        price: {
          low: 17100,
          high: 19400,
          under: 15375,
          over: 21125,
          dealers: { price: 18900, ads: 35 },
          owners: { price: 17300, ads: 23 },
        },
        lot: [2, 3, 4, 6, 8, 7, 7, 7, 4, 4, 4, 2],
      },
      {
        year: 2019,
        ads: 49,
        price: {
          low: 15200,
          high: 17100,
          under: 13775,
          over: 18525,
          dealers: { price: 16800, ads: 29 },
          owners: { price: 15300, ads: 20 },
        },
        lot: [2, 3, 3, 4, 5, 7, 6, 6, 6, 3, 2, 2],
      },
    ],
  },
  {
    make: "Cordillera",
    model: "Flamboyán Cross",
    body: "suv",
    ads: 520,
    years: [
      {
        year: 2023,
        ads: 38,
        price: {
          low: 28000,
          high: 31300,
          under: 25525,
          over: 33775,
          dealers: { price: 30800, ads: 25 },
          owners: { price: 27800, ads: 13 },
        },
        lot: [2, 2, 2, 3, 4, 4, 5, 6, 4, 2, 2, 2],
      },
      {
        year: 2022,
        ads: 55,
        price: {
          low: 25500,
          high: 28800,
          under: 23025,
          over: 31275,
          dealers: { price: 28100, ads: 37 },
          owners: { price: 25000, ads: 18 },
        },
        lot: [3, 3, 4, 4, 7, 8, 7, 6, 4, 4, 3, 2],
      },
      {
        year: 2021,
        ads: 61,
        price: {
          low: 22400,
          high: 26100,
          under: 19625,
          over: 28875,
          dealers: { price: 25300, ads: 35 },
          owners: { price: 22300, ads: 26 },
        },
        lot: [3, 4, 4, 4, 7, 8, 8, 8, 7, 4, 2, 2],
      },
      {
        year: 2020,
        ads: 43,
        price: {
          low: 20700,
          high: 23600,
          under: 18525,
          over: 25775,
          dealers: { price: 23000, ads: 27 },
          owners: { price: 20700, ads: 16 },
        },
        lot: [2, 2, 3, 4, 4, 6, 6, 5, 5, 2, 2, 2],
      },
      {
        year: 2019,
        ads: 36,
        price: {
          low: 18800,
          high: 20800,
          under: 17300,
          over: 22300,
          dealers: { price: 20400, ads: 23 },
          owners: { price: 18800, ads: 13 },
        },
        lot: [2, 2, 2, 3, 5, 4, 4, 5, 3, 2, 2, 2],
      },
    ],
  },
  {
    make: "Borikén",
    model: "Guaraguao",
    body: "pickup",
    ads: 480,
    years: [
      {
        year: 2023,
        ads: 29,
        price: {
          low: 33200,
          high: 37800,
          under: 29750,
          over: 41250,
          dealers: { price: 37400, ads: 16 },
          owners: { price: 33100, ads: 13 },
        },
        lot: [1, 1, 1, 4, 4, 4, 4, 3, 2, 2, 2, 1],
      },
      {
        year: 2022,
        ads: 52,
        price: {
          low: 30700,
          high: 35000,
          under: 27475,
          over: 38225,
          dealers: { price: 33600, ads: 32 },
          owners: { price: 31200, ads: 20 },
        },
        lot: [2, 2, 3, 6, 7, 7, 6, 6, 6, 3, 2, 2],
      },
      {
        year: 2021,
        ads: 48,
        price: {
          low: 26600,
          high: 31300,
          under: 23075,
          over: 34825,
          dealers: { price: 30600, ads: 27 },
          owners: { price: 26800, ads: 21 },
        },
        lot: [2, 2, 3, 5, 6, 6, 6, 6, 4, 4, 2, 2],
      },
      {
        year: 2020,
        ads: 40,
        price: {
          low: 24500,
          high: 28200,
          under: 21725,
          over: 30975,
          dealers: { price: 27700, ads: 25 },
          owners: { price: 24100, ads: 15 },
        },
        lot: [2, 2, 3, 3, 5, 5, 5, 5, 4, 3, 2, 1],
      },
      {
        year: 2019,
        ads: 33,
        price: {
          low: 22100,
          high: 25800,
          under: 19325,
          over: 28575,
          dealers: { price: 24900, ads: 20 },
          owners: { price: 22800, ads: 13 },
        },
        lot: [1, 1, 3, 3, 4, 4, 5, 4, 2, 2, 2, 2],
      },
    ],
  },
  {
    make: "Caguana",
    model: "Pitirre",
    body: "car",
    ads: 410,
    years: [
      {
        year: 2023,
        ads: 27,
        price: {
          low: 20900,
          high: 24100,
          under: 18500,
          over: 26500,
          dealers: { price: 23600, ads: 18 },
          owners: { price: 20700, ads: 9 },
        },
        lot: [1, 1, 2, 3, 3, 3, 3, 4, 4, 1, 1, 1],
      },
      {
        year: 2022,
        ads: 39,
        price: {
          low: 19100,
          high: 21700,
          under: 17150,
          over: 23650,
          dealers: { price: 21400, ads: 23 },
          owners: { price: 19000, ads: 16 },
        },
        lot: [2, 2, 2, 4, 4, 5, 5, 5, 5, 2, 2, 1],
      },
      {
        year: 2021,
        ads: 45,
        price: {
          low: 16700,
          high: 19200,
          under: 14825,
          over: 21075,
          dealers: { price: 19200, ads: 25 },
          owners: { price: 16700, ads: 20 },
        },
        lot: [2, 2, 3, 4, 4, 6, 6, 6, 4, 4, 2, 2],
      },
      {
        year: 2020,
        ads: 51,
        price: {
          low: 15300,
          high: 17500,
          under: 13650,
          over: 19150,
          dealers: { price: 16900, ads: 31 },
          owners: { price: 15400, ads: 20 },
        },
        lot: [1, 1, 4, 7, 7, 7, 7, 5, 4, 4, 2, 2],
      },
      {
        year: 2019,
        ads: 38,
        price: {
          low: 13400,
          high: 15400,
          under: 11900,
          over: 16900,
          dealers: { price: 15200, ads: 22 },
          owners: { price: 13300, ads: 16 },
        },
        lot: [0, 2, 3, 5, 5, 5, 5, 4, 3, 3, 2, 1],
      },
    ],
  },
  {
    make: "Yunque",
    model: "Yagrumo",
    body: "suv",
    ads: 330,
    years: [
      {
        year: 2022,
        ads: 22,
        price: {
          low: 24700,
          high: 30000,
          under: 20725,
          over: 33975,
          dealers: { price: 28300, ads: 13 },
          owners: { price: 25800, ads: 9 },
        },
        lot: [0, 1, 2, 3, 3, 3, 2, 3, 2, 2, 1, 0],
      },
      {
        year: 2021,
        ads: 31,
        price: {
          low: 23400,
          high: 26400,
          under: 21150,
          over: 28650,
          dealers: { price: 25800, ads: 21 },
          owners: { price: 23300, ads: 10 },
        },
        lot: [0, 2, 3, 3, 3, 4, 4, 4, 3, 2, 2, 1],
      },
      {
        year: 2020,
        ads: 37,
        price: {
          low: 20000,
          high: 23700,
          under: 17225,
          over: 26475,
          dealers: { price: 23200, ads: 21 },
          owners: { price: 20000, ads: 16 },
        },
        lot: [2, 2, 2, 3, 5, 5, 5, 4, 3, 3, 2, 1],
      },
      {
        year: 2019,
        ads: 42,
        price: {
          low: 18800,
          high: 21200,
          under: 17000,
          over: 23000,
          dealers: { price: 20600, ads: 25 },
          owners: { price: 19000, ads: 17 },
        },
        lot: [2, 2, 2, 5, 6, 5, 5, 5, 2, 2, 3, 3],
      },
    ],
  },
  {
    make: "Yunque",
    model: "Reinita",
    body: "car",
    ads: 270,
    years: [
      {
        year: 2023,
        ads: 18,
        price: {
          low: 15000,
          high: 17700,
          under: 12975,
          over: 19725,
          dealers: { price: 16900, ads: 11 },
          owners: { ads: 7 },
        },
        lot: [1, 1, 1, 1, 2, 3, 2, 2, 2, 2, 1, 0],
      },
      {
        year: 2022,
        ads: 29,
        price: {
          low: 13800,
          high: 15300,
          under: 12675,
          over: 16425,
          dealers: { price: 15000, ads: 19 },
          owners: { price: 13700, ads: 10 },
        },
        lot: [1, 2, 2, 2, 3, 4, 4, 4, 2, 2, 2, 1],
      },
      {
        year: 2021,
        ads: 35,
        price: {
          low: 11700,
          high: 13500,
          under: 10350,
          over: 14850,
          dealers: { price: 13000, ads: 20 },
          owners: { price: 12000, ads: 15 },
        },
        lot: [1, 1, 2, 4, 4, 5, 5, 4, 3, 2, 2, 2],
      },
      {
        year: 2020,
        ads: 30,
        price: {
          low: 10500,
          high: 11900,
          under: 9450,
          over: 12950,
          dealers: { price: 11700, ads: 18 },
          owners: { price: 10700, ads: 12 },
        },
        lot: [0, 1, 2, 4, 4, 5, 4, 2, 2, 2, 2, 2],
      },
    ],
  },
  {
    make: "Borikén",
    model: "Múcaro",
    body: "van",
    ads: 210,
    years: [
      {
        year: 2022,
        ads: 16,
        price: {
          low: 18100,
          high: 20800,
          under: 16075,
          over: 22825,
          dealers: { price: 20600, ads: 9 },
          owners: { ads: 7 },
        },
        lot: [0, 0, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1],
      },
      {
        year: 2021,
        ads: 24,
        price: {
          low: 16500,
          high: 19100,
          under: 14550,
          over: 21050,
          dealers: { price: 18800, ads: 14 },
          owners: { price: 16400, ads: 10 },
        },
        lot: [1, 1, 2, 2, 3, 3, 3, 3, 2, 2, 1, 1],
      },
      {
        year: 2020,
        ads: 27,
        price: {
          low: 14900,
          high: 17300,
          under: 13100,
          over: 19100,
          dealers: { price: 16800, ads: 16 },
          owners: { price: 14900, ads: 11 },
        },
        lot: [1, 1, 2, 2, 2, 4, 4, 4, 3, 2, 1, 1],
      },
      {
        year: 2019,
        ads: 21,
        price: {
          low: 13700,
          high: 15600,
          under: 12275,
          over: 17025,
          dealers: { price: 15400, ads: 12 },
          owners: { price: 13600, ads: 9 },
        },
        lot: [1, 1, 1, 2, 2, 3, 3, 3, 3, 2, 0, 0],
      },
    ],
  },
  {
    make: "Cordillera",
    model: "Ceiba",
    body: "suv",
    ads: 150,
    years: [
      { year: 2023, ads: 5 },
      {
        year: 2022,
        ads: 23,
        price: {
          low: 26400,
          high: 29200,
          under: 24300,
          over: 31300,
          dealers: { price: 28500, ads: 14 },
          owners: { price: 26100, ads: 9 },
        },
        lot: [0, 1, 2, 2, 3, 3, 3, 3, 3, 3, 0, 0],
      },
      {
        year: 2021,
        ads: 19,
        price: {
          low: 22700,
          high: 26400,
          under: 19925,
          over: 29175,
          dealers: { price: 26300, ads: 11 },
          owners: { price: 23000, ads: 8 },
        },
        lot: [1, 1, 1, 2, 2, 2, 2, 3, 2, 1, 1, 1],
      },
      {
        year: 2020,
        ads: 14,
        price: {
          low: 21100,
          high: 24800,
          under: 18325,
          over: 27575,
          dealers: { price: 23900, ads: 9 },
          owners: { ads: 5 },
        },
        lot: [0, 1, 1, 1, 2, 2, 2, 1, 2, 1, 1, 0],
      },
      { year: 2019, ads: 2 },
      { year: 2018, ads: 3 },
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

/** The place of each town, from the most ads to the least. Towns with the same ads share a place. */
export const placeByTown: Record<string, number> = {
  Adjuntas: 34,
  Aguada: 62,
  Aguadilla: 15,
  "Aguas Buenas": 55,
  Aibonito: 34,
  Añasco: 50,
  Arecibo: 5,
  Arroyo: 71,
  Barceloneta: 62,
  Barranquitas: 46,
  Bayamón: 3,
  "Cabo Rojo": 25,
  Caguas: 2,
  Camuy: 55,
  Canóvanas: 22,
  Carolina: 4,
  Cataño: 62,
  Cayey: 16,
  Ceiba: 26,
  Ciales: 37,
  Cidra: 26,
  Coamo: 37,
  Comerío: 55,
  Corozal: 55,
  Culebra: 77,
  Dorado: 8,
  Fajardo: 17,
  Florida: 62,
  Guánica: 26,
  Guayama: 46,
  Guayanilla: 50,
  Guaynabo: 7,
  Gurabo: 20,
  Hatillo: 18,
  Hormigueros: 32,
  Humacao: 10,
  Isabela: 22,
  Jayuya: 26,
  "Juana Díaz": 69,
  Juncos: 21,
  Lajas: 45,
  Lares: 62,
  "Las Marías": 26,
  "Las Piedras": 26,
  Loíza: 62,
  Luquillo: 32,
  Manatí: 13,
  Maricao: 77,
  Maunabo: 55,
  Mayagüez: 11,
  Moca: 50,
  Morovis: 71,
  Naguabo: 46,
  Naranjito: 37,
  Orocovis: 55,
  Patillas: 71,
  Peñuelas: 71,
  Ponce: 6,
  Quebradillas: 50,
  Rincón: 55,
  "Río Grande": 18,
  "Sabana Grande": 50,
  Salinas: 37,
  "San Germán": 69,
  "San Juan": 1,
  "San Lorenzo": 46,
  "San Sebastián": 37,
  "Santa Isabel": 37,
  "Toa Alta": 24,
  "Toa Baja": 12,
  "Trujillo Alto": 14,
  Utuado: 62,
  "Vega Alta": 34,
  "Vega Baja": 9,
  Vieques: 71,
  Villalba: 71,
  Yabucoa: 37,
  Yauco: 37,
};

/** The towns with the most ads, and how much of all of them they have together, in percent. */
export const mostAds = { towns: ["San Juan", "Caguas"], share: 31 };

/** 1 of every 7 ads is for one of the 5 most listed models. */
export const mostListed = { models: 5, of: 7 };

/** For the small pictures of the pages to come. */
export const previews = {
  deal: { make: "Yunque", model: "Coquí", year: 2021, price: 15_900 },
  check: { make: "Yunque", model: "Coquí", year: 2021, price: 18_500 },
  budget: {
    pay: 3_200,
    car: 320,
    months: 60,
    /** Interest in a year, in percent. */
    rate: 8,
    cars: [
      { make: "Yunque", model: "Reinita", year: 2022 },
      { make: "Caguana", model: "Pitirre", year: 2019 },
      { make: "Borikén", model: "Múcaro", year: 2019 },
    ],
  },
  helper: { make: "Yunque", model: "Yagrumo", year: 2019 },
};

export const updated = { here: "2026-12-28", us: "2026-12-01" };
