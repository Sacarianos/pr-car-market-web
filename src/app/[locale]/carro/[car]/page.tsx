import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CarValue, type Pick, type Price } from "@/components/car-value";
import { SampleNotice } from "@/components/sample-notice";
import { VersusUs } from "@/components/versus-us";
import { comparisons, models, updated } from "@/data/sample";
import { MILES, pricesByModel, type YearPrices } from "@/data/sample-prices";
import type { Model } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";

// A car that isn't here waits for its answer, so its address gets a real 404.
export const ensureStatic = "navigation";

const find = (slug: string) => models.find((model) => slugOf(nameOf(model)) === slug);

export function generateStaticParams() {
  return models.map((model) => ({ car: slugOf(nameOf(model)) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/carro/[car]">): Promise<Metadata> {
  const model = find((await params).car);
  if (!model) return {};
  const t = await getTranslations("Car");
  return { title: t("title", { make: model.make, model: model.model, body: model.body }) };
}

/** Every number of miles a visitor can pick. */
const everyMiles = Array.from(
  { length: (MILES.most - MILES.fewest) / MILES.step + 1 },
  (_, at) => MILES.fewest + at * MILES.step,
);

/** Every page starts with the year that is compared with the US. */
const startOf = (name: string) => {
  const compared = comparisons.find((other) => nameOf(other) === name)?.example?.year;
  const place = pricesByModel[slugOf(name)].findIndex(({ year }) => year === compared);
  return Math.max(place, 0);
};

/** The place of a price in its list, or nothing when there is none for those miles. */
function priceAt({ prices }: YearPrices, at: number) {
  const place = prices ? at - (prices.from - MILES.fewest) / MILES.step : -1;
  const middle = prices?.middle[place];
  if (!prices || !middle) return;
  return { middle, low: prices.low[place], high: prices.high[place] };
}

/** The closest miles of that year with a price. Without any, those of the closest year. */
function closestTo(years: YearPrices[], picked: Pick): Pick | undefined {
  const all = years.flatMap((year, index) =>
    everyMiles.flatMap((_, at) => (priceAt(year, at) ? [{ year: index, at }] : [])),
  );
  const farOf = ({ year, at }: Pick) =>
    1000 * Math.abs(years[year].year - years[picked.year].year) + Math.abs(at - picked.at);
  return all.sort((a, b) => farOf(a) - farOf(b))[0];
}

/** The place of the miles that cars of that year usually have: the closest ones with a price. */
function usualOf(years: YearPrices[], year: number): number {
  const { prices } = years[year];
  if (prices) {
    const at = Math.round((prices.usual - MILES.fewest) / MILES.step);
    return closestTo([years[year]], { year: 0, at })?.at ?? 0;
  }
  // Without a price, those of the closest year that has one.
  const other = closestTo(years, { year, at: 0 });
  return other ? usualOf(years, other.year) : 0;
}

function TheValue({ make, model, body }: Model) {
  const t = useTranslations("Car");
  const next = useTranslations("Next");
  const { number, dollars, day } = useFormats();
  const name = nameOf({ make, model });
  const date = day(updated.here, "medium");
  const years = pricesByModel[slugOf(name)];
  const comparison = comparisons.find((other) => nameOf(other) === name);
  const example = comparison?.example;
  const [firstMiles, ...otherMiles] = everyMiles.map((amount) => ({
    amount,
    short: number(amount),
    text: t("withMiles", { miles: number(amount) }),
    byYear: t("byYear", { miles: number(amount) }),
    others: t("othersAbout", { miles: number(amount), date }),
  }));

  /** Why there is no price, in the glass and in a few words. */
  const whyNot = ({ similar, prices }: YearPrices, at: number) => {
    if (!prices)
      return { why: t("few", { ads: similar, date }), short: t("only", { ads: similar }) };
    const past = everyMiles[at] > prices.most;
    const end = number(past ? prices.most : prices.fewest);
    return {
      why: t(past ? "past" : "under", { miles: end, ads: t("ads", { ads: similar }), date }),
      short: t(past ? "upTo" : "startAt", { miles: end }),
    };
  };

  const write = (one: YearPrices, index: number) => {
    const { year, similar, prices } = one;
    const ads = t("ads", { ads: similar });
    const nothing = (at: number) => {
      const instead = closestTo(years, { year: index, at });
      if (!instead) throw new Error(`${name} has no price at all`);
      const text =
        instead.year === index
          ? t("seeMiles", { miles: number(everyMiles[instead.at]) })
          : t("seeYear", { body, year: String(years[instead.year].year) });
      return { ...whyNot(one, at), instead: { ...instead, text } };
    };
    const found = everyMiles.map((_, at) => {
      const price = priceAt(one, at);
      if (!price) return nothing(at);
      const { low, middle, high } = price;
      const half = { low: dollars(low), high: dollars(high) };
      return {
        ...price,
        price: dollars(middle),
        fair: t("fair", half),
        range: t("range", half),
      } satisfies Price;
    });
    const priced = everyMiles.filter((_, at) => priceAt(one, at));
    return {
      year,
      name: t("car", { model: name, year: String(year) }),
      from: t("half", { ads: number(similar), date }),
      ads,
      found,
      band: t("band", { ads: number(similar) }),
      usual: usualOf(years, index),
      byMiles: t("byMiles", { model: name, year: String(year) }),
      worth: prices
        ? t("worth", {
            body,
            year: String(year),
            amount: dollars(prices.drop),
            from: number(priced[0]),
            to: number(priced[priced.length - 1]),
          })
        : t("worthNone"),
    };
  };
  const [first, ...others] = years;
  const startYear = startOf(name);

  // The same kind of car goes first.
  const cars = models
    .filter((other) => nameOf(other) !== name)
    .sort((a, b) => Number(b.body === body) - Number(a.body === body))
    .map((other) => {
      const slug = slugOf(nameOf(other));
      const [all, start] = [pricesByModel[slug], startOf(nameOf(other))];
      const year = all[start];
      const at = usualOf(all, start);
      const usual = priceAt(year, at);
      return {
        slug,
        body: other.body,
        name: t("car", { model: nameOf(other), year: String(year.year) }),
        usual: {
          price: usual ? dollars(usual.middle) : t("noPrice"),
          from: usual
            ? t("usual", {
                miles: number(everyMiles[at]),
                // On a narrow phone, the number never ends a line without its word.
                ads: t("ads", { ads: year.similar }).replaceAll(" ", "\u00a0"),
              })
            : whyNot(year, at).short,
        },
        prices: everyMiles.map((_, at) => {
          const price = priceAt(year, at);
          return price
            ? { price: dollars(price.middle), from: t("ads", { ads: year.similar }) }
            : { price: t("noPrice"), from: whyNot(year, at).short };
        }),
      };
    });

  return (
    <CarValue
      body={body}
      title={t("title", { body, make, model })}
      miles={[firstMiles, ...otherMiles]}
      years={[write(first, 0), ...others.map((year, index) => write(year, index + 1))]}
      start={{ year: startYear, at: usualOf(years, startYear) }}
      texts={{
        year: t("year"),
        miles: t("miles"),
        drag: t("drag"),
        noPrice: t("noPrice"),
        compared: example
          ? t("otherCompared", {
              year: String(example.year),
              miles: number(example.miles),
            })
          : "",
        tap: t("tap"),
        similar: t("similar", { date: day(updated.here, "long") }),
        otherYear: t("otherYear", { body, year: String(years[startYear].year) }),
      }}
      others={{
        title: t("others"),
        usual: t("othersUsual", { date }),
        search: next("again"),
        cars,
      }}
    >
      {comparison && example && <VersusUs {...comparison} example={example} />}
    </CarValue>
  );
}

export default async function CarPage({ params }: PageProps<"/[locale]/carro/[car]">) {
  const model = find((await params).car);
  if (!model) notFound();
  return (
    <>
      <SampleNotice />
      <TheValue {...model} />
    </>
  );
}
