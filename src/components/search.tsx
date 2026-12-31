"use client";

import { useLocale } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { remembered } from "@/lib/address";
import { Field } from "./field";
import { MINI, MiniCar } from "./mini-car";
import { SendCar } from "./send-car";
import { useShownCar } from "./shown-car";
import type { Body } from "./stretch-car";

/** One model with every text already written, so the browser gets no translations. */
type Model = {
  make: string;
  model: string;
  /** Every used one, of any year. */
  ads: number;
  /** Its name in the address: "toyota-corolla" */
  slug: string;
  body: Body;
  /** "¿Cuánto vale un" */
  before: string;
  years: Year[];
};

type Year = {
  year: number;
  ads: number;
  /** "Precio usual", or "Sin precio usual" */
  title: string;
  /** "$19,000 a $22,800", or "Solo 5 anuncios" */
  answer: string;
  /** "64 anuncios, al 28 dic 2026" */
  from: string;
  /** The four prices under the picture, and the two sellers. */
  price?: { edges: string[]; dealers: Seller; owners: Seller };
  lot?: number[];
  /** "Compáralo con Estados Unidos" */
  next: string;
  /** With no price, the closest year that has one: "Ver 2022: 23 anuncios" */
  instead?: { year: number; text: string };
};

/** "$21,500" and "38 anuncios" */
type Seller = { price: string; ads: string };

type Texts = Record<
  | "after"
  | "make"
  | "model"
  | "year"
  | "below"
  | "usual"
  | "above"
  | "lot"
  | "dealers"
  | "owners"
  | "about"
  | "unknown"
  | "copy"
  | "byMiles"
  | "copied"
  | "copyHere",
  string
>;

/** The columns of a third: 4 under the usual price, 4 in it, and 4 over it. */
const THIRD = 4;
const COLORS = ["text-less", "", "text-more"];
/** The columns that have a price under their edge: the first, the usual ones, and the last. */
const EDGES = [1, THIRD, 2 * THIRD, 3 * THIRD - 1];

