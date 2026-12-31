"use client";

import { type ReactNode, useEffect, useState } from "react";
import { remember, remembered } from "@/lib/address";
import { slugOf } from "@/lib/slug";
import { Field } from "./field";

/** A town by its place in the list, and its middle on the map. */
type Town = {
  name: string;
  ads: string;
  /** "Número 10 de 78 pueblos" */
  place: string;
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
  children,
}: {
  towns: Town[];
  start: number;
  label: string;
  map: ReactNode;
  /** What each shade means. It goes under the map. */
  scale: ReactNode;
  /** The part of the drawing that shows. */
  frame: { left: number; top: number; width: number; height: number };
  children: ReactNode;
}) {
  const [picked, setPicked] = useState(start);
  const pick = (town: number) => {
    setPicked(town);
    remember("pueblo", slugOf(towns[town].name));
  };
  useEffect(() => {
    const asked = towns.findIndex(({ name }) => slugOf(name) === remembered("pueblo"));
    if (asked >= 0) setPicked(asked);
  }, [towns]);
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
        <div className="relative mt-7 max-sm:mx-[calc(0.5rem-var(--gutter))]" aria-hidden="true">
          <svg
            viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}
            className="block w-full cursor-pointer"
            aria-hidden="true"
            onClick={({ target }) => {
              const town = townAt(target);
              if (town !== undefined) pick(town);
            }}
            onPointerMove={({ target, pointerType }) =>
              pointerType === "mouse" && point(townAt(target))
            }
            onPointerLeave={() => point(undefined)}
          >
            {map}
            {/* A dark line with a pale one inside shows on any shade. */}
            <g className="pointer-events-none fill-none">
              <use href={`#town-${shown}`} className="stroke-ink" strokeWidth="7" />
              <use href={`#town-${shown}`} className="stroke-paper" strokeWidth="2.5" />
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
        <p className="font-bold">{label}</p>
        <div className="figure mt-2 text-[min(2.5rem,10vw)] leading-none">
          <Field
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
          <p className="mt-1.5">{towns[picked].place}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
