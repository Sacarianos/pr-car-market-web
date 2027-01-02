"use client";

import { useLocale, useTranslations } from "next-intl";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { Model } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { findCar } from "@/lib/find-car";
import { genderOf } from "@/lib/gender";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { Price } from "./price";
import { useShownCar } from "./shown-car";
import { type Body, StretchCar } from "./stretch-car";

/** One compared model with every text already written. */
type Car = {
  /** "Toyota Corolla", with only the model in bold letters. */
  name: ReactNode;
  /** The same, without the bold letters. */
  fullName: string;
  /** Its name in the address: "toyota-corolla" */
  slug: string;
  /** The year of its example, or the one with the most ads. */
  year: number;
  /** One of the most listed: they are always in the chart. The others only when they are picked. */
  listed: boolean;
  body: Body;
  gap: number;
  /** How much longer than the US car it's drawn, in percent: by the two prices of the example. */
  longer: number;
  headline: ReactNode;
  headlineSize: CSSProperties;
  /** "Un ejemplo: Toyota Corolla 2021, versión SE", or that there is none. */
  example: string;
  /** "$21,500", or "20" ads without an example */
  here: string;
  /** "Dealers de aquí, a 45,000 millas" */
  hereWho: string;
  hereFrom: string;
  us: string;
  usWho: string;
  usFrom: string;
  /** "$16,800", beside the line. Missing without an example. */
  usPrice?: string;
  /** "$4,700 más que allá" */
  apart: string;
  /** "+$4,700", or "+22%" without an example. Nothing when both prices are the same. */
  apartShort?: string;
  /** "+28%" */
  gapShort: string;
  /** "28% más caro aquí" */
  gapLong: string;
  ads: string;
  adsLong: string;
};

type Texts = Record<
  "usShort" | "length" | "chart" | "chartHelp" | "cheaper" | "pricier" | "chartFrom" | "all",
  string
>;

const colorOf = (gap: number) => (gap > 0 ? "bg-more" : gap < 0 ? "bg-less" : "bg-ink");

