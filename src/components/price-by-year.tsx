import type { CSSProperties } from "react";
import { Columns, placeOf } from "./columns";
import { MINI, MiniCar } from "./mini-car";
import { tallestOf } from "./road-of-prices";
import type { Body } from "./stretch-car";

const STEP = 100;
const FEWEST = 4;

/** One model with every text already written, from the oldest year to the newest. */
export type PricesByYear = {
  body: Body;
  years: {
    year: number;
    /** How tall its pillar is. Missing when there are too few ads. */
    amount?: number;
    /** "$21,500", or "Sin precio" */
    price: string;
    ads: string;
  }[];
};

/** The price of a model by year: a road on pillars that start at $0. */
export function PriceByYear({
  body,
  years,
  picked,
  highest,
  onPick,
}: PricesByYear & {
  /** The year that stands out. */
  picked: number;
  /** The price of the tallest pillar. */
  highest: number;
  /** A tap on the picture picks a year, by its place. */
  onPick: (index: number) => void;
}) {
  // One or two years don't take the whole width, or their cars would be huge.
  const part = Math.min(1, years.length / FEWEST);
  const tallest = tallestOf(STEP * Math.max(years.length, FEWEST));
  const [step, flat, ground] = [STEP, 58, tallest + 52];
  const [width, size] = [step * years.length, 1.8];
  const spots = years.map(({ amount, ...rest }, at) => ({
    ...rest,
    x: step * (at + 0.5),
    y: amount && ground - (amount / highest) * tallest,
  }));
  // A year without a price has no pillar and no car, only its number of ads.
  const priced = spots.flatMap(({ y, ...rest }) => (y ? [{ ...rest, y }] : []));
  // Flat under each car, and a ramp up to the next one.
  const road = priced.map(({ x, y }) => `${x - flat / 2} ${y}H${x + flat / 2}`).join("L");
  const faded = (year: number) => (picked === year ? "" : "text-[#66728a]");
  return (
    <div
      data-testid="by-year"
      style={
        {
          "--years": years.length,
          "--digits": Math.max(...years.map(({ price, amount }) => (amount ? price.length : 7))),
          width: `${part * 100}%`,
        } as CSSProperties
      }
    >
      <ul className="sr-only">
        {years.map(({ year, price, ads }) => (
          <li key={year}>{`${year}: ${price}, ${ads}`}</li>
        ))}
      </ul>
      {/* The list of years does the same for a keyboard and a screen reader. */}
      <div
        aria-hidden="true"
        className="relative"
        onClick={(event) => onPick(placeOf(event, years.length))}
      >
        <Columns places={years.length} />
        <div className="@container pointer-events-none relative">
          <svg
            viewBox={`0 0 ${width} ${ground}`}
            className="block w-full"
            fill="currentColor"
            aria-hidden="true"
          >
            {priced.map(({ year, x, y }) => (
              <g key={year} className={faded(year)}>
                <path
                  d={`M${x - 7} ${y}h14l-3 9V${ground}h-8V${y + 9}z`}
                  className={year === picked ? "pillar-picked" : "fill-[#7f8ca3]"}
                />
                <g
                  transform={`translate(${x - (MINI.car * size) / 2} ${y - 4 - 11 * size}) scale(${size})`}
                >
                  <MiniCar body={body} x={0} y={0} />
                </g>
              </g>
            ))}
            <path d={`M${road}`} fill="none" stroke="currentColor" strokeWidth="8" />
            <path
              d={`M${road}`}
              fill="none"
              className="stroke-paper"
              strokeWidth="1.2"
              strokeDasharray="7 6"
            />
          </svg>
          {spots.map(({ year, price, x, y = ground }) => (
            <b
              key={year}
              // On a narrow phone, five prices only fit with narrow letters.
              className={`${year === picked ? "yours" : ""} figure year-price max-[25rem]:font-stretch-[62%] absolute -translate-x-1/2 -translate-y-full `}
              style={{ left: `${(x / width) * 100}%`, top: `${((y - 27) / ground) * 100}%` }}
            >
              {price}
            </b>
          ))}
        </div>
        <div className="pointer-events-none relative grid grid-flow-col auto-cols-[minmax(0,1fr)] border-ink border-t-2 pt-1.5 text-center lg:min-h-[5.3rem] text-xs leading-tight font-stretch-[85%] max-[25rem]:font-stretch-[62%] sm:text-sm sm:font-stretch-[100%]">
          {spots.map(({ year, ads }) => (
            <p key={year}>
              <b className="block text-sm font-bold sm:text-base">{year}</b>
              <span className="block px-0.5 text-balance">{ads}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
