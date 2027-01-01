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
};
