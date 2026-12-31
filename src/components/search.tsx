"use client";

import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

/** One model with every text already written, so the browser gets no translations. */
type Model = {
  model: string;
  body: Body;
  /** "¿Cuánto vale un" */
  before: string;
  years: Year[];
};

type Year = {
  year: number;
  /** "$19,000 a $22,800", or "Solo 5 anuncios" */
  answer: string;
  /** "64 anuncios, al 28 dic 2026", or why there is no price */
  from: string;
  price?: { low: number; high: number; dealers: Seller; owners: Seller };
  lot?: { from: number; step: number; cars: number[]; prices: string[] };
};

/** "$21,500" and "38 anuncios" */
type Seller = { price: string; ads: string };

type Texts = Record<
  "after" | "model" | "year" | "usual" | "lot" | "dealers" | "owners" | "about",
  string
>;

/** A list the size of a headline. The real list is on top, invisible, and does all the work. */
function Field({
  list,
  label,
  shown,
  options,
  value,
  onPick,
  className,
}: {
  list: RefObject<HTMLSelectElement | null>;
  label: string;
  shown: string;
  options: (string | number)[];
  value: number;
  onPick: (index: number) => void;
  className: string;
}) {
  return (
    <span className={`field ${className}`}>
      <span
        aria-hidden="true"
        className="field-text"
        style={{ "--letters": shown.length } as CSSProperties}
      >
        {shown}
      </span>
      <svg viewBox="0 0 20 12" aria-hidden="true" className="field-arrow">
        <path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
      <select
        ref={list}
        aria-label={label}
        value={value}
        onChange={(event) => onPick(event.target.selectedIndex)}
      >
        {options.map((option, index) => (
          <option key={option} value={index}>
            {option}
          </option>
        ))}
      </select>
    </span>
  );
}

/** Every ad parked by its price: cheap at the left, expensive at the right. */
function Lot({ body, year, tallest }: { body: Body; year: Year; tallest: number }) {
  const { lot, price } = year;
  const width = 12 * MINI.width;
  const height = tallest * MINI.height + 6;
  const place = (amount: number) => (lot ? ((amount - lot.from) / lot.step) * MINI.width : 0);
  return (
    <div aria-hidden="true">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full"
        fill="currentColor"
        aria-hidden="true"
      >
        {price && (
          <rect
            x={place(price.low)}
            width={place(price.high) - place(price.low)}
            height={height}
            className="fill-white"
          />
        )}
        {lot?.cars.map((count, column) => {
          const middle = lot.from + (column + 0.5) * lot.step;
          const color =
            price && middle > price.high
              ? "text-more"
              : price && middle < price.low
                ? "text-less"
                : "";
          return (
            <g
              // biome-ignore lint/suspicious/noArrayIndexKey: a column is its place
              key={column}
              className={`lot-column ${color}`}
              style={{ "--column": column } as CSSProperties}
            >
              {Array.from({ length: count }, (_, row) => (
                <MiniCar
                  // biome-ignore lint/suspicious/noArrayIndexKey: every car in a column is the same
                  key={row}
                  body={body}
                  x={column * MINI.width + 3}
                  y={height - (row + 1) * MINI.height}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="flex min-h-[calc(1lh+10px)] justify-between border-ink border-t-4 pt-1.5 text-sm tabular-nums">
        {lot?.prices.map((amount) => (
          <span key={amount}>{amount}</span>
        ))}
      </div>
    </div>
  );
}

/** The headline is the search. Under it, or beside it on a computer, the price it finds. */
export function Search({
  models,
  start,
  yearFirst,
  texts,
}: {
  models: [Model, ...Model[]];
  start: number;
  /** "2021 Coquí" in English, "Coquí 2021" in Spanish. */
  yearFirst: boolean;
  texts: Texts;
}) {
  const [picked, pick] = useState({ model: 0, year: start });
  const model = models[picked.model];
  const year = model.years[picked.year];
  const tallest = Math.max(
    ...models.flatMap(({ years }) => years.flatMap(({ lot }) => lot?.cars ?? [])),
  );

  /** Keeps the year when the model has it. */
  const pickModel = (index: number, wanted = year.year) => {
    const same = models[index].years.findIndex((other) => other.year === wanted);
    pick({ model: index, year: Math.max(same, 0) });
  };

  // The lists can be used before this code arrives. Then show the car that is already picked.
  const modelList = useRef<HTMLSelectElement>(null);
  const yearList = useRef<HTMLSelectElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only once, right after it arrives
  useEffect(() => {
    if (!modelList.current || !yearList.current) return;
    pickModel(modelList.current.selectedIndex, model.years[yearList.current.selectedIndex].year);
  }, []);

  const yearField = (
    <Field
      // Each model has its own years, so it gets its own list.
      key={model.model}
      list={yearList}
      label={texts.year}
      shown={String(year.year)}
      options={model.years.map((other) => other.year)}
      value={picked.year}
      onPick={(index) => pick({ ...picked, year: index })}
      className="w-[2.75em]"
    />
  );

  return (
    <section className="gutter grid items-center gap-x-16 gap-y-10 pt-8 pb-14 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:pt-14 lg:pb-20">
      <div>
        <h1 className="headline search">
          <span className="block">{model.before}</span>{" "}
          <span className="my-[0.14em] flex gap-[0.14em]">
            {yearFirst && yearField}
            <Field
              list={modelList}
              label={texts.model}
              shown={model.model}
              options={models.map((other) => other.model)}
              value={picked.model}
              onPick={pickModel}
              className="flex-1"
            />
            {!yearFirst && yearField}
          </span>{" "}
          <span className="block">{texts.after}</span>
        </h1>
        <p className="mt-8 max-w-[30em] text-lg leading-snug text-pretty">{texts.about}</p>
      </div>

      <div data-testid="answer">
        <div aria-live="polite" aria-atomic="true">
          <p className="font-bold">{texts.usual}</p>
          <p className="figure mt-1 text-[min(2.75rem,11.4vw)] whitespace-nowrap sm:text-6xl lg:text-[min(3.75rem,4.6vw)]">
            {year.answer}
          </p>
          <p className="mt-1.5">{year.from}</p>
        </div>
        <div className="mt-6">
          <Lot
            key={`${model.model} ${year.year}`}
            body={model.body}
            year={year}
            tallest={tallest}
          />
        </div>
        <p className={`mt-3 text-muted text-sm ${year.lot ? "" : "invisible"}`}>{texts.lot}</p>
        <dl className="mt-5 flex min-h-[4.75rem] flex-wrap gap-x-10 gap-y-3">
          {year.price &&
            (["dealers", "owners"] as const).map((seller) => (
              <div key={seller}>
                <dt className="text-sm font-bold">{texts[seller]}</dt>
                <dd className="figure text-3xl">{year.price?.[seller].price}</dd>
                <dd className="text-sm">{year.price?.[seller].ads}</dd>
              </div>
            ))}
        </dl>
      </div>
    </section>
  );
}
