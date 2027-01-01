import { Columns, placeOf } from "./columns";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

/** One place for each number of miles or each year, and nothing where there is no price. */
export type Road = ({ middle: number; low?: number; high?: number; price: string } | undefined)[];

const WIDTH = 600;
/** The pillar of the highest price. Over it there is room for its number and the car. */
const TALLEST = 204;
const HEIGHT = TALLEST + 66;
/** A picture as wide as this one, with another scale, has pillars as tall when it uses this. */
export const tallestOf = (width: number) => (TALLEST * width) / WIDTH;
const CAR = 2.7;
const HALF_CAR = (MINI.car * CAR) / 2;

/** How wide a letter of a price is, at most, on any screen. */
const LETTER = { picked: 23, end: 15 };

/** Where the words of a price go: over its place, or inside of the picture beside its edges. */
function labelOf<Spot extends { place: number; x: number; price: string }>(
  spot: Spot,
  step: number,
  letter: number,
) {
  const width = spot.price.length * letter;
  const side = spot.x / WIDTH;
  if (side < 0.12)
    return {
      ...spot,
      edge: "",
      left: spot.x - step / 2,
      from: spot.x - step / 2,
      to: spot.x - step / 2 + width,
    };
  if (side > 0.88)
    return {
      ...spot,
      edge: "-translate-x-full",
      left: spot.x + step / 2,
      from: spot.x + step / 2 - width,
      to: spot.x + step / 2,
    };
  return {
    ...spot,
    edge: "-translate-x-1/2",
    left: spot.x,
    from: spot.x - width / 2,
    to: spot.x + width / 2,
  };
}

