"use client";

import { useLocale } from "next-intl";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { remember, remembered, useInAddress } from "@/lib/address";
import { slugOf } from "@/lib/slug";
import { DownArrow } from "./down-arrow";
import { Field } from "./field";

/** A town by its place in the list, and its middle on the map. */
type Town = {
  name: string;
  ads: string;
  /** "Número 10 de 78 pueblos", for a town with ads. */
  place: string | false;
  /** "Región Norte", or "Precios en la región Norte" when it leads to them. */
  region: string;
  /** The place on the page with the prices of its region. */
  prices?: string;
  x: number;
  y: number;
};

/** Any town, by its name or on the map. The map itself is drawn on the server. */
export function TownPicker({
  towns,
  start,
  label,
  map,
  scale,
  frame,
  most,
  second,
}: {
  towns: Town[];
  start: number;
  label: string;
  map: ReactNode;
  /** What each shade means. It goes under the map. */
  scale: ReactNode;
  /** The part of the drawing that shows. */
  frame: { left: number; top: number; width: number; height: number };
  /** The ones with the most ads, by their place in the list. */
  most: { title: string; towns: number[] };
  /** The other town in the headline. It keeps its name on the map, under the island. */
  second: number;
}) {
  const locale = useLocale();
  const [chosen, setPicked] = useState<number>();
  const picked = chosen ?? start;
  useInAddress("pueblo", chosen === undefined ? undefined : slugOf(towns[chosen].name));
  const pick = (town: number) => {
    setPicked(town);
    remember("pueblo", slugOf(towns[town].name));
  };
  const list = useRef<HTMLSelectElement>(null);
  const arrived = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page appears
  useLayoutEffect(() => {
    // The list can be used before this code arrives. Then show the town that is already picked. If
    // nobody touched it, show the one in the address, or the first one again if it has none.
    const now = list.current?.selectedIndex ?? start;
    if (now !== start && !arrived.current) pick(now);
    else {
      const asked = towns.findIndex(({ name }) => slugOf(name) === remembered("pueblo"));
      setPicked(asked < 0 ? undefined : asked);
    }
    arrived.current = true;
  }, []);
  const [pointed, point] = useState<number>();
  const shown = pointed ?? picked;
  const { name, ads, ...at } = towns[shown];
  const left = ((at.x - frame.left) / frame.width) * 100;
  const pin = `M${at.x} ${frame.top}V${at.y}`;
  const townAt = (target: EventTarget) => {
    const place = (target as Element).getAttribute("data-town");
    return place === null ? undefined : Number(place);
  };
  return (
    <div className="mt-8 grid items-center gap-x-16 gap-y-8 lg:grid-cols-[2.4fr_1fr]">
      <div>
        {/* On a phone it takes almost the whole screen: the towns are small. */}
        <div
          className="relative mt-7 mb-8 max-sm:mx-[calc(0.5rem-var(--gutter))]"
          aria-hidden="true"
        >
          <svg
            viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}
            className="block w-full cursor-pointer"
            aria-hidden="true"
            onClick={({ target, currentTarget, clientX, clientY }) => {
              const exact = townAt(target);
              if (exact !== undefined) return pick(exact);
              // A finger that lands on the sea gets the closest town.
              const box = currentTarget.getBoundingClientRect();
              const unit = frame.width / box.width;
              const far = towns.map(({ x, y }) =>
                Math.hypot(
                  frame.left + (clientX - box.left) * unit - x,
                  frame.top + (clientY - box.top) * unit - y,
                ),
              );
              pick(far.indexOf(Math.min(...far)));
            }}
            onPointerMove={({ target, pointerType }) =>
              pointerType === "mouse" && point(townAt(target))
            }
            onPointerLeave={() => point(undefined)}
          >
            {map}
            {shown !== second && (
              <path
                d={`M${towns[second].x} ${towns[second].y}V${frame.top + frame.height}`}
                className="pointer-events-none stroke-ink"
                strokeWidth="2"
              />
            )}
            {/* A dark line with a pale one inside shows on any shade. */}
            <g className="pointer-events-none fill-none">
              <use href={`#town-${locale}-${shown}`} className="stroke-ink" strokeWidth="7" />
              <use href={`#town-${locale}-${shown}`} className="stroke-paper" strokeWidth="2.5" />
              <path d={pin} className="stroke-paper" strokeWidth="6" />
              <path d={pin} className="stroke-ink" strokeWidth="3" />
            </g>
            <circle
              cx={at.x}
              cy={at.y}
              r="6"
              className="pointer-events-none fill-ink stroke-paper"
            />
          </svg>
          {shown !== second && (
            <p
              className="pointer-events-none absolute top-full text-sm leading-tight whitespace-nowrap"
              style={{
                left: `${((towns[second].x - frame.left) / frame.width) * 100}%`,
                translate: "-50%",
              }}
            >
              <b className="font-bold">{towns[second].name}</b> {towns[second].ads}
            </p>
          )}
          {/* It stays over the sea, so it never covers a town. */}
          <p
            className="pointer-events-none absolute top-0 bg-ink px-2.5 py-1 text-sm leading-tight whitespace-nowrap text-paper"
            style={{ left: `${left}%`, translate: `-${left}% -100%` }}
          >
            <b className="font-bold">{name}</b> {ads}
          </p>
        </div>
        {scale}
      </div>
      <div>
        <p id={`find-town-${locale}`} className="scroll-mt-8 font-bold">
          {label}
        </p>
        <div className="figure mt-2 text-[min(2.5rem,10vw)] leading-none">
          <Field
            list={list}
            label={label}
            shown={towns[picked].name}
            options={towns.map((town) => town.name)}
            value={picked}
            onPick={pick}
          />
        </div>
        <div aria-live="polite" aria-atomic="true" className="mt-3">
          <p className="figure text-3xl" data-testid="town-ads">
            {towns[picked].ads}
          </p>
          <p>
            {towns[picked].prices ? (
              <a
                href={towns[picked].prices}
                className="-mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4"
              >
                {towns[picked].region}
                <DownArrow className="h-3.5" />
              </a>
            ) : (
              towns[picked].region
            )}
          </p>
          <p className="min-h-[1lh]">{towns[picked].place}</p>
        </div>
        <h3 className="mt-8 font-bold">{most.title}</h3>
        <ol className="mt-1">
          {most.towns.map((town) => (
            <li key={town} className="border-ink/20 border-t max-sm:nth-[n+4]:hidden">
              <button
                type="button"
                className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3"
                onClick={() => pick(town)}
              >
                <span className="underline underline-offset-4 group-hover:decoration-2">
                  {towns[town].name}
                </span>
                <span className="tabular-nums">{towns[town].ads}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
