"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { remember, remembered, useInAddress } from "@/lib/address";
import { Field } from "./field";
import { MINI, MiniCar } from "./mini-car";
import { OtherCars, type Others } from "./other-cars";
import { PriceByYear } from "./price-by-year";
import { RoadOfPrices } from "./road-of-prices";
import { Steady } from "./steady";
import type { Body } from "./stretch-car";
import { Unbroken } from "./unbroken";
import { Windshield } from "./windshield";

/** One year with every text already written, so the browser gets no translations. */
type Year = {
  year: number;
  /** "Coquí 2021" */
  name: string;
  /** "La mitad de los 138 anuncios parecidos pide eso. Al 28 dic 2026." */
  from: string;
  /** "138 anuncios" */
  ads: string;
  /** One for each number of miles a visitor can pick, from the fewest to the most. */
  found: (Price | Nothing)[];
  /** The place on the slider of the miles it usually has. */
  usual: number;
  /** "De 10,000 a 140,000 millas, baja $8,800." */
  worth: string;
  /** "La mitad de los 138 anuncios parecidos" */
  band: string;
};

export type Price = {
  middle: number;
  low: number;
  high: number;
  /** "$20,900" */
  price: string;
  /** "Precio justo: $19,500 a $22,600" */
  fair: string;
  /** "$19,500 a $22,600" */
  range: string;
};

/** No price: why, and the closest pick that has one. */
type Nothing = {
  why: string;
  /** Under a year in the picture: "solo 4 anuncios", or "hasta 88,000 millas" */
  short: string;
  instead: Pick & { text: string };
};

/** A year by its place in the list, and miles by their place on the slider. */
export type Pick = { year: number; at: number };

/** The miles follow the year until the visitor chooses them: then they are "own". */
type Picked = Pick & { own: boolean };

const isPrice = (found: Price | Nothing): found is Price => "price" in found;

/** The headline of the picture by year, and the number of ads of its two prices. */
type Ends = { text: string; ads: string };

type Miles = {
  amount: number;
  /** "50,000" */
  short: string;
  /** "50,000 millas" */
  text: string;
  /** "Con 50,000 millas, el del 2016 pide $8,900 y el del 2025, $27,000." */
  byYear: Ends;
  /** "Con 50,000 millas. Al 28 dic 2026." */
  others: string;
};

type Texts = Record<
  "year" | "miles" | "drag" | "noPrice" | "compared" | "tap" | "similar" | "otherYear",
  string
>;

/** How many years fit side by side, each with its price. With more, they are a road. */
const SIDE_BY_SIDE = 6;