/** Prices along a road: by miles or by year. Its pillars start at $0, and the car is on it. */
export function RoadOfPrices({
  name,
  body,
  road,
  highest,
  ticks,
  spoken,
  at,
  onPick,
  noPrice,
}: {
  /** For the checks. */
  name: string;
  body: Body;
  road: Road;
  /** The highest price of the model, so a more expensive car is a higher road. */
  highest: number;
  /** Under each place: "50,000", or "2021" */
  ticks: string[];
  /** Each place for a screen reader: "50,000 millas" */
  spoken: string[];
  /** The picked place. Under 0 when it isn't on the road. */
  at: number;
  onPick: (at: number) => void;
  noPrice: string;
}) {
  const places = road.length;
  const step = WIDTH / places;
  const middleOf = (place: number) => step * (place + 0.5);
  const heightOf = (price: number) => HEIGHT - (price / highest) * TALLEST;
  const spots = road.flatMap((price, place) =>
    price ? [{ ...price, place, x: middleOf(place), y: heightOf(price.middle) }] : [],
  );
  const spotAt = (place: number) => spots.find((spot) => spot.place === place);
  // Where a price is missing, the road has a gap.
  const pieces: (typeof spots)[] = [];
  for (const spot of spots)
    if (spotAt(spot.place - 1)) pieces[pieces.length - 1].push(spot);
    else pieces.push([spot]);
  /** From a bit before the first place to a bit after the last, so one place alone is seen too. */
  const pathOf = (piece: typeof spots, high: (spot: (typeof spots)[0]) => number) => {
    const [first, last] = [piece[0], piece[piece.length - 1]];
    const more = step * 0.35;
    return [
      `${first.x - more} ${high(first)}`,
      ...piece.map((spot) => `${spot.x} ${high(spot)}`),
      `${last.x + more} ${high(last)}`,
    ];
  };
  const line = pieces.map((piece) => `M${pathOf(piece, ({ y }) => y).join("L")}`).join("");
  const band = pieces
    .map((piece) => {
      const top = pathOf(piece, ({ high, middle }) => heightOf(high ?? middle));
      const bottom = pathOf(piece, ({ low, middle }) => heightOf(low ?? middle));
      return `M${[...top, ...bottom.reverse()].join("L")}Z`;
    })
    .join("");
  const car = spotAt(at);
  const [first, last] = [spots[0], spots[spots.length - 1]];
  // The car leans like the road under it.
  const [before, after] = [spotAt(at - 1) ?? car, spotAt(at + 1) ?? car];
  const lean =
    car && before && after && before !== after
      ? (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI
      : 0;
  // A place without a price says so, at the ground.
  const yours = car ?? { place: at, price: noPrice, x: middleOf(at), y: HEIGHT + 4 };
  const picked = at < 0 ? [] : [labelOf(yours, step, LETTER.picked)];
  // The two ends have their price too, unless it would touch another one.
  const labels = [...picked];
  for (const spot of spots.length ? [last, first] : []) {
    const label = labelOf(spot, step, LETTER.end);
    if (labels.every(({ from, to }) => label.to < from || label.from > to)) labels.push(label);
  }
  labels.sort((a, b) => a.from - b.from);
  const pillar = Math.min(16, step * 0.5);
  // With little room, only some places have a pillar and a name.
  const every = Math.ceil(places / 8);
  const named = (place: number, apart: number) =>
    place === places - 1 || (place % apart === 0 && places - 1 - place >= apart);

  return (
    <div data-testid={name}>
      <ul className="sr-only">
        {spots.map(({ place, price }) => (
          <li key={place}>{`${spoken[place]}: ${price}`}</li>
        ))}
      </ul>
      {/* The slider and the list do the same for a keyboard and a screen reader. */}
      <div
        data-testid="road"
        className="relative"
        aria-hidden="true"
        onClick={(event) => {
          if (spots.length)
            onPick(Math.min(Math.max(placeOf(event, places), first.place), last.place));
        }}
      >
        {spots.length > 0 && <Columns places={places} />}
        <div className="pointer-events-none relative">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="block w-full"
            fill="currentColor"
            aria-hidden="true"
          >
            {spots.length > 0 && (
              <>
                {first.low && <path d={band} className="fill-[#93a5be]" />}
                {/* The picked one goes over the others, and is the only dark one. */}
                {spots
                  .filter(({ place }) => place % every === 0 || place === at)
                  .map(({ place, x, y }) => (
                    <path
                      key={place}
                      d={`M${x - pillar / 2} ${y}h${pillar}l${-pillar / 4} 10V${HEIGHT}h${-pillar / 2}V${y + 10}z`}
                      className={place === at ? "pillar-picked" : "fill-[#7f8ca3]"}
                    />
                  ))}
                <path
                  d={line}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
                <path
                  d={line}
                  fill="none"
                  className="stroke-paper"
                  strokeWidth="1.6"
                  strokeDasharray="10 8"
                />
                {car && (
                  <g
                    transform={`translate(${Math.min(Math.max(car.x, HALF_CAR), WIDTH - HALF_CAR)} ${car.y - 5}) rotate(${lean}) translate(${-HALF_CAR} ${-11 * CAR}) scale(${CAR})`}
                  >
                    <MiniCar body={body} x={0} y={0} />
                  </g>
                )}
              </>
            )}
          </svg>
          {!spots.length && (
            <p className="figure absolute inset-0 grid place-items-center text-3xl text-muted">
              {noPrice}
            </p>
          )}
          <div data-testid="prices">
            {(spots.length ? labels : []).map(({ place, price, x, y, edge, left }) => {
              // Over the highest part of the road under it.
              const under = spots.filter((spot) => Math.abs(spot.x - x) < (place === at ? 1 : 60));
              const top = Math.min(y, ...under.map((spot) => spot.y));
              return (
                <b
                  key={place}
                  className={`figure absolute whitespace-nowrap -translate-y-full ${edge} ${place === at ? "yours text-[1.375rem] max-[25rem]:text-xl max-[25rem]:font-stretch-[62%] sm:text-3xl" : "text-[0.9375rem] max-[25rem]:text-[0.8125rem] max-[25rem]:font-stretch-[62%] sm:text-xl"}`}
                  style={{
                    left: `${(left / WIDTH) * 100}%`,
                    top: `${((top - (place === at ? 40 : 14)) / HEIGHT) * 100}%`,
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
          {ticks.map((tick, place) => (
            <span
              key={tick}
              className={`flex whitespace-nowrap ${place === 0 ? "justify-start" : place === places - 1 ? "justify-end" : "justify-center"}`}
            >
              {named(place, every) && (
                <span className={named(place, 2 * every) ? "" : "max-sm:hidden"}>{tick}</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
