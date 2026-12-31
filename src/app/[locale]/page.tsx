import { useLocale, useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { AutoDevBadge } from "@/components/auto-dev-badge";
import { Finding } from "@/components/finding";
import { MiniCarDrawings } from "@/components/mini-car";
import { Search } from "@/components/search";
import { TopModels } from "@/components/top-models";
import { TownMap } from "@/components/town-map";
import { allAds, type Comparison, comparisons, type Model, models, updated } from "@/data/sample";
import { useFormats } from "@/lib/formats";

/** How many letters surely fit in one line of the headline: on a phone, and on a computer. */
const LETTERS = { narrow: 12.7, wide: 17.5 };

/** The pages still to come, in the order of the plan. Each one becomes a link when it exists. */
const PAGES = [
  "car",
  "us",
  "deals",
  "check",
  "trend",
  "budget",
  "helper",
  "method",
  "about",
] as const;

function TheFinding() {
  const t = useTranslations("Gap");
  const { number, dollars, day } = useFormats();

  const write = ({ model, body, gap, example, ads }: Comparison) => {
    const direction = gap > 0 ? "more" : gap < 0 ? "less" : "same";
    const sign = { more: "+", less: "−", same: "" }[direction];
    const percent = Math.abs(gap);
    const values = { model, body, direction, percent };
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
      model,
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
      example: t("example", { model, year: String(example.year), miles: number(example.miles) }),
      here: dollars(example.here),
      hereFrom: t("from", { ads: number(ads.here), date: day(updated.here, "medium") }),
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
        here: t("here"),
        us: t("us"),
        length: t("length"),
        chart: t("chart"),
        chartHelp: t("chartHelp"),
        cheaper: t("cheaper"),
        pricier: t("pricier"),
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
    ads: t("ads", { ads }),
  });
  const write = ({ model, body, years }: Model) => ({
    model,
    body,
    before: t("before", { body }),
    years: years.map(({ year, ads, price, lot }) => ({
      year,
      answer: price
        ? t("range", { low: dollars(price.low), high: dollars(price.high) })
        : t("few", { ads }),
      from: price ? t("from", { ads: number(ads), date }) : t("fewWhy"),
      price: price && {
        ...price,
        dealers: seller(price.dealers),
        owners: seller(price.owners),
      },
      lot: lot && {
        ...lot,
        prices: [0, 0.5, 1].map((part) => dollars(lot.from + part * lot.step * lot.cars.length)),
      },
    })),
  });
  const [first, ...others] = models;
  return (
    <Search
      models={[write(first), ...others.map(write)]}
      start={2}
      yearFirst={useLocale() === "en"}
      texts={{
        after: t("after"),
        model: t("model"),
        year: t("year"),
        usual: t("usual"),
        lot: t("lot"),
        dealers: t("dealers"),
        owners: t("owners"),
        about: t("about", { ads: number(allAds), date: day(updated.here, "long") }),
      }}
    />
  );
}

export default function Home() {
  const sample = useTranslations("Sample");
  const next = useTranslations("Next");
  return (
    <>
      {/* It stays on top while you scroll, so every screenshot of this page has it. */}
      <p className="gutter sticky top-0 z-20 flex min-h-10 flex-wrap items-center gap-x-2 bg-ink py-1 text-paper max-[24rem]:text-[0.8125rem]">
        <b className="font-bold">{sample("notice")}</b>
        <span className="max-sm:hidden">{sample("more")}</span>
      </p>
      <MiniCarDrawings />
      <TheSearch />
      <TopModels />
      <TheFinding />
      <TownMap />
      <section className="gutter bg-ink py-16 text-paper lg:py-24">
        <h2 className="title">{next("title")}</h2>
        <ul className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {PAGES.map((page) => (
            <li key={page} className="border-t border-paper/30 py-5">
              <h3 className="text-2xl leading-none font-extrabold font-stretch-[78%] sm:text-3xl">
                {next(page)}
              </h3>
              <p className="mt-2 leading-normal text-pretty">{next(`${page}About`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