/** The price of one model on a windshield, and how the year and the miles change it. */
export function CarValue({
  body,
  title,
  miles,
  years,
  usualByYear,
  start,
  texts,
  others,
  find,
  children,
}: {
  body: Body;
  title: string;
  miles: [Miles, ...Miles[]];
  years: [Year, ...Year[]];
  /** Before the visitor chooses the miles, when each year has its usual ones. */
  usualByYear: Ends;
  /** The year is the one that is compared with the US. */
  start: Pick;
  texts: Texts;
  others: Others;
  /** The way to any other model. */
  find: ReactNode;
  /** The comparison with the US, when there is one. */
  children?: ReactNode;
}) {
  const [picked, setPicked] = useState<Picked>();
  const { year: yearAt, at, own } = picked ?? { ...start, own: false };
  const year = years[yearAt];
  const found = year.found[at];
  const [fewest] = miles;
  const step = miles[1].amount - fewest.amount;
  const last = miles.length - 1;

  const [inYear, inMiles] = [String(year.year), String(miles[at].amount)];
  useInAddress("anio", picked && inYear);
  useInAddress("millas", own ? inMiles : undefined);
  const yearList = useRef<HTMLSelectElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const save = (next: Picked) => {
    remember("anio", String(years[next.year].year));
    if (next.own) remember("millas", String(miles[next.at].amount));
  };
  // While someone slides, the address waits until they let go: Safari stops a page that changes it
  // too often. "change" is that moment, and React has no name for it. Never wait with a timer: an
  // address that changes while another page loads makes Next.js forget that page.
  useEffect(() => {
    const letGo = () => {
      setUnknown(false);
      remember("anio", inYear);
      remember("millas", slider.current?.value ?? inMiles);
    };
    const input = slider.current;
    input?.addEventListener("change", letGo);
    return () => input?.removeEventListener("change", letGo);
  }, [inYear, inMiles]);
  // What was picked when a finger landed on the slider.
  const landed = useRef(picked);
  // Both can be used before this code arrives. Then show what is already picked. If nobody touched
  // them, show the car in the address. It also wins when a visitor comes back to this page, even
  // with nothing in it, because Next.js kept the page as it was.
  const arrived = useRef(false);
  const [unknown, setUnknown] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page appears
  useEffect(() => {
    if (!yearList.current || !slider.current) return;
    const now = {
      year: yearList.current.selectedIndex,
      at: (Number(slider.current.value) - fewest.amount) / step,
    };
    const moved = now.at !== start.at;
    const touched = now.year !== start.year || moved;
    const show = (next: Picked) => {
      setPicked(next);
      save(next);
    };
    const [asked, askedMiles] = [remembered("anio"), Number(remembered("millas") ?? Number.NaN)];
    const own = !Number.isNaN(askedMiles);
    const closest = Math.min(Math.max(Math.round((askedMiles - fewest.amount) / step), 0), last);
    // The miles in the address are somebody's choice too, so a year picked since then keeps them.
    const withMiles = (year: number): Picked => ({
      year,
      at: own ? closest : years[year].usual,
      own,
    });
    if (!arrived.current && touched) show(moved ? { ...now, own: true } : withMiles(now.year));
    else {
      const place = years.findIndex((other) => String(other.year) === asked);
      setUnknown(asked !== null && place < 0);
      if (place >= 0 || own) show(withMiles(place < 0 ? start.year : place));
      else setPicked(undefined);
    }
    arrived.current = true;
  }, []);

  const after = (next: Partial<Pick>): Picked => {
    const year = next.year ?? yearAt;
    const chosen = own || next.at !== undefined;
    return { year, at: next.at ?? (own ? at : years[year].usual), own: chosen };
  };
  const slide = (next: Partial<Pick>) => setPicked(after(next));
  const pick = (next: Partial<Pick>) => {
    setUnknown(false);
    slide(next);
    save(after(next));
  };

  const road = year.found.map((one) => (isPrice(one) ? one : undefined));
  const { range } = isPrice(found) ? found : {};
  const highest = Math.max(
    ...years.flatMap(({ found: all }) => all.filter(isPrice).map(({ high }) => high)),
  );
  const oldestFirst = years.map((other, index) => ({ ...other, index })).reverse();
  const withPrice = oldestFirst.filter((other) => other.found.some(isPrice));
  // From the oldest one with a price to the newest. With few years, also the ones right beside them.
  const [oldest, newest] = [withPrice[0].year, withPrice[withPrice.length - 1].year];
  const from = (more: number) =>
    oldestFirst.filter(({ year }) => year >= oldest - more && year <= newest + more);
  const drawn = from(1).length <= SIDE_BY_SIDE ? from(1) : from(0);
  // Until the visitor chooses the miles, each year has its usual ones: an old car with few miles
  // almost never has a price.
  const inYears = (one: Year) => one.found[own ? at : one.usual];
  const ends = own ? miles[at].byYear : usualByYear;
  // The price that was tapped is the one on the glass.
  const pickYear = (index: number) => pick(own ? { year: index, at } : { year: index });
  // On the road, a year without ads is a gap.
  const everyYear = Array.from({ length: newest - oldest + 1 }, (_, past) => {
    const one = drawn.find((other) => other.year === oldest + past);
    return { year: oldest + past, index: one?.index, ads: one?.ads, found: one && inYears(one) };
  });

  return (
    <>
      <section className="overflow-hidden pt-1 lg:pt-3">
        <div className="gutter">
          <h1 className="title car-title">
            <Unbroken>{title}</Unbroken>
          </h1>
          {unknown && (
            <p role="status" className="mt-2 leading-snug font-bold">
              {texts.otherYear}
            </p>
          )}
        </div>
        <Windshield body={body}>
          <div aria-live="polite" aria-atomic="true" className="contents">
            <p className="glass-car">
              <b className="font-bold">
                <Unbroken>{year.name}</Unbroken>
              </b>
              , <span className="inline-block">{miles[at].text}</span>
            </p>
            {isPrice(found) ? (
              <>
                <p
                  className="figure paint"
                  style={{ "--letters": found.price.length } as CSSProperties}
                >
                  <span key={year.year} data-testid="painted" className="paint-stroke">
                    {found.price}
                  </span>
                </p>
                <p className="glass-fair">{found.fair}</p>
                <p className="glass-from mt-1.5 max-w-[34em] text-balance">{year.from}</p>
              </>
            ) : (
              <>
                <p className="figure paint paint-words">
                  <span data-testid="painted" className="paint-stroke">
                    {texts.noPrice}
                  </span>
                </p>
                <p className="glass-from max-w-[34em] text-balance">{found.why}</p>
              </>
            )}
          </div>
          {!isPrice(found) && (
            <button
              type="button"
              className="mt-3 min-h-11 cursor-pointer bg-paper px-4 py-2 leading-tight font-bold text-ink hover:bg-white"
              onClick={() => {
                const { year: other, at: otherMiles } = found.instead;
                (other === yearAt ? slider : yearList).current?.focus();
                // Another year brings its own miles, unless the visitor chose some.
                pick(own || other === yearAt ? { year: other, at: otherMiles } : { year: other });
              }}
            >
              {found.instead.text}
            </button>
          )}
        </Windshield>

        <div className="hood gutter on-ink bg-ink text-paper" data-testid="controls">
          <div className="mx-auto flex max-w-[52rem] flex-wrap items-start gap-x-6 gap-y-3 sm:gap-x-10">
            <div>
              <p aria-hidden="true" className="mb-1.5 text-sm font-bold">
                {texts.year}
              </p>
              <Field
                list={yearList}
                label={texts.year}
                shown={String(year.year)}
                options={years.map((other) => other.year)}
                value={yearAt}
                onPick={(index) => pick({ year: index })}
                className="year-field figure w-[3.1em] text-[min(2rem,10vw)] text-ink"
              />
            </div>
            <div className="min-w-0 flex-[1_1_9.5rem]">
              <p aria-hidden="true" className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <b className="font-bold">{texts.miles}</b>
                <span className="figure text-2xl">{miles[at].short}</span>
              </p>
              <span className="slider" style={{ "--at": at / last } as CSSProperties}>
                <svg
                  viewBox={`0 0 ${MINI.car} ${MINI.height - 1}`}
                  className="slider-car mini-on-ink"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <MiniCar body={body} x={0} y={0} />
                </svg>
                <input
                  ref={slider}
                  type="range"
                  autoComplete="off"
                  aria-label={texts.miles}
                  aria-valuetext={miles[at].text}
                  min={fewest.amount}
                  max={miles[last].amount}
                  step={step}
                  value={miles[at].amount}
                  onPointerDown={() => {
                    landed.current = picked;
                  }}
                  // The finger was only scrolling the page.
                  onPointerCancel={() => setPicked(landed.current)}
                  onChange={({ target }) =>
                    slide({ at: (Number(target.value) - fewest.amount) / step })
                  }
                />
              </span>
              <p
                aria-hidden="true"
                className="mt-1.5 flex items-baseline justify-between gap-2 text-xs"
              >
                <span>{fewest.short}</span>
                <b className="slider-label text-center font-bold">{texts.drag}</b>
                <span>{miles[last].short}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="gutter py-14 lg:py-24">
        <p className="leading-snug lg:text-lg">{texts.tap}</p>
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-14 lg:mt-10 lg:grid-cols-2">
          <div className="flex h-full flex-col">
            <Steady shown={year.worth} all={years.map(({ worth }) => worth)} />
            {/* Its space is always there, so nothing moves when the range comes and goes. */}
            <div className="mt-3 mb-auto box-content min-h-[3lh] pb-3 text-sm sm:min-h-[2lh]">
              {road.some(Boolean) && (
                <p className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-5 shrink-0 bg-[#93a5be]" />
                  {year.band}
                </p>
              )}
              <p className="font-bold">{range}</p>
            </div>
            <RoadOfPrices
              name="by-miles"
              body={body}
              road={road}
              highest={highest}
              ticks={miles.map(({ short }) => short)}
              spoken={road.map((one, place) => `${miles[place].text}: ${one?.price}`)}
              at={at}
              onPick={(next) => pick({ at: next })}
              noPrice={texts.noPrice}
            />
          </div>
          <div className="flex h-full flex-col gap-3">
            <div className="mb-auto">
              <Steady
                shown={ends.text}
                all={[usualByYear, ...miles.map(({ byYear }) => byYear)].map(({ text }) => text)}
              />
              {/* Side by side, each year has its own. */}
              {drawn.length > SIDE_BY_SIDE && (
                <p className="mt-3 min-h-[2lh] text-sm">{ends.ads}</p>
              )}
            </div>
            {drawn.length <= SIDE_BY_SIDE ? (
              <PriceByYear
                body={body}
                picked={year.year}
                highest={highest}
                onPick={(index) => pickYear(drawn[index].index)}
                years={drawn.map((other) => {
                  const one = inYears(other);
                  return {
                    year: other.year,
                    ...(isPrice(one)
                      ? { amount: one.middle, price: one.price, ads: other.ads }
                      : { price: texts.noPrice, ads: one.short }),
                  };
                })}
              />
            ) : (
              <RoadOfPrices
                name="by-year"
                body={body}
                // Without the band of the other picture: it would need the ads of every year.
                road={everyYear.map(({ found: one }) =>
                  one && isPrice(one) ? { middle: one.middle, price: one.price } : undefined,
                )}
                highest={highest}
                ticks={everyYear.map((one) => String(one.year))}
                spoken={everyYear.map(({ year, found: one, ads }) =>
                  one && isPrice(one) ? `${year}: ${one.price}, ${ads}` : "",
                )}
                at={everyYear.findIndex((one) => one.index === yearAt)}
                onPick={(place) => {
                  const closest = drawn.reduce((a, b) =>
                    Math.abs(b.year - oldest - place) < Math.abs(a.year - oldest - place) ? b : a,
                  );
                  pickYear(closest.index);
                }}
                noPrice={texts.noPrice}
              />
            )}
          </div>
        </div>
        <p className="mt-10 max-w-[60em] text-sm leading-snug text-muted">{texts.similar}</p>
      </section>

      {children && (
        <section className="gutter here-or-there py-14 lg:py-24">
          {texts.compared && (yearAt !== start.year || at !== start.at) && (
            <p className="yours mb-5 w-fit leading-snug font-bold lg:text-lg">{texts.compared}</p>
          )}
          {children}
        </section>
      )}

      <OtherCars {...others} at={at} moved={own} miles={miles[at]}>
        {find}
      </OtherCars>
    </>
  );
}
