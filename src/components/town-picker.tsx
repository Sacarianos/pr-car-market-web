"use client";

import { type ReactNode, useState } from "react";
import { Field } from "./field";

/** A town by its place in the list. "x" and "y" are percents of the map. */
type Town = { name: string; ads: string; x: number; y: number };

/** Any town, by its name or on the map. The map itself is drawn on the server. */
export function TownPicker({
  towns,
  start,
  label,
  map,
  scale,
  viewBox,
  children,
}: {
  towns: Town[];
  start: number;
  label: string;
  map: ReactNode;
  /** What each shade means. It goes under the map. */
  scale: ReactNode;
  viewBox: string;
  children: ReactNode;
}) {
  const [picked, pick] = useState(start);
  const [pointed, point] = useState<number>();
  const shown = pointed ?? picked;
  const { name, ads, x, y } = towns[shown];
  const townAt = (target: EventTarget) => {
    const at = (target as Element).getAttribute("data-town");
    return at === null ? undefined : Number(at);
  };
  return (
    <div className="mt-8 grid items-center gap-x-16 gap-y-8 lg:grid-cols-[2.4fr_1fr]">
      <div>
        <div className="relative" aria-hidden="true">
          <svg
            viewBox={viewBox}
            className="block w-full cursor-pointer"
            aria-hidden="true"
            onClick={({ target }) => pick(townAt(target) ?? picked)}
            onPointerMove={({ target, pointerType }) =>
              pointerType === "mouse" && point(townAt(target))
            }
            onPointerLeave={() => point(undefined)}
          >
            {map}
            <use
              href={`#town-${shown}`}
              className="pointer-events-none fill-none stroke-ink"
              strokeWidth="5"
            />
          </svg>
          <p
            className="pointer-events-none absolute bg-ink px-2.5 py-1 text-sm leading-tight whitespace-nowrap text-paper"
            style={{ left: `${x}%`, top: `${y}%`, translate: `-${x}% -190%` }}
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
        <p className="figure mt-3 text-3xl" aria-live="polite" data-testid="town-ads">
          {towns[picked].ads}
        </p>
        {children}
      </div>
    </div>
  );
}
