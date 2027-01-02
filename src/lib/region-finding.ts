import type { Region } from "@/data/types";

/**
 * What the headline says about the regions. `pr-car-market` decides if the same car costs more or
 * less in one: this only puts its answers together.
 */
export function findingOf(regions: Region[]) {
  const known = regions.flatMap(({ name, result }) => (result ? [{ name, ...result }] : []));
  if (known.length === 0) return;
  const named = (answer: "more" | "less") =>
    known.filter(({ countsAs }) => countsAs === answer).map(({ name }) => name);
  const [more, less] = [named("more"), named("less")];
  const [first, second] = known.map(({ middle }) => middle).sort((a, b) => b - a);
  return {
    more,
    less,
    /** The region with the priciest cars, if it is only one and every price is known. */
    priciest:
      known.length === regions.length && first > second
        ? known.find(({ middle }) => middle === first)?.name
        : undefined,
    /** The regions with an answer, when one has none. */
    only: known.length < regions.length ? known.map(({ name }) => name) : undefined,
  };
}
