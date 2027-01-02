import type { Metadata } from "next";
import { NextIntlClientProvider, useLocale, useMessages, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { AutoDevBadge } from "@/components/auto-dev-badge";
import { Coming } from "@/components/coming";
import { Down } from "@/components/down";
import { Finding } from "@/components/finding";
import { Regions } from "@/components/regions";
import { SampleNotice } from "@/components/sample-notice";
import { Search } from "@/components/search";
import { SendShown } from "@/components/send-shown";
import { ShownCar } from "@/components/shown-car";
import { TopModels } from "@/components/top-models";
import { TownMap } from "@/components/town-map";
import { getMarket, isSample } from "@/data/market";
import type { Comparison, Market } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { genderOf } from "@/lib/gender";
import { nameOf } from "@/lib/name";
import { findingOf } from "@/lib/region-finding";
import { slugOf } from "@/lib/slug";
import { mainYear } from "@/lib/start";
import { versionOf } from "@/lib/version";

/** How many letters surely fit in one line of the headline: on a phone, and on a computer. */
const LETTERS = { narrow: 12.5, wide: 17.5 };

/** How many models the chart always has. The others get in when a visitor picks them. */
const LISTED = 10;

function TheFinding({ models, comparisons, updated, usDate }: Market & { usDate: string }) {
  const t = useTranslations("Gap");
  const versus = useTranslations("Versus");
  const { number, dollars, day } = useFormats();
  const names = models.map(nameOf);
  const placeOf = (one: Comparison) => names.indexOf(nameOf(one));
  const mostListed = [...comparisons].sort((a, b) => placeOf(a) - placeOf(b)).slice(0, LISTED);
  const on = { here: day(updated.here, "medium"), us: day(usDate, "medium") };

  const write = (one: Comparison) => {
    const { make, model, body, gap, example, ads } = one;
    const name = nameOf(one);
    const direction = gap > 0 ? "more" : gap < 0 ? "less" : "same";
    const sign = { more: "+", less: "−", same: "" }[direction];
    const percent = Math.abs(gap);
    const values = { make, model, gender: genderOf(one), direction, percent };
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
    const gapShort = `${sign}${percent}%`;
    const gapLong = t("gap", { direction, percent });
    return {
      slug: slugOf(name),
      fullName: name,
      year: example?.year ?? mainYear(models[placeOf(one)].years),
      listed: mostListed.includes(one),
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
        light: (text) => <span className="font-normal">{text}</span>,
      }),
      gapShort,
      gapLong,
      ads: t("ads", { here: number(ads.here), us: number(ads.us) }),
      adsLong: t("adsLong", { here: number(ads.here), us: number(ads.us) }),
      ...(example
        ? {
            longer: (example.here / example.us - 1) * 100,
            example: t("example", {
              model: name,
              year: String(example.year),
              version: versionOf(example.version),
            }),
            hereWho: t("here", { miles: number(example.miles) }),
            here: dollars(example.here),
            hereFrom: t("fromHere", { ads: number(example.ads.here), date: on.here }),
            us: dollars(example.us),
            usWho: t("us"),
            usFrom: t("from", { ads: number(example.ads.us), date: on.us }),
            usPrice: dollars(example.us),
            apart: t("apart", { direction, amount: dollars(example.apart) }),
            apartShort: gap === 0 ? undefined : `${sign}${dollars(example.apart)}`,
          }
        : {
            longer: gap,
            example: t("noExample", { model: name }),
            hereWho: t("adsHere"),
            here: number(ads.here),
            hereFrom: t("on", { date: on.here }),
            us: number(ads.us),
            usWho: t("adsThere"),
            usFrom: t("on", { date: on.us }),
            apart: gapLong,
            apartShort: gap === 0 ? undefined : gapShort,
          }),
    };
  };

  return (
    <Finding
      cars={comparisons.map(write)}
      first={comparisons.indexOf(mostListed[0])}
      compared={`${t("compared")} ${t("wholeModel")}`}
      badge={<AutoDevBadge />}
      texts={{
        usShort: t("usShort"),
        length: t("length"),
        chart: t("chart"),
        chartHelp: t("chartHelp"),
        cheaper: t("cheaper"),
        pricier: t("pricier"),
        all: versus("all"),
        chartFrom: t("chartFrom", {
          here: day(updated.here, "long"),
          us: day(usDate, "long"),
        }),
      }}
    />
  );
}

/** The road under the search leads to every part of the page. */
function Road({ compared, regions }: { compared: boolean; regions: boolean }) {
  const t = useTranslations("Road");
  const locale = useLocale();
  return (
    <nav aria-label={t("label")} className="gutter road on-ink text-paper">
      <ul className="grid grid-cols-[auto_auto] gap-x-4 lg:flex">
        {(
          [
            ...(compared ? (["finding"] as const) : []),
            "top",
            "towns",
            ...(regions ? (["regions"] as const) : []),
            "next",
          ] as const
        ).map((part) => (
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

function TheMarket(market: Market) {
  const { models, comparisons, ads, updated } = market;
  const { Search: search, Gap, Next, Sample } = useMessages();
  const { number, day } = useFormats();
  const [most] = models;
  const date = { day: updated.here, text: day(updated.here, "medium") };
  const byName = [...models].sort((a, b) => nameOf(a).localeCompare(nameOf(b), "es"));
  return (
    // The browser gets every price, and writes only the texts of the car on the screen.
    <NextIntlClientProvider
      messages={{
        Search: search,
        Gap: { notYet: Gap.notYet },
        Next: { send: Next.send, sent: Next.sent, noPrice: Next.noPrice },
        Sample: { notice: Sample.notice },
      }}
    >
      <ShownCar models={byName}>
        <Search
          first={byName.indexOf(most)}
          compared={comparisons.map((one) => slugOf(nameOf(one)))}
          ads={number(ads)}
          date={date}
          isSample={isSample}
        />
        <Road
          compared={comparisons.length > 0}
          regions={findingOf(market.regions?.all ?? []) !== undefined}
        />
        {updated.us && comparisons.length > 0 && <TheFinding {...market} usDate={updated.us} />}
        <TopModels {...market} />
        <TownMap {...market} />
        <Regions {...market} />
        <Coming
          isSample={isSample}
          sending={
            <SendShown
              start={`${slugOf(nameOf(most))}-${mainYear(most.years)}`}
              date={date.text}
              isSample={isSample}
              className="text-xl font-bold font-stretch-[100%] tracking-normal"
            />
          }
        />
      </ShownCar>
    </NextIntlClientProvider>
  );
}

export default async function Home() {
  const market = await getMarket();
  if (!market) return <Down />;
  return (
    <>
      {isSample && <SampleNotice />}
      <TheMarket {...market} />
    </>
  );
}
