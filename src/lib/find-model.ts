import { slugOf } from "./slug";

type Named = { slug: string; versions?: string[] };

const YEAR = /^(19[89]|20[0-2])\d$/;
/** "corolla del 2018" and "un corolla". Not "a": it's a Mercedes-Benz. */
const JOINING = /^(un|una|de|del|el|la|the)$/;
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
 * A year doesn't count, because the comparison is of the whole model. "year" is the one in the search.
 */
export function findModels<T extends Named>(models: T[], search: string) {
  const written = slugOf(search).split("-").filter(Boolean);
  const named = written.filter((word) => !JOINING.test(word));
  const all = named.length > 0 ? named : written;
  const withoutYear = all.filter((word) => !YEAR.test(word));
  const typed = (withoutYear.length > 0 ? withoutYear : all).map((word) => NICKNAMES[word] ?? word);
  const year =
    withoutYear.length > 0 ? Number(all.find((word) => YEAR.test(word))) || undefined : undefined;
  // Only signs, like "???".
  if (search.trim() && typed.length === 0) return { models: [], close: false, year };
  const ready = models.map((model) => ({
    model,
    texts: [model.slug, ...(model.versions ?? []).map(slugOf)],
  }));
  const isKnown = (word: string) =>
    ready.some(({ texts }) => texts.some((text) => has(text, word)));
  // "glc300" is the GLC that has a version 300.
  const words = typed.flatMap((word) =>
    isKnown(word) ? [word] : (word.match(/[a-z]+|\d+/g) ?? [word]),
  );
  const unknown = words.filter((word) => !isKnown(word));
  const scored = ready.map(({ model, texts }) => {
    const parts = model.slug.split("-");
    const exact = words.filter((word) => texts.some((text) => has(text, word)));
    const almost = unknown.filter((word) => parts.some((part) => misspelled(word, part)));
    const long = [...exact, ...almost].filter((word) => word.length > 2);
    // A whole word of the name says more than a part of it or a version: "lexus is 300" is an IS, even
    // if an ES has a version 300. One or two letters alone are in too many names to mean something.
    const whole = exact.filter((word) => parts.includes(word));
    const score = long.length > 0 ? long.length + 2 * whole.length : 0;
    return { model, every: exact.length === words.length, score };
  });
  const found = scored.filter(({ every }) => every);
  if (found.length > 0) return { models: found.map(({ model }) => model), close: false, year };
  const most = Math.max(0, ...scored.map(({ score }) => score));
  const closest = scored.filter(({ score }) => score > 0 && score === most);
  return { models: closest.map(({ model }) => model), close: closest.length > 0, year };
}
