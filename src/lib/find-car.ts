import type { Model } from "@/data/types";
import { nameOf } from "./name";
import { slugOf } from "./slug";

/** Finds "toyota-corolla-2021" among the cars: its place, and the place of its year. */
export function findCar(models: Model[], car: string | null | undefined) {
  const [, slug, asked] = car?.match(/^(.*)-(\d+)$/) ?? [];
  if (!slug) return;
  const model = models.findIndex((one) => slugOf(nameOf(one)) === slug);
  const year = models[model]?.years.findIndex((one) => one.year === Number(asked)) ?? -1;
  if (year >= 0) return { model, year };
}
