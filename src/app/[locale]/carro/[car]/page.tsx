import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CarValue, type Pick, type Price } from "@/components/car-value";
import { Down } from "@/components/down";
import { FindCar } from "@/components/find-car";
import { NoPrice } from "@/components/no-price";
import { SampleNotice } from "@/components/sample-notice";
import { VersusUs } from "@/components/versus-us";
import { getCars, isSample } from "@/data/market";
import { type Car, type Cars, FEWEST_ADS, MILES, type YearPrices } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { genderOf } from "@/lib/gender";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";

// A car that isn't here waits for its answer, so its address gets a real 404.
export const ensureStatic = "navigation";

const find = ({ cars }: Cars, slug: string) => cars.find((car) => slugOf(nameOf(car)) === slug);

/** How many other cars a page shows. The rest are in a list. */
const OTHERS = 8;

/** Only the cars with a price. The rest get their page, which says why, when someone asks for it. */
export async function generateStaticParams() {
  const { cars = [] } = (await getCars()) ?? {};
  const slugs = cars.filter(({ years }) => years.length > 0).map((car) => slugOf(nameOf(car)));
  // Next.js needs at least one. Without the database, any address says that it is down.
  return (slugs.length > 0 ? slugs : ["toyota-corolla"]).map((car) => ({ car }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/carro/[car]">): Promise<Metadata> {
  const cars = await getCars();
  const car = cars && find(cars, (await params).car);
  if (!car) return {};
  const t = await getTranslations("Car");
  return {
    title: t("title", { make: car.make, model: car.model, gender: genderOf(car) }),
    // A page that only says why there is no price has nothing for a search engine.
    ...(car.years.length === 0 && { robots: { index: false } }),
  };
}

/** Every number of miles a visitor can pick. */
const everyMiles = Array.from(
  { length: (MILES.most - MILES.fewest) / MILES.step + 1 },
  (_, at) => MILES.fewest + at * MILES.step,
);

/** The year that is compared with the US. Without one, the year with the most similar ads. */
function startOf({ years, comparison }: Car) {
  const compared = comparison?.example?.year;
  const place = years.findIndex(({ year, prices }) => prices && year === compared);
  if (place >= 0) return place;
  const adsOf = ({ similar, prices }: YearPrices) => (prices ? similar : 0);
  return years.reduce((best, one, index) => (adsOf(one) > adsOf(years[best]) ? index : best), 0);
}

/** The place of a price in its list, or nothing when there is none for those miles. */
function priceAt({ prices }: YearPrices, at: number) {
  const place = prices ? at - (prices.from - MILES.fewest) / MILES.step : -1;
  const middle = prices?.middle[place];
  if (!prices || !middle) return;
  return { middle, low: prices.low[place], high: prices.high[place] };
}

/** The closest miles of that year with a price. Without any, those of the closest year. */
function closestTo(years: YearPrices[], picked: Pick): Pick | undefined {
  const farOf = ({ year, at }: Pick) =>
    1000 * Math.abs(years[year].year - years[picked.year].year) + Math.abs(at - picked.at);
  let closest: Pick | undefined;
  for (const [index, year] of years.entries())
    for (const at of everyMiles.keys()) {
      const one = { year: index, at };
      if (priceAt(year, at) && (!closest || farOf(one) < farOf(closest))) closest = one;
    }
  return closest;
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

/** Every make and its models by name, to go to any of them. */
function AnyCar({ cars, shown }: { cars: Car[]; shown: Car }) {
  const t = useTranslations("Car");
  const search = useTranslations("Search");
  const byName = (a: string, b: string) => a.localeCompare(b, "es");
  const makes = [...new Set(cars.map((car) => car.make))].sort(byName).map((one) => ({
    make: one,
    models: cars
      .filter((car) => car.make === one)
      .map(({ model }) => model)
      .sort(byName),
    // They come from the most listed to the least.
    first: cars.find((car) => car.make === one && car !== shown)?.model,
  }));
  return (
    <FindCar
      makes={makes}
      start={makes.findIndex(({ make }) => make === shown.make)}
      texts={{ title: t("find"), make: search("make"), model: search("model"), see: t("see") }}
    />
  );
}

function TheValue({ car, cars, updated }: { car: Car } & Cars) {
  const t = useTranslations("Car");
  const { number, dollars, day } = useFormats();
  const { make, model, body, years, comparison } = car;
  const gender = genderOf(car);
  const name = nameOf(car);
  const date = day(updated.here, "medium");
  const example = comparison?.example;
  /**
   * The oldest and the newest year with a price: the two ends of the picture. For those miles, or
   * without them, each year with its usual ones.
   */
  const endsAt = (at?: number) => {
    const miles = at === undefined ? "usual" : number(everyMiles[at]);
    const found = years.flatMap((one, index) => {
      const price = priceAt(one, at ?? usualOf(years, index));
      if (!price) return [];
      return [{ year: String(one.year), price: dollars(price.middle), ads: one.similar }];
    });
    const [newest, oldest] = [found[0], found[found.length - 1]];
    if (!newest) return { text: t("yearsNone", { miles }), ads: "" };
    if (newest === oldest)
      return {
        text: t("yearsOne", { miles, gender, year: newest.year }),
        ads: t("yearAds", { ads: newest.ads }),
      };
    const ends = { gender, old: oldest.year, new: newest.year };
    return {
      text: t("yearsBoth", { ...ends, miles, low: oldest.price, high: newest.price }),
      ads: t("yearsAds", { ...ends, lowAds: number(oldest.ads), highAds: number(newest.ads) }),
    };
  };
  const [firstMiles, ...otherMiles] = everyMiles.map((amount, at) => ({
    amount,
    short: number(amount),
    text: t("withMiles", { miles: number(amount) }),
    byYear: endsAt(at),
    others: t("othersAbout", { miles: number(amount), date }),
  }));

  /** Why there is no price, in the glass and in a few words. */
  const whyNot = ({ year, similar, prices }: YearPrices, at: number, whose = gender) => {
    if (!prices && similar >= FEWEST_ADS)
      return {
        why: t("enough", {
          ads: t("ads", { ads: similar }),
          gender: whose,
          year: String(year),
          date,
        }),
        short: t("ads", { ads: similar }),
      };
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
          : t("seeYear", { gender, year: String(years[instead.year].year) });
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
      worth: prices?.drop
        ? t("worth", {
            gender,
            year: String(year),
            amount: dollars(prices.drop),
            from: number(priced[0]),
            to: number(priced[priced.length - 1]),
          })
        : t(prices ? "worthFlat" : "worthNone", { year: String(year) }),
    };
  };
  const [first, ...others] = years;
  const startYear = startOf(car);

  // The same kind of car goes first, and then the most listed.
  const alike = cars
    .filter((other) => other.years.length > 0 && nameOf(other) !== name)
    .sort((a, b) => Number(b.body === body) - Number(a.body === body))
    .slice(0, OTHERS)
    .map((other) => {
      const slug = slugOf(nameOf(other));
      const [all, start] = [other.years, startOf(other)];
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
      title={t("title", { gender, make, model })}
      miles={[firstMiles, ...otherMiles]}
      years={[write(first, 0), ...others.map((year, index) => write(year, index + 1))]}
      usualByYear={endsAt()}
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
        similar: t("similar", { real: String(!isSample), date: day(updated.here, "long") }),
        otherYear: t("otherYear", { gender, year: String(years[startYear].year) }),
      }}
      others={{
        title: t("others"),
        usual: t("othersUsual", { date }),
        cars: alike,
      }}
      find={<AnyCar cars={cars} shown={car} />}
    >
      {comparison && updated.us && (
        <VersusUs {...comparison} on={{ here: updated.here, us: updated.us }} />
      )}
    </CarValue>
  );
}

export default async function CarPage({ params }: PageProps<"/[locale]/carro/[car]">) {
  const { car: slug } = await params;
  const cars = await getCars();
  if (!cars) return <Down />;
  const car = find(cars, slug);
  if (!car) notFound();
  return (
    <>
      {isSample && <SampleNotice />}
      {car.years.length > 0 ? (
        <TheValue car={car} {...cars} />
      ) : (
        <NoPrice car={car} {...cars}>
          <AnyCar cars={cars.cars} shown={car} />
        </NoPrice>
      )}
    </>
  );
}
