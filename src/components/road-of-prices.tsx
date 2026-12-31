import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

/** One place for each number of miles, and nothing where there is no price. */
export type Road = (
  | { middle: number; low: number; high: number; price: string; band: string }
  | undefined
)[];

const STEP = 40;
const HEIGHT = 270;
/** Room over the highest price, for its number and the car. */
const ABOVE = 66;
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
  const placeOf = (place: number) => STEP * (place + 0.5);
  const heightOf = (price: number) => HEIGHT - (price / highest) * (HEIGHT - ABOVE);
  const spots = road.flatMap((price, place) =>
    price ? [{ ...price, place, x: placeOf(place), y: heightOf(price.middle) }] : [],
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
  const ends = spots.length ? [first, last].filter(({ place }) => Math.abs(place - at) > 3) : [];
  const labels = [...ends, ...(car ? [car] : [])].sort((a, b) => a.x - b.x);

  return (
    <div data-testid="by-miles" className="flex h-full flex-col">
      <p className="font-bold lg:text-lg">{title}</p>
      <p className="mt-1 mb-auto flex min-h-[1lh] items-center gap-2 text-sm">
        {spots.length > 0 && (
          <>
            <span aria-hidden="true" className="h-3 w-5 shrink-0 bg-[#a9b6c9]" />
            {car?.band ?? texts.band}
          </>
        )}
      </p>
      <ul className="sr-only">
        {spots.map(({ place, price }) => (
          <li key={place}>{`${miles[place].text}: ${price}`}</li>
        ))}
      </ul>
      {/* The slider does the same for a keyboard and a screen reader. */}
      <div
        data-testid="road"
        className={`relative ${spots.length ? "cursor-pointer" : ""}`}
        aria-hidden="true"
        onClick={({ clientX, currentTarget }) => {
          if (!spots.length) return;
          const { left, width: wide } = currentTarget.getBoundingClientRect();
          const place = Math.round(((clientX - left) / wide) * miles.length - 0.5);
          onPick(Math.min(Math.max(place, first.place), last.place));
        }}
      >
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block w-full"
          fill="currentColor"
          aria-hidden="true"
        >
          {spots.length > 0 && (
            <>
              <path d={`M${band}Z`} className="fill-[#a9b6c9]" />
              {/* The picked one goes over the others, and is the only dark one. */}
              {spots
                .filter(({ place }) => place % 2 === 0 || place === at)
                .map(({ place, x, y }) => (
                  <path
                    key={place}
                    d={`M${x - 8} ${y}h16l-4 10V${HEIGHT}h-8V${y + 10}z`}
                    className={place === at ? "" : "fill-[#7f8ca3]"}
                  />
                ))}
              <path
                d={`M${line}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="11"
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
              place < 2 ? "" : place > miles.length - 3 ? "-translate-x-full" : "-translate-x-1/2";
            const left = place < 2 ? x - STEP / 2 : place > miles.length - 3 ? x + STEP / 2 : x;
            return (
              <b
                key={place}
                className={`figure absolute -translate-y-full ${edge} ${place === at ? "yours text-[1.375rem] max-[25rem]:text-xl max-[25rem]:font-stretch-[62%] sm:text-3xl" : "text-[0.9375rem] max-[25rem]:text-[0.8125rem] max-[25rem]:font-stretch-[62%] sm:text-xl"}`}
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
        aria-hidden="true"
        className="grid grid-flow-col auto-cols-[minmax(0,1fr)] border-ink border-t-2 pt-1.5 text-sm leading-tight min-h-[calc(2lh+0.5rem)]"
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
  );
}
