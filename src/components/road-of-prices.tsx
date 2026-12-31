import { Columns, placeOf } from "./columns";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

/** One place for each number of miles, and nothing where there is no price. */
export type Road = (
  | { middle: number; low: number; high: number; price: string; range: string }
  | undefined
)[];

const STEP = 40;
/** The pillar of the highest price. Over it there is room for its number and the car. */
const TALLEST = 204;
const HEIGHT = TALLEST + 66;
/** A picture as wide as this one, with another scale, has pillars as tall when it uses this. */
export const tallestOf = (width: number, places: number) => (TALLEST * width) / (STEP * places);
const CAR = 2.7;

/** The price goes down a road as the miles go up. Its pillars start at $0, and the car is on it. */
export function RoadOfPrices({
  title,
  body,
  road,
  highest,
  miles,
  at,
  onPick,
  texts,
}: {
  title: string;
  body: Body;
  road: Road;
  /** The highest price of any year of the model, so a newer year is a higher road. */
  highest: number;
  miles: { amount: number; short: string; text: string }[];
  at: number;
  onPick: (at: number) => void;
  texts: { band: string; noPrice: string };
}) {
  const width = STEP * miles.length;
  const middleOf = (place: number) => STEP * (place + 0.5);
  const heightOf = (price: number) => HEIGHT - (price / highest) * TALLEST;
  const spots = road.flatMap((price, place) =>
    price ? [{ ...price, place, x: middleOf(place), y: heightOf(price.middle) }] : [],
  );
  const line = spots.map(({ x, y }) => `${x} ${y}`).join("L");
  const band = [
    ...spots.map(({ x, high }) => `${x} ${heightOf(high)}`),
    ...spots.map(({ x, low }) => `${x} ${heightOf(low)}`).reverse(),
  ].join("L");
  const car = spots.find(({ place }) => place === at);
  const [first, last] = [spots[0], spots[spots.length - 1]];
  // The car leans like the road under it.
  const [before, after] = [
    spots.find(({ place }) => place === at - 1) ?? car,
    spots.find(({ place }) => place === at + 1) ?? car,
  ];
  const lean =
    car && before && after && before !== after
      ? (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI
      : 0;
  // The two ends have their price, unless the car is there.
  const ends = spots.length
    ? [first, last].filter(({ place }) => !car || Math.abs(place - at) > 3)
    : [];
  // Miles without a price say so, at the ground.
  const yours = car ?? { place: at, price: texts.noPrice, x: middleOf(at), y: HEIGHT + 4 };
  const labels = spots.length ? [...ends, yours].sort((a, b) => a.x - b.x) : [];

  return (
    <div data-testid="by-miles" className="flex h-full flex-col">
      <p className="font-bold lg:text-lg">{title}</p>
      {/* Its space is always there, so nothing moves when the range comes and goes. */}
      <div className="mt-1 mb-auto box-content min-h-[3lh] pb-3 text-sm sm:min-h-[2lh]">
        {spots.length > 0 && (
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-5 shrink-0 bg-[#93a5be]" />
            {texts.band}
          </p>
        )}
        <p className="font-bold">{car?.range}</p>
      </div>
      <ul className="sr-only">
        {spots.map(({ place, price }) => (
          <li key={place}>{`${miles[place].text}: ${price}`}</li>
        ))}
      </ul>
      {/* The slider does the same for a keyboard and a screen reader. */}
      <div
        data-testid="road"
        className="relative"
        aria-hidden="true"
        onClick={(event) => {
          if (spots.length)
            onPick(Math.min(Math.max(placeOf(event, miles.length), first.place), last.place));
        }}
      >
        {spots.length > 0 && <Columns places={miles.length} />}
        <div className="pointer-events-none relative">
          <svg
            viewBox={`0 0 ${width} ${HEIGHT}`}
            className="block w-full"
            fill="currentColor"
            aria-hidden="true"
          >
            {spots.length > 0 && (
              <>
                <path d={`M${band}Z`} className="fill-[#93a5be]" />
                {/* The picked one goes over the others, and is the only dark one. */}
                {spots
                  .filter(({ place }) => place % 2 === 0 || place === at)
                  .map(({ place, x, y }) => (
                    <path
                      key={place}
                      d={`M${x - 8} ${y}h16l-4 10V${HEIGHT}h-8V${y + 10}z`}
                      className={place === at ? "pillar-picked" : "fill-[#7f8ca3]"}
                    />
                  ))}
                <path
                  d={`M${line}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
                <path
                  d={`M${line}`}
                  fill="none"
                  className="stroke-paper"
                  strokeWidth="1.6"
                  strokeDasharray="10 8"
                />
                {car && (
                  <g
                    transform={`translate(${car.x} ${car.y - 5}) rotate(${lean}) translate(${(-MINI.car * CAR) / 2} ${-11 * CAR}) scale(${CAR})`}
                  >
                    <MiniCar body={body} x={0} y={0} />
                  </g>
                )}
              </>
            )}
          </svg>
          {!spots.length && (
            <p className="figure absolute inset-0 grid place-items-center text-3xl text-muted">
              {texts.noPrice}
            </p>
          )}
          <div data-testid="prices">
            {labels.map(({ place, price, x, y }) => {
              const edge =
                place < 2
                  ? ""
                  : place > miles.length - 3
                    ? "-translate-x-full"
                    : "-translate-x-1/2";
              const left = place < 2 ? x - STEP / 2 : place > miles.length - 3 ? x + STEP / 2 : x;
              return (
                <b
                  key={place}
                  className={`figure absolute whitespace-nowrap -translate-y-full ${edge} ${place === at ? "yours text-[1.375rem] max-[25rem]:text-xl max-[25rem]:font-stretch-[62%] sm:text-3xl" : "text-[0.9375rem] max-[25rem]:text-[0.8125rem] max-[25rem]:font-stretch-[62%] sm:text-xl"}`}
                  style={{
                    left: `${(left / width) * 100}%`,
                    top: `${((y - (place === at ? 40 : 14)) / HEIGHT) * 100}%`,
                  }}
                >
                  {price}
                </b>
              );
            })}
          </div>
        </div>
        <div
          data-testid="ticks"
          className="pointer-events-none relative grid grid-flow-col auto-cols-[minmax(0,1fr)] border-ink border-t-2 pt-1.5 text-sm leading-tight lg:min-h-[5.3rem]"
        >
          {miles.map(({ amount, short }, place) => (
            <span
              key={amount}
              className={`flex whitespace-nowrap ${place === 0 ? "justify-start" : place === miles.length - 1 ? "justify-end" : "justify-center"}`}
            >
              {place % 2 === 0 && <span className={place % 4 ? "max-sm:hidden" : ""}>{short}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
