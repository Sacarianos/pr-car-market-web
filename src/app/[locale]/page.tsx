import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { AutoDevBadge } from "@/components/auto-dev-badge";
import { Coming } from "@/components/coming";
import { Finding } from "@/components/finding";
import { Search } from "@/components/search";
import { ShownCar } from "@/components/shown-car";
import { TopModels } from "@/components/top-models";
import { TownMap } from "@/components/town-map";
import {
  allAds,
  type Comparison,
  comparisons,
  type Model,
  models,
  updated,
  type Year,
} from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { startYear } from "@/lib/start";

/** How many letters surely fit in one line of the headline: on a phone, and on a computer. */
const LETTERS = { narrow: 12.5, wide: 17.5 };

function TheFinding() {
  const t = useTranslations("Gap");
  const { number, dollars, day } = useFormats();

  const write = ({ make, model, body, gap, example, ads }: Comparison) => {
    const name = nameOf({ make, model });
    const direction = gap > 0 ? "more" : gap < 0 ? "less" : "same";
    const sign = { more: "+", less: "−", same: "" }[direction];
    const percent = Math.abs(gap);
    const values = { make, model, body, direction, percent, year: String(example.year) };
    // A headline with a longer line gets smaller letters. That way every headline takes the same
    // space, and nothing moves when a visitor picks another car.
    const size = (breaks: keyof typeof LETTERS) => {
      const text = t.markup("finding", {
        ...values,
        more: (words) => words,
        less: (words) => words,
        narrow: () => (breaks === "narrow" ? "\n" : ""),
        wide: () => (breaks === "wide" ? "\n" : ""),
      });
      const longest = Math.max(...text.split("\n").map((line) => line.trim().length));
      return Math.min(1, LETTERS[breaks] / longest);
    };
    return {
      slug: slugOf(name),
      year: example.year,
      // Someone can search a year that has no comparison. Then the page says so.
      notYet: Object.fromEntries(
        (models.find((other) => nameOf(other) === name)?.years ?? [])
          .filter(({ year }) => year !== example.year)
          .map(({ year }) => [year, t("notYet", { body, year: String(year) })]),
      ),
      body,
      gap,
      headlineSize: { "--narrow": size("narrow"), "--wide": size("wide") } as CSSProperties,
      headline: t.rich("finding", {
        ...values,
        more: (text) => <span className="text-more">{text}</span>,
        less: (text) => <span className="text-less">{text}</span>,
        narrow: () => <br className="lg:hidden" />,
        wide: () => <br className="max-lg:hidden" />,
      }),
      name: t.rich("car", {
        make,
        model,
        year: String(example.year),
        light: (text) => <span className="font-normal">{text}</span>,
      }),
      example: t("example", { model: name, year: String(example.year) }),
      hereWho: t("here", { miles: number(example.miles) }),
      here: dollars(example.here),
      hereFrom: t("fromHere", { ads: number(ads.here), date: day(updated.here, "medium") }),
      us: dollars(example.us),
      usFrom: t("from", { ads: number(ads.us), date: day(updated.us, "medium") }),
      apart: t("apart", { direction, amount: dollars(example.apart) }),
      apartShort: gap === 0 ? undefined : `${sign}${dollars(example.apart)}`,
      gapShort: `${sign}${percent}%`,
      gapLong: t("gap", { direction, percent }),
      ads: t("ads", { here: number(ads.here), us: number(ads.us) }),
      adsLong: t("adsLong", { here: number(ads.here), us: number(ads.us) }),
    };
  };
  const [first, ...others] = comparisons;

  return (
    <Finding
      cars={[write(first), ...others.map(write)]}
      compared={t("compared")}
      badge={<AutoDevBadge />}
      texts={{
        us: t("us"),
        usShort: t("usShort"),
        length: t("length"),
        chart: t("chart"),
        chartHelp: t("chartHelp"),
        cheaper: t("cheaper"),
        pricier: t("pricier"),
        more: t("more"),
        chartFrom: t("chartFrom", { here: day(updated.here, "long"), us: day(updated.us, "long") }),
      }}
    />
  );
}