/** The headline, the two cars, and the chart. Picking a car in the chart changes the other two. */
export function Finding({
  cars: all,
  first,
  texts,
  compared,
  badge,
}: {
  /** From the most expensive here to the cheapest. */
  cars: Car[];
  /** The one it starts with, by its place in the list. */
  first: number;
  texts: Texts;
  compared: string;
  badge: ReactNode;
}) {
  const t = useTranslations("Gap");
  const { models, car: shown, from, show, speak } = useShownCar();
  const found = findCar(models, shown);
  const searched = found && models[found.model];
  const match = all.find(({ slug }) => searched && slugOf(nameOf(searched)) === slug);
  // A searched car without a comparison leaves the first one.
  const car = match ?? all[first];
  // The last searched car that isn't in the chart, and the last one without a comparison. Both keep
  // their place after a visitor picks another car, so the chart doesn't move under their finger.
  const [extra, setExtra] = useState<Car>();
  if (!car.listed && car !== extra) setExtra(car);
  const [missing, setMissing] = useState<Model>();
  if (searched && !match && searched !== missing) setMissing(searched);
  const cars = all.filter((one) => one.listed || one.slug === extra?.slug || one === car);
  const picked = cars.indexOf(car);
  // Without an example the texts are shorter, and nothing may move when a visitor picks that car.
  const other = car.usPrice ? undefined : all.find(({ usPrice }) => usPrice);
  const room = other && {
    here: { amount: other.here, who: other.hereWho, from: other.hereFrom },
    us: { amount: other.us, who: other.usWho, from: other.usFrom },
  };
  const pick = ({ slug, year }: Car) => show(`${slug}-${year}`, "chart");
  // Next.js keeps the page in the other language alive, so each one needs its own group of buttons.
  const group = useId();
  const title = `finding-${useLocale()}`;
  const live = from === "chart" ? "polite" : "off";
  const chart = useRef<HTMLFieldSetElement>(null);
  // The chart can be tapped before this code arrives. Then show the car that is already picked.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only once, right after it arrives
  useEffect(() => {
    if (shown) return;
    const radios = chart.current?.querySelectorAll<HTMLInputElement>("input[type=radio]");
    const already = [...(radios ?? [])].findIndex(({ checked }) => checked);
    if (already >= 0 && already !== picked) pick(cars[already]);
  }, []);
  const gaps = cars.map(({ gap }) => gap);
  const longest = Math.max(0, ...all.map(({ longer }) => longer));
  const [lowest, highest] = [Math.min(0, ...gaps), Math.max(0, ...gaps)];
  const span = highest - lowest || 1;
  const place = (gap: number) => ((gap - lowest) / span) * 100;

  return (
    <section aria-labelledby={title} className="gutter here-or-there py-16 lg:py-24">
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-16">
        <div>
          {/* The link leads here, not to the letters: a long headline starts a bit lower. */}
          <div id={title} className="finding">
            <h2 data-testid="finding" className="headline" style={car.headlineSize}>
              {car.headline}
            </h2>
          </div>
          <p className="mt-5 leading-snug text-pretty sm:max-lg:text-lg lg:mt-4">{compared}</p>
          {missing && (
            <p
              className={`mt-3 font-semibold text-pretty ${match || !searched ? "invisible" : ""}`}
            >
              {t("notYet", { gender: genderOf(missing), model: nameOf(missing) })}
            </p>
          )}
        </div>

        {/* On a phone this car stays in sight while you go down the chart. */}
        <div className="full-bleed stays top-10 z-10 border-ink border-b-4 bg-paper pt-3 max-lg:tall:sticky">
          {/* Room for the longest one, so nothing moves with another car. */}
          <p className="mb-2 font-semibold max-sm:min-h-[2lh] lg:max-xl:min-h-[2lh]">
            {car.example}
          </p>
          <div data-testid="here-price" aria-live={live} aria-atomic="true">
            <Price amount={car.here} who={car.hereWho} from={car.hereFrom} roomFor={room?.here} />
            <span className="sr-only">{car.apart}</span>
          </div>
          <StretchCar
            body={car.body}
            gap={car.longer}
            longest={longest}
            apart={car.apartShort ?? ""}
            us={{ name: texts.usShort, price: car.usPrice }}
          />
        </div>

        <div className="pt-5 lg:pt-3">
          <div className="flex flex-wrap items-center gap-x-4">
            <div data-testid="us-price" aria-live={live} aria-atomic="true">
              <Price amount={car.us} who={car.usWho} from={car.usFrom} roomFor={room?.us} />
            </div>
            <div className="-ml-[10px]">{badge}</div>
          </div>
          <div className="us-car">
            <div className="border-current border-b-4 text-[#7f8ca3]">
              <StretchCar body={car.body} gap={0} longest={longest} />
            </div>
            <p className="mt-3 text-sm text-muted">{texts.length}</p>
          </div>
        </div>

        <fieldset
          ref={chart}
          aria-describedby={`${group}help`}
          // From here on, the comparison is the one that says the new prices out loud.
          onFocus={() => speak("chart")}
          className="min-w-0 max-lg:mt-14 lg:col-start-2 lg:row-span-3 lg:row-start-1"
          style={{ "--us": `${place(0)}%` } as CSSProperties}
        >
          <legend className="text-3xl font-extrabold font-stretch-[78%]">{texts.chart}</legend>
          <p id={`${group}help`} className="mt-1 leading-snug">
            {texts.chartHelp}
          </p>
          <div className="chart-row mt-5 text-sm font-bold" aria-hidden="true">
            <div className="chart-plot col-start-2 h-6">
              <span className="chart-cheaper">{texts.cheaper}</span>
              <span className="chart-pricier">{texts.pricier}</span>
            </div>
          </div>
          {cars.map(({ slug, fullName, name, gap, gapShort, gapLong, ads, adsLong }, index) => (
            <label key={slug} className="chart-row chart-car">
              <input
                type="radio"
                autoComplete="off"
                name={group}
                checked={index === picked}
                onChange={() => pick(cars[index])}
                aria-label={`${fullName}: ${gapLong}, ${adsLong}`}
              />
              <span className="self-center py-1.5 leading-tight">
                <b className="block font-bold">{name}</b>
                <span className="block text-[0.8125rem] text-muted max-[24rem]:w-min">{ads}</span>
              </span>
              <span className="chart-plot">
                <span className="chart-us" />
                <span
                  className={`chart-stem ${colorOf(gap)}`}
                  style={{
                    left: `${place(Math.min(gap, 0))}%`,
                    width: `${(Math.abs(gap) / span) * 100}%`,
                  }}
                />
                <span className={`chart-dot ${colorOf(gap)}`} style={{ left: `${place(gap)}%` }} />
                <span
                  className={`chart-value ${gap < 0 ? "chart-value-left" : ""}`}
                  style={{ left: `${place(gap)}%` }}
                >
                  {gapShort}
                </span>
              </span>
            </label>
          ))}
          <p className="mt-4 text-sm leading-snug text-muted">{texts.chartFrom}</p>
          <Link
            href="/aqui-vs-eeuu"
            className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            {texts.all}
          </Link>
        </fieldset>
      </div>
    </section>
  );
}
