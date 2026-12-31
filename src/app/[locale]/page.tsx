import { useFormatter, useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { AutoDevBadge } from "@/components/auto-dev-badge";
import { Finding } from "@/components/finding";
import { type Comparison, comparisons, updated } from "@/data/sample";

/** Puerto Rico writes numbers the US way in both languages: $12,500. */
const number = (value: number) => value.toLocaleString("en-US");
const dollars = (value: number) => `$${number(value)}`;

/** How many letters surely fit in one line of the headline: on a phone, and on a computer. */
const LETTERS = { narrow: 12.7, wide: 17.5 };

const RULES = ["dealers", "asking", "nothing", "enough"] as const;
/** The pages still to come, in the order of the plan. Each one becomes a link when it exists. */
const PAGES = ["car", "us", "deals", "check", "budget", "helper", "method", "about"] as const;

function TheFinding() {
  const t = useTranslations("Home");
  const format = useFormatter();
  const day = (date: string, dateStyle: "long" | "medium") =>
    format.dateTime(new Date(date), { dateStyle, timeZone: "UTC" });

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

export default function Home() {
  const home = useTranslations("Home");
  const method = useTranslations("Method");
  const next = useTranslations("Next");
  return (
    <>
      {/* It stays on top while you scroll, so every screenshot of this page has it. */}
      <p className="gutter sticky top-0 z-20 flex min-h-10 flex-wrap items-center gap-x-2 bg-ink py-1 text-paper max-[24rem]:text-[0.8125rem]">
        <b className="font-bold">{home("sample")}</b>
        <span className="max-sm:hidden">{home("sampleMore")}</span>
      </p>

      <TheFinding />

      <section className="gutter border-t-2 border-ink py-16 lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24">
        <h2 className="title max-w-[8em]">{method("title")}</h2>
        <dl className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:mt-1">
          {RULES.map((rule) => (
            <div key={rule}>
              <dt className="text-xl leading-tight font-bold">{method(rule)}</dt>
              <dd className="mt-2 leading-normal text-pretty">{method(`${rule}Why`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="gutter bg-ink py-16 text-paper lg:py-24">
        <h2 className="headline max-w-[9em]">{next("title")}</h2>
        <p className="mt-6 max-w-[34em] text-xl">{next("soon")}</p>
        <ul className="mt-12 grid gap-x-16 md:grid-cols-2">
          {PAGES.map((page) => (
            <li key={page} className="border-t border-paper/30 py-5">
              <h3 className="text-3xl leading-none font-extrabold font-stretch-[78%] sm:text-4xl">
                {next(page)}
              </h3>
              <p className="mt-2 max-w-[34em] leading-normal">{next(`${page}About`)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
