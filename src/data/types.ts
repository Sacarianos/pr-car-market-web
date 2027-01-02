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
    /** Where the first column of the picture ends. Missing when that is $0 or under. */
    under?: number;
    /** Where the last column starts. */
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
  /** In Spanish only a "car" takes "un". An SUV, a pickup, and a van take "una". */
  body: "car" | "suv" | "pickup" | "van";
  /** Every used one, of any year. */
  ads: number;
  years: [Year, ...Year[]];
  /** Missing when no year has enough ads for a price by miles. Then it has no page of its own. */
  page?: true;
};

/** How many ads were compared. Here, only the dealers' ones that say their miles. */
type Compared = { here: number; us: number };

export type Comparison = Pick<Model, "make" | "model" | "body"> & {
  /** How far the asking price here is from the US one, in percent. Below zero is cheaper here. */
  gap: number;
  ads: Compared;
  /**
   * One year and version of this model, to show the gap in dollars. Both prices are for its miles.
   * Missing when no version has enough ads.
   */
  example?: {
    year: number;
    version: string;
    miles: number;
    here: number;
    us: number;
    apart: number;
    ads: Compared;
  };
};

/** One model in the full list. */
export type Ranked = Omit<Comparison, "example"> & {
  /** From the one with the most ads here to the one with the fewest. */
  versions: string[];
  /** The ads here that don't say 2WD or 4WD. Only for a model where that matters. */
  noDriveAds?: number;
};

export type Uncompared = Pick<Model, "make" | "model" | "body"> & {
  reason: "few_matches" | "versions_unknown";
};

/** Everything the page of here and the US shows. */
export type Versus = {
  updated: { here: string; us: string };
  /** From the most expensive here to the cheapest. */
  compared: Ranked[];
  /** How many of those cost more here. */
  pricier: number;
  uncompared: Uncompared[];
  /**
   * The rest, from the most listed to the least. `pr-car-market` doesn't say which reason each one has:
   * few dealers' ads, or versions that it can't tell apart.
   */
  others: Pick<Model, "make" | "model">[];
};

/** What cars cost in one region. */
export type Region = {
  name: string;
  /** All the used ones of its towns, and the ones that could be compared with similar ads. */
  ads: { all: number; compared: number };
  /** Nothing with too few sellers. */
  result?: {
    /** The middle price of every used car there: of different cars. */
    middle: number;
    /** How much more the same car asks than on the whole island, in percent. */
    difference: number;
    /** If that difference counts. `pr-car-market` decides. */
    countsAs: "more" | "less" | "same";
  };
};

/** Everything Home shows. Every number arrives finished: the site works out none of them. */
export type Market = {
  /** Every used car, of any model. */
  ads: number;
  updated: { here: string; us?: string };
  /** From the most listed to the least. */
  models: [Model, ...Model[]];
  /** From the most expensive here to the cheapest. */
  comparisons: Comparison[];
  adsByTown: Record<string, number>;
  /** From the town with the most ads to the least. Towns with the same ads share a place. */
  placeByTown: Record<string, number>;
  regionByTown: Record<string, string>;
  /** From the newest update that has them, if at least one region has a result. */
  regions?: { on: string; all: Region[] };
};

/** One year of a car on its page. */
export type YearPrices = {
  year: number;
  /**
   * How many similar ads there are: the same model, up to a year older or newer, that say their
   * miles. With fewer than 8, there is no price.
   */
  similar: number;
  /** Every price is already adjusted to the year and the miles it is for. */
  prices?: {
    /** The similar ads have from "fewest" to "most" miles. Outside of them there is no price. */
    fewest: number;
    most: number;
    /** The middle miles of that year's ads. With fewer than 8, of its similar ads. */
    usual: number;
    /** The miles of the first price. Each next one has `MILES.step` more. */
    from: number;
    /** The middle price, and the middle half of the ads: from "low" to "high". */
    middle: number[];
    low: number[];
    high: number[];
    /** How much less the last price is than the first one. Missing when the ads can't show it. */
    drop?: number;
  };
};

/** A price needs this many similar ads. */
export const FEWEST_ADS = 8;

/** `pr-car-market` leaves older cars out of the comparison with the US. */
export const OLDEST_COMPARED = 2015;

/** With fewer ads here, a few more can change the gap with the US a lot. The page says so. */
export const FEW_HERE = 20;

/** The miles a visitor can pick. */
export const MILES = { fewest: 10_000, most: 150_000, step: 10_000 };

export type Car = Pick<Model, "make" | "model" | "body" | "ads"> & {
  /** From the newest to the oldest. Empty when none has a price: then the car has no page. */
  years: YearPrices[];
  /** Without years: the most similar ads that any year has. */
  similar?: number;
  /** The year with the most ads, as Home starts with. Missing when Home doesn't have this car. */
  main?: number;
  comparison?: Comparison;
};

/** Everything the pages of the cars show: every model, from the most listed to the least. */
export type Cars = { updated: Market["updated"]; cars: Car[] };
