import { expect, test } from "vitest";
import en from "../messages/en.json";
import es from "../messages/es.json";

type Texts = { [key: string]: string | Texts };

/** Every text as "Home.title {make}": its name, then the values it needs. */
function shape(texts: Texts, path = ""): string[] {
  return Object.entries(texts).flatMap(([key, text]) => {
    if (typeof text !== "string") return shape(text, `${path}${key}.`);
    const values = [...text.matchAll(/{\s*(\w+)/g)].map(([, name]) => name).sort();
    return [`${path}${key} ${text.trim() ? "" : "(empty)"}${values.join(" ")}`];
  });
}

test("every text exists in both languages and uses the same values", () => {
  expect(shape(en).sort()).toEqual(shape(es).sort());
  expect(shape(es).filter((text) => text.includes("(empty)"))).toEqual([]);
});
