import type { Model } from "@/data/types";
import { nameOf } from "./name";

/** "Un Toyota Corolla", but "una Toyota Tacoma". A Jeep, a MINI, and a Kia Soul are "un" in any shape. */
export const genderOf = (car: Pick<Model, "make" | "model" | "body">) =>
  car.body === "car" || ["Jeep", "MINI"].includes(car.make) || nameOf(car) === "Kia Soul"
    ? "un"
    : "una";
