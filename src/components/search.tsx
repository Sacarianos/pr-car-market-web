"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Field } from "./field";
import { MINI, MiniCar } from "./mini-car";
import { useShownCar } from "./shown-car";
import type { Body } from "./stretch-car";

/** One model with every text already written, so the browser gets no translations. */
type Model = {
  model: string;
  /** Its name in the address: "flamboyan-cross" */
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
  price?: { low: string; high: string; dealers: Seller; owners: Seller };
  lot?: number[];
  /** With no price, the closest year that has one: "Ver 2022: 23 anuncios" */
  instead?: { year: number; text: string };
};

/** "$21,500" and "38 anuncios" */
type Seller = { price: string; ads: string };

type Texts = Record<
  | "after"
  | "model"
  | "year"
  | "below"
  | "usual"
  | "above"
  | "lot"
  | "typical"
  | "dealers"
  | "owners"
  | "about",
  string
>;

/** The columns of a third: 4 under the usual price, 4 in it, and 4 over it. */
const THIRD = 4;
const COLORS = ["text-less", "", "text-more"];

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
  // Too few ads to have a usual price: they park in one gray row.
  const columns = year.lot ?? Array.from({ length: 3 * THIRD }, (_, at) => (at < year.ads ? 1 : 0));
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
        {columns.map((count, column) => (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: a column is its place
            key={column}
            className={`lot-column ${year.lot ? COLORS[Math.floor(column / THIRD)] : "text-[#8d99ae]"}`}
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
        ))}
      </svg>
      <div className="relative border-ink border-t-4 pt-1.5 text-center leading-tight max-sm:text-sm">
        <div className={`grid grid-cols-3 ${year.price ? "" : "invisible"}`}>
          <span>{texts.below}</span>
          <b className="font-bold">{texts.usual}</b>
          <span>{texts.above}</span>
        </div>
      </div>
    </div>
  );
}

/** The car in the address: "?carro=reinita-2021". It survives a language change and can be sent. */
function carInAddress(models: Model[]) {
  const asked = new URLSearchParams(window.location.search).get("carro") ?? "";
  const model = models.findIndex(({ slug }) => asked.startsWith(`${slug}-`));
  const year = models[model]?.years.findIndex(
    (other) => asked === `${models[model].slug}-${other.year}`,
  );
  return year === undefined || year < 0 ? undefined : { model, year };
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
  const [picked, setPicked] = useState(start);
  const { show } = useShownCar();
  const model = models[picked.model];
  const year = model.years[picked.year];
  const tallest = Math.max(...models.flatMap(({ years }) => years.flatMap(({ lot }) => lot ?? [])));

  const pick = (next: { model: number; year: number }) => {
    const { slug, model, years } = models[next.model];
    setPicked(next);
    show(model, true);
    const address = new URL(window.location.href);
    address.searchParams.set("carro", `${slug}-${years[next.year].year}`);
    // It takes the place of the one before, so "Back" still leaves the page.
    window.history.replaceState(null, "", address);
  };
  /** Keeps the year when the model has it. */
  const pickModel = (index: number, wanted = year.year) => {
    const same = models[index].years.findIndex((other) => other.year === wanted);
    pick({ model: index, year: Math.max(same, 0) });
  };

  const modelList = useRef<HTMLSelectElement>(null);
  const yearList = useRef<HTMLSelectElement>(null);
  // The lists can be used before this code arrives. Then show the car that is already picked.
  // If nobody touched them, show the car in the address. The address also wins when a visitor comes
  // back to this page, because Next.js kept it as it was.
  const arrived = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page appears
  useEffect(() => {
    if (!modelList.current || !yearList.current) return;
    const [modelNow, yearNow] = [modelList.current.selectedIndex, yearList.current.selectedIndex];
    const touched = modelNow !== start.model || yearNow !== start.year;
    if (touched && !arrived.current) {
      arrived.current = true;
      pickModel(modelNow, model.years[yearNow].year);
      return;
    }
    arrived.current = true;
    const asked = carInAddress(models);
    if (asked) pick(asked);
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
    <section className="gutter grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-7 pt-7 pb-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:pt-10">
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
        <p className="mt-5 max-w-[30em] leading-snug text-pretty lg:mt-8 lg:text-lg">
          {texts.about}
        </p>
      </div>

      <div data-testid="answer">
        <div aria-live="polite" aria-atomic="true">
          <p className="font-bold">{year.title}</p>
          <p className="figure mt-1 text-[min(2.75rem,11.4vw)] whitespace-nowrap sm:text-6xl lg:text-[min(3.75rem,4.6vw)]">
            {year.answer}
          </p>
          <p className="mt-1.5">{year.from}</p>
        </div>
        <div className="mt-5">
          <Lot
            key={`${model.model} ${year.year}`}
            body={model.body}
            year={year}
            tallest={tallest}
            texts={texts}
          />
        </div>
        <p className="mt-2 text-center text-muted text-sm">{texts.lot}</p>
        <div className="mt-5 min-h-[6.5rem]">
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
            <>
              <p className="text-sm font-bold">{texts.typical}</p>
              <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-3">
                {(["dealers", "owners"] as const).map((seller) => (
                  <div key={seller}>
                    <dt className="text-sm">{texts[seller]}</dt>
                    <dd className="figure text-3xl">{year.price?.[seller].price}</dd>
                    <dd className="text-sm">{year.price?.[seller].ads}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