/** Every ad parked by its price: cheap at the left, expensive at the right. */
function Lot({
  body,
  year,
  tallest,
  texts,
}: {
  body: Body;
  year: Year;
  tallest: number;
  texts: Texts;
}) {
  // Too few ads to have a usual price: they park in one gray row, a bit bigger.
  const columns = year.lot ?? Array.from({ length: year.ads }, () => 1);
  const size = year.lot ? 1 : Math.min(2.4, (3 * THIRD) / year.ads);
  const third = THIRD * MINI.width;
  const height = tallest * MINI.height + 12;
  return (
    <div aria-hidden="true">
      <svg
        viewBox={`0 0 ${3 * third} ${height}`}
        className="block w-full"
        fill="currentColor"
        aria-hidden="true"
      >
        {year.lot && <rect x={third} width={third} height={height} className="fill-white" />}
        <g transform={`scale(${size})`}>
          {columns.map((count, column) => (
            <g
              // biome-ignore lint/suspicious/noArrayIndexKey: a column is its place
              key={column}
              className={`lot-column ${year.lot ? COLORS[Math.floor(column / THIRD)] : "text-[#8d99ae]"}`}
              style={
                {
                  "--column": column,
                  // From its nearest side, so no cheap car drives through the expensive ones.
                  "--side": column < columns.length / 2 ? "-110%" : "110%",
                } as CSSProperties
              }
            >
              {Array.from({ length: count }, (_, row) => (
                <MiniCar
                  // biome-ignore lint/suspicious/noArrayIndexKey: every car in a column is the same
                  key={row}
                  body={body}
                  x={column * MINI.width + 3}
                  y={height / size - (row + 1) * MINI.height}
                />
              ))}
            </g>
          ))}
        </g>
      </svg>
      <div className="relative border-ink border-t-4 pt-1.5 text-center leading-tight max-sm:text-sm">
        <div className={`grid grid-cols-3 ${year.price ? "" : "invisible"}`}>
          <span data-testid="edges" className="relative col-span-3 mb-1 h-[1lh] tabular-nums">
            {year.price?.edges.map((amount, edge) => (
              <span
                key={EDGES[edge]}
                className={`absolute -translate-x-1/2 before:-top-1.5 before:absolute before:left-1/2 before:h-1.5 before:border-ink before:border-l-2 ${edge === 1 || edge === 2 ? "font-bold" : ""}`}
                style={{ left: `${(EDGES[edge] / (3 * THIRD)) * 100}%` }}
              >
                {amount}
              </span>
            ))}
          </span>
          {/* The first and the last column also hold everything past them. */}
          <span className="relative col-span-3 h-[1lh]">
            {[texts.below, texts.usual, texts.above].map((text, place) => (
              <span
                key={text}
                className={`absolute -translate-x-1/2 whitespace-nowrap ${place === 1 ? "font-bold" : ""}`}
                style={{
                  left: `${([EDGES[0], 1.5 * THIRD, EDGES[3]][place] / (3 * THIRD)) * 100}%`,
                }}
              >
                {text}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Finds "reinita-2021" among the cars. */
function find(models: Model[], car: string | null | undefined) {
  for (const [model, { slug, years }] of models.entries()) {
    const year = years.findIndex((other) => `${slug}-${other.year}` === car);
    if (year >= 0) return { model, year };
  }
}

/** The headline is the search. Under it, or beside it on a computer, the price it finds. */
export function Search({
  models,
  start,
  yearFirst,
  texts,
}: {
  models: [Model, ...Model[]];
  start: { model: number; year: number };
  /** "2021 Coquí" in English, "Coquí 2021" in Spanish. */
  yearFirst: boolean;
  texts: Texts;
}) {
  const { car, from, show, clear, speak } = useShownCar();
  const picked = find(models, car) ?? start;
  const locale = useLocale();
  const model = models[picked.model];
  const year = model.years[picked.year];
  const tallest = Math.max(...models.flatMap(({ years }) => years.flatMap(({ lot }) => lot ?? [])));

  const pick = (next: { model: number; year: number }) => {
    const { slug, years } = models[next.model];
    show(`${slug}-${years[next.year].year}`, "search");
  };
  // The year someone chose, while the page shows another one because the model lacks it.
  const missed = useRef<{ showing: Year; wanted: number }>(undefined);
  /** Keeps the year someone chose, when the model has it. If not, the closest one with a price. */
  const pickModel = (index: number, asked?: number) => {
    const before = missed.current?.showing === year ? missed.current.wanted : year.year;
    const wanted = asked ?? before;
    const { years } = models[index];
    const farOf = (other: Year) => Math.abs(other.year - wanted);
    const [closest = years[0]] = years
      .filter((other) => other.year === wanted || other.price)
      .sort((a, b) => farOf(a) - farOf(b));
    missed.current = { showing: closest, wanted };
    pick({ model: index, year: years.indexOf(closest) });
  };

  const makes = [...new Set(models.map(({ make }) => make))];
  const sameMake = models.filter(({ make }) => make === model.make);
  const pickMake = (index: number, asked?: number) => {
    const [most] = models.filter(({ make }) => make === makes[index]).sort((a, b) => b.ads - a.ads);
    pickModel(models.indexOf(most), asked);
  };

  const makeList = useRef<HTMLSelectElement>(null);
  const modelList = useRef<HTMLSelectElement>(null);
  const yearList = useRef<HTMLSelectElement>(null);
  // The lists can be used before this code arrives. Then show the car that is already picked.
  // If nobody touched them, show the car in the address. The address also wins when a visitor comes
  // back to this page, even with nothing in it, because Next.js kept the page as it was.
  const arrived = useRef(false);
  // Someone can follow a link to a car that isn't here. Then the page says it shows another one.
  const [unknown, setUnknown] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page appears
  useEffect(() => {
    if (!makeList.current || !modelList.current || !yearList.current) return;
    const [makeNow, modelNow, yearNow] = [makeList, modelList, yearList].map(
      ({ current }) => current?.selectedIndex ?? 0,
    );
    const modelThen = models.indexOf(sameMake[modelNow]);
    const newMake = makes[makeNow] !== model.make;
    if (!arrived.current && (newMake || modelThen !== start.model || yearNow !== start.year)) {
      arrived.current = true;
      const asked = model.years[yearNow].year;
      if (newMake) pickMake(makeNow, asked);
      else pickModel(modelThen, asked);
      return;
    }
    arrived.current = true;
    const inAddress = remembered("carro");
    const asked = find(models, inAddress);
    if (asked) pick(asked);
    else {
      missed.current = undefined;
      clear();
      setUnknown(inAddress !== null);
    }
  }, []);

  const yearField = (
    <Field
      list={yearList}
      label={texts.year}
      shown={String(year.year)}
      options={model.years.map((other) => other.year)}
      value={picked.year}
      onPick={(index) => {
        missed.current = undefined;
        pick({ ...picked, year: index });
      }}
      className="w-[2.75em]"
    />
  );

  return (
    <section className="gutter grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-3 pt-1.5 pb-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pt-10 lg:pb-10">
      <div>
        <h1 className="headline search" onFocus={() => speak("search")}>
          <span className="block">{model.before}</span>{" "}
          <span className="mt-[0.14em] flex gap-[0.14em]">
            {yearFirst && yearField}
            <Field
              id={`search-${locale}`}
              list={makeList}
              label={texts.make}
              shown={model.make}
              options={makes}
              value={makes.indexOf(model.make)}
              onPick={pickMake}
              className="flex-1"
            />
          </span>{" "}
          <span className="my-[0.14em] flex gap-[0.14em]">
            <Field
              list={modelList}
              label={texts.model}
              shown={model.model}
              options={sameMake.map((other) => other.model)}
              value={sameMake.indexOf(model)}
              onPick={(index) => pickModel(models.indexOf(sameMake[index]))}
              className="flex-1"
            />
            {!yearFirst && yearField}
          </span>{" "}
          <span className="block">{texts.after}</span>
        </h1>
        <p className="mt-2 max-w-[30em] leading-snug text-pretty lg:mt-8 lg:text-lg">
          {texts.about}
        </p>
      </div>

      <div data-testid="answer" className="relative">
        {unknown && !car && (
          <p role="status" className="mb-3 leading-snug font-bold">
            {texts.unknown}
          </p>
        )}
        {/* With large letters, the link goes under the title. */}
        <div className="-my-2.5 flex flex-wrap items-center justify-between gap-x-4">
          <p className="font-bold">{year.title}</p>
          <SendCar
            side="right"
            pick={`carro=${model.slug}-${year.year}`}
            texts={texts}
            className=""
          >
            {texts.copy}
          </SendCar>
        </div>
        <div aria-live={from === "search" ? "polite" : "off"} aria-atomic="true">
          <p className="figure mt-1 text-[min(2.75rem,11.4vw)] whitespace-nowrap sm:text-6xl lg:text-[min(3.75rem,4.6vw)]">
            {year.answer}
          </p>
          <p className="mt-2 leading-snug text-pretty max-[25.7rem]:min-h-[2lh] lg:max-xl:min-h-[2lh]">
            {year.from}
          </p>
        </div>
        <div className="mt-3 lg:mt-4">
          <Lot
            key={`${model.slug} ${year.year}`}
            body={model.body}
            year={year}
            tallest={tallest}
            texts={texts}
          />
        </div>
        <p className="mt-1 text-center text-muted text-sm">{texts.lot}</p>
        <div className="mt-2 flex min-h-[4.5rem] flex-wrap items-center gap-x-10 max-sm:gap-x-7 max-[25.7rem]:min-h-32 max-[25.7rem]:flex-col max-[25.7rem]:items-start max-[25.7rem]:justify-between lg:mt-3">
          {year.instead && (
            <button
              type="button"
              className="min-h-12 cursor-pointer bg-ink px-5 py-3 font-bold text-paper hover:bg-muted"
              onClick={() => {
                pickModel(picked.model, year.instead?.year);
                yearList.current?.focus();
              }}
            >
              {year.instead.text}
            </button>
          )}
          {year.price && (
            <dl className="flex flex-wrap gap-x-10 gap-y-3 max-sm:gap-x-7">
              {(["dealers", "owners"] as const).map((seller) => (
                <div key={seller}>
                  <dt className="text-sm">{texts[seller]}</dt>
                  <dd className="figure text-3xl">{year.price?.[seller].price}</dd>
                  <dd className="text-sm">{year.price?.[seller].ads}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link
            href={{
              pathname: "/carro/[car]",
              params: { car: model.slug },
              query: { anio: year.year },
            }}
            className="inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4"
          >
            {texts.byMiles}
            <svg viewBox="0 0 24 20" aria-hidden="true" className="h-4">
              <path d="M2 10h18M13 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="4" />
            </svg>
          </Link>
        </div>
        <a
          href={`#finding-${locale}`}
          className="mt-1 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4"
        >
          {year.next}
          <svg viewBox="0 0 20 24" aria-hidden="true" className="h-4">
            <path d="M10 2v18M2 13l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
        </a>
      </div>
    </section>
  );
}
