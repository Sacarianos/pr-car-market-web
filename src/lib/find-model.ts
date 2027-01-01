import { slugOf } from "./slug";

type Named = { slug: string; versions?: string[] };

const YEAR = /^(19[89]|20[0-2])\d$/;
const NICKNAMES: Record<string, string> = { chevy: "chevrolet" };

/**
 * How many letters have to change, come in, go out, or trade places with the one beside them to turn
 * one word into the other.
 */
function apart(a: string, b: string) {
  const rows = [Array.from({ length: b.length + 1 }, (_, at) => at)];
  for (let i = 1; i <= a.length; i++) {
    const [above, now] = [rows[i - 1], [i]];
    for (let j = 1; j <= b.length; j++) {
      const change = above[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      const traded = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      now.push(
        Math.min(change, above[j] + 1, now[j - 1] + 1, traded ? rows[i - 2][j - 2] + 1 : change),
      );
    }
    rows.push(now);
  }
  return rows[a.length][b.length];
}

/** "corola" and "hunday" are misspelled. In a short word, one letter makes it another word. */
function misspelled(word: string, real: string) {
  const length = Math.max(word.length, real.length);
  return length >= 5 && !/\d/.test(word) && apart(word, real) <= (length >= 7 ? 2 : 1);
}

/** If a name or a version has this word. One or two letters only count where a word starts. */
function has(slug: string, word: string) {
  return /^[a-z]{1,2}$/.test(word)
    ? slug.split("-").some((part) => part.startsWith(word))
    : slug.replaceAll("-", "").includes(word);
}

/**
 * The models with every word of a search, in any order and without signs: "f150" and "ford f 150" find
 * the "Ford F-150", and "glc 300" the GLC that has a version 300. If no model has them all, "close"
 * says that these are the closest ones.
 *
 * A year doesn't count, because the comparison is of the whole model. "year" says that there was one.
 */
export function findModels<T extends Named>(models: T[], search: string) {
  const all = slugOf(search).split("-").filter(Boolean);
  const withoutYear = all.filter((word) => !YEAR.test(word));
  const words = (withoutYear.length > 0 ? withoutYear : all).map((word) => NICKNAMES[word] ?? word);
  const year = withoutYear.length > 0 && withoutYear.length < all.length;
  const ready = models.map((model) => ({
    model,
    texts: [model.slug, ...(model.versions ?? []).map(slugOf)],
  }));
  const known = words.map((word) =>
    ready.some(({ texts }) => texts.some((text) => has(text, word))),
  );
  const scored = ready.map(({ model, texts }) => {
    const exact = words.filter((word) => texts.some((text) => has(text, word)));
    const almost = words.filter(
      (word, at) => !known[at] && model.slug.split("-").some((part) => misspelled(word, part)),
    );
    // One or two letters alone are in too many names to mean something.
    const score = [...exact, ...almost].filter((word) => word.length > 2).length;
    return { model, every: exact.length === words.length, score };
  });
  const found = scored.filter(({ every }) => every);
  if (found.length > 0) return { models: found.map(({ model }) => model), close: false, year };
  const most = Math.max(0, ...scored.map(({ score }) => score));
  const closest = scored.filter(({ score }) => score > 0 && score === most);
  return { models: closest.map(({ model }) => model), close: closest.length > 0, year };
}
