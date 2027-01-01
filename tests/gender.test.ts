import { expect, test } from "vitest";
import { genderOf } from "@/lib/gender";

test("each car is un or una, as people say it", () => {
  for (const [make, model, body, said] of [
    ["Toyota", "Corolla", "car", "un"],
    ["Toyota", "Tacoma", "pickup", "una"],
    ["Toyota", "Sienna", "van", "una"],
    ["Ford", "Explorer", "suv", "una"],
    ["Jeep", "Wrangler", "suv", "un"],
    ["Jeep", "Gladiator", "pickup", "un"],
    ["MINI", "Cooper Countryman", "suv", "un"],
    ["Kia", "Soul", "suv", "un"],
    ["Kia", "Sportage", "suv", "una"],
  ] as const)
    expect(genderOf({ make, model, body }), `${make} ${model}`).toBe(said);
});
