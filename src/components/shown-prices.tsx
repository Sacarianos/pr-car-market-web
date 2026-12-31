"use client";

import { PriceByYear, type PricesByYear } from "./price-by-year";
import { useShownCar } from "./shown-car";

/** The prices by year of the car that Home shows. */
export function ShownPrices({ models }: { models: (PricesByYear & { slug: string })[] }) {
  const { car } = useShownCar();
  const { slug, ...shown } =
    models.find((model) => model.slug === car?.replace(/-\d+$/, "")) ?? models[0];
  return <PriceByYear key={slug} {...shown} />;
}
