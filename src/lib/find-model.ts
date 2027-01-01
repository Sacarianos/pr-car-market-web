import { slugOf } from "./slug";

type Named = { slug: string; versions?: string[] };

const plain = (text: string) => slugOf(text).replaceAll("-", "");
const YEAR = /^(19[89]|20[0-2])\d$/;

/**
 * The models with every word of a search, in any order and without signs: "f150" and "ford f 150" find
 * the "Ford F-150", and "glc 300" the GLC that has a version 300. A year doesn't count, because the
 * comparison is of the whole model. If no model has them all, "close" says that these have the most.
 */
export function findModels<T extends Named>(models: T[], search: string) {
  const all = slugOf(search).split("-").filter(Boolean);
  const withoutYear = all.filter((word) => !YEAR.test(word));
  const words = withoutYear.length > 0 ? withoutYear : all;
  const scored = models.map((model) => {
    const name = plain(model.slug);
    const versions = model.versions?.map(plain) ?? [];
    const has = words.filter(
      (word) => name.includes(word) || versions.some((version) => version.includes(word)),
    );
    // One letter or number alone is in too many names to mean something.
    return { model, every: has.length === words.length, has: has.filter((word) => word[1]).length };
  });
  const found = scored.filter(({ every }) => every);
  if (found.length > 0) return { models: found.map(({ model }) => model), close: false };
  const most = Math.max(0, ...scored.map(({ has }) => has));
  return {
    models: scored.filter(({ has }) => has > 0 && has === most).map(({ model }) => model),
    close: most > 0,
  };
}
