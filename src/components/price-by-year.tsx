import type { CSSProperties } from "react";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

/** One model with every text already written, from the oldest year to the newest. */
export type PricesByYear = {
  body: Body;
  /** "Coquí por año: precio de dealers" */
  title: string;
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
  title,
  body,
  years,
  picked,
  highest = Math.max(...years.map(({ amount = 0 }) => amount)),
  tallest = 108,
  onPick,
}: PricesByYear & {
  /** The year that stands out. Without one, they all look the same. */
  picked?: number;
  /** The price of the tallest pillar, and how tall it is. A year is 100 wide. */
  highest?: number;
  tallest?: number;
  /** With this, a tap on the picture picks a year, by its place. */
  onPick?: (index: number) => void;
}) {
  const [step, flat, ground] = [100, 58, tallest + 52];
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
  const faded = (year: number) => (picked === undefined || picked === year ? "" : "text-[#66728a]");
  return (
    <div
      data-testid="by-year"
      className="flex h-full flex-col"
      style={{ "--years": years.length } as CSSProperties}
    >
      <p className="mb-auto pb-3 font-bold lg:pb-5 lg:text-lg">{title}</p>
      <ul className="sr-only">
        {years.map(({ year, price, ads }) => (
          <li key={year}>{`${year}: ${price}, ${ads}`}</li>
        ))}
      </ul>
      {/* The list of years does the same for a keyboard and a screen reader. */}
      <div
        data-testid="years-road"
        className={`@container relative ${onPick ? "cursor-pointer" : ""}`}
        aria-hidden="true"
        onClick={({ clientX, currentTarget }) => {
          const { left, width: wide } = currentTarget.getBoundingClientRect();
          const place = Math.floor(((clientX - left) / wide) * years.length);
          onPick?.(Math.min(Math.max(place, 0), years.length - 1));
        }}
      >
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
      <div
        aria-hidden="true"
        className="grid grid-flow-col auto-cols-[minmax(0,1fr)] border-ink border-t-2 pt-1.5 text-center lg:min-h-[4.25rem] text-xs leading-tight font-stretch-[85%] max-[25rem]:font-stretch-[62%] sm:text-sm sm:font-stretch-[100%]"
      >
        {spots.map(({ year, ads }) => (
          <p key={year}>
            <b className="block text-sm font-bold sm:text-base">{year}</b>
            <span className="block px-0.5 text-balance">{ads}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
