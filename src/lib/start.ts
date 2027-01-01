import type { Year } from "@/data/types";

/** The year of a model with the most ads: the one with the best answer. */
export const mainYear = (years: [Year, ...Year[]]) =>
  years.reduce((a, b) => (b.ads > a.ads ? b : a)).year;