function TheSearch() {
  const t = useTranslations("Search");
  const { number, dollars, day } = useFormats();
  const date = day(updated.here, "medium");
  const seller = ({ price, ads }: { price?: number; ads: number }) => ({
    price: price ? dollars(price) : t("missing"),
    ads: price ? t("ads", { ads }) : t("missingAds", { ads }),
  });
  /** The way down to the comparison. It says which year is there, when it isn't the searched one. */
  const next = (name: string, body: Model["body"], year: number) => {
    const compared = comparisons.find((other) => nameOf(other) === name)?.example.year ?? year;
    return t("next", { same: String(compared === year), body, year: String(compared) });
  };
  /** The closest year that has a price, for a year without one. */
  const instead = (years: Year[], year: number) => {
    const [closest] = years
      .filter(({ price }) => price)
      .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year));
    return (
      closest && {
        year: closest.year,
        text: t("instead", { year: String(closest.year), ads: closest.ads }),
      }
    );
  };
  const write = ({ make, model, ads: all, body, years }: Model) => ({
    make,
    model,
    ads: all,
    slug: slugOf(nameOf({ make, model })),
    body,
    before: t("before", { body }),
    years: years.map(({ year, ads, price, lot }) => ({
      year,
      ads,
      title: price ? t("usual") : t("notUsual"),
      answer: price
        ? t("range", { low: dollars(price.low), high: dollars(price.high) })
        : t("few", { ads }),
      from: price ? t("half", { ads: number(ads), date }) : t("fewWhy", { date }),
      price: price && {
        edges: [price.under, price.low, price.high, price.over].map(dollars),
        dealers: seller(price.dealers),
        owners: seller(price.owners),
      },
      lot,
      next: next(nameOf({ make, model }), body, year),
      instead: price ? undefined : instead(years, year),
    })),
  });
  const [first, ...others] = [...models].sort((a, b) => nameOf(a).localeCompare(nameOf(b), "es"));
  const start = [first, ...others].findIndex((one) => nameOf(one) === nameOf(models[0]));
  return (
    <Search
      models={[write(first), ...others.map(write)]}
      start={{ model: start, year: startYear }}
      yearFirst={useLocale() === "en"}
      texts={{
        after: t("after"),
        make: t("make"),
        model: t("model"),
        year: t("year"),
        below: t("below"),
        usual: t("middle"),
        above: t("above"),
        lot: t("lot"),
        dealers: t("dealers"),
        owners: t("owners"),
        unknown: t("unknown", {
          model: nameOf(models[0]),
          body: models[0].body,
          year: String(models[0].years[startYear].year),
        }),
        copy: t("copy"),
        copied: t("copied"),
        copyHere: t("copyHere"),
        about: t("about", { ads: number(allAds), date }),
      }}
    />
  );
}

/** The road under the search leads to every part of the page. */
function Road() {
  const t = useTranslations("Road");
  const locale = useLocale();
  return (
    <nav aria-label={t("label")} className="gutter road on-ink text-paper">
      <ul className="grid grid-cols-[auto_auto] gap-x-4 sm:flex">
        {(["finding", "top", "towns", "next"] as const).map((part) => (
          <li key={part}>
            <a href={`#${part}-${locale}`}>{t(part)}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Site");
  return { title: t("home") };
}

export default function Home() {
  const sample = useTranslations("Sample");
  return (
    <>
      {/* It stays on top while you scroll, so every screenshot of this page has it. */}
      <p className="gutter sticky top-0 z-20 border-[#7f8ca3] border-b flex min-h-10 flex-wrap items-center gap-x-2 bg-ink py-1 text-paper max-[24rem]:text-[0.8125rem]">
        <b className="font-bold">{sample("notice")}</b>
        <span className="max-sm:hidden">{sample("more")}</span>
      </p>
      <ShownCar>
        <TheSearch />
        <Road />
        <TheFinding />
        <TopModels />
        <TownMap />
        <Coming />
      </ShownCar>
    </>
  );
}
