"use client";

import { useLocale } from "next-intl";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef } from "react";
import { useShownCar } from "./shown-car";
import { type Body, StretchCar } from "./stretch-car";

/** One car with every text already written, so the browser gets no translations. */
type Car = {
  /** "Toyota Corolla 2021", with only the model in bold letters. */
  name: ReactNode;
  /** Its name in the address: "toyota-corolla" */
  slug: string;
  /** The year it's compared in. */
  year: number;
  /** For each other year: "Todavía no comparamos el del 2020." */
  notYet: Record<string, string>;
  body: Body;
  gap: number;
  headline: ReactNode;
  headlineSize: CSSProperties;
  example: string;
  here: string;
  /** "Dealers de aquí, a 45,000 millas" */
  hereWho: string;
  hereFrom: string;
  us: string;
  usFrom: string;
  /** "$4,700 más que allá" */
  apart: string;
  /** "+$4,700", or nothing when both prices are the same */
  apartShort?: string;
  /** "+28%" */
  gapShort: string;
  /** "28% más caro aquí" */
  gapLong: string;
  ads: string;
  adsLong: string;
};

type Texts = Record<
  | "us"
  | "usShort"
  | "length"
  | "chart"
  | "chartHelp"
  | "cheaper"
  | "pricier"
  | "chartFrom"
  | "more",
  string
>;

const colorOf = (gap: number) => (gap > 0 ? "bg-more" : gap < 0 ? "bg-less" : "bg-ink");

function Price({ amount, who, from }: { amount: string; who: string; from: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <p className="figure text-[2.5rem] sm:text-5xl">{amount}</p>
      <p className="grow basis-32 text-sm leading-tight">
        <b className="block font-bold">{who}</b>
        {from}
      </p>
    </div>
  );
}

/** The headline, the two cars, and the chart. Picking a car in the chart changes the other two. */
export function Finding({
  cars,
  texts,
  compared,
  badge,
}: {
  cars: [Car, ...Car[]];
  texts: Texts;
  compared: string;
  badge: ReactNode;
}) {
  const { car: shown, from, show, speak } = useShownCar();
  // A searched car without a comparison leaves the first one.
  const picked = Math.max(
    cars.findIndex(({ slug }) => shown?.replace(/-\d+$/, "") === slug),
    0,
  );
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
    if (already > 0) pick(cars[already]);
  }, []);
  const car = cars[picked];
  const searched = shown?.match(/\d+$/)?.[0];
  const gaps = cars.map(({ gap }) => gap);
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
        </div>

        {/* On a phone this car stays in sight while you go down the chart. */}
        <div className="full-bleed stays top-10 z-10 border-ink border-b-4 bg-paper pt-3 max-lg:tall:sticky">
          {/* Its space is always there, so nothing moves when the second text comes and goes. */}
          <p className="mb-2 flex flex-wrap gap-x-4 font-semibold max-sm:min-h-[2lh] lg:max-xl:min-h-[2lh]">
            {car.example}
            <span className="text-muted">{searched && car.notYet[searched]}</span>
          </p>
          <div data-testid="here-price" aria-live={live} aria-atomic="true">
            <Price amount={car.here} who={car.hereWho} from={car.hereFrom} />
            <span className="sr-only">{car.apart}</span>
          </div>
          <StretchCar
            body={car.body}
            gap={car.gap}
            longest={highest}
            apart={car.apartShort ?? ""}
            us={{ name: texts.usShort, price: car.us }}
          />
        </div>

        <div className="pt-5 lg:pt-3">
          <div className="flex flex-wrap items-center gap-x-4">
            <div data-testid="us-price" aria-live={live} aria-atomic="true">
              <Price amount={car.us} who={texts.us} from={car.usFrom} />
            </div>
            <div className="-ml-[10px]">{badge}</div>
          </div>
          <div className="us-car">
            <div className="border-current border-b-4 text-[#7f8ca3]">
              <StretchCar body={car.body} gap={0} longest={highest} />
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
          {cars.map(({ slug, example, name, gap, gapShort, gapLong, ads, adsLong }, index) => (
            <label key={slug} className="chart-row chart-car">
              <input
                type="radio"
                autoComplete="off"
                name={group}
                checked={index === picked}
                onChange={() => pick(cars[index])}
                aria-label={`${example}: ${gapLong}, ${adsLong}`}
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
          <p className="mt-2 text-sm leading-snug text-muted">{texts.more}</p>
        </fieldset>
      </div>
    </section>
  );
}
