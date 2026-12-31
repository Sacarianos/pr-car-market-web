import { expect, test } from "vitest";
import en from "../messages/en.json";
import es from "../messages/es.json";

type Texts = { [key: string]: string | Texts };

/** The names of the values in a text: "{n, plural, one {ad} other {ads}}" needs only "n". */
function valuesIn(text: string): string[] {
  const names = new Set<string>();
  let depth = 0;
  for (const [brace, name] of text.matchAll(/[{}]\s*(\w*)/g)) {
    // Inside a plural, every second level is a wording, not a value.
    if (brace.startsWith("{") && depth % 2 === 0) names.add(name);
    depth += brace.startsWith("{") ? 1 : -1;
  }
  return [...names].sort();
}

/** Every text as "Home.title {make}": its name, then the values it needs. */
function shape(texts: Texts, path = ""): string[] {
  return Object.entries(texts).flatMap(([key, text]) => {
    if (typeof text !== "string") return shape(text, `${path}${key}.`);
    return [`${path}${key} ${text.trim() ? "" : "(empty)"}${valuesIn(text).join(" ")}`];
  });
}

test("every text exists in both languages and uses the same values", () => {
  expect(shape(en).sort()).toEqual(shape(es).sort());
  expect(shape(es).filter((text) => text.includes("(empty)"))).toEqual([]);
});

test("a plural's wordings aren't mistaken for values", () => {
  const text = "{n, plural, one {ad in {town}} other {ads in {town}}} from {year}";
  expect(valuesIn(text)).toEqual(["n", "town", "year"]);
});

/** Every sentence with "what" in it that isn't a question. In Spanish, "lo que" and "qué". */
function wordy(texts: Texts): string[] {
  return Object.values(texts).flatMap((text) => {
    if (typeof text !== "string") return wordy(text);
    const sentences = text.match(/[^.?!]+[.?!]*/g) ?? [];
    return sentences.filter(
      (words) =>
        !words.endsWith("?") && /(?<!\p{L})(what|lo que|(?<!por )qué)(?!\p{L})/iu.test(words),
    );
  });
}

test('"what" is only for questions', () => {
  expect(
    wordy({ a: "What it costs. What is it worth?", b: { c: "Lo que piden", d: "Por qué" } }),
  ).toEqual(["What it costs.", "Lo que piden"]);
  expect([...wordy(es), ...wordy(en)]).toEqual([]);
});
