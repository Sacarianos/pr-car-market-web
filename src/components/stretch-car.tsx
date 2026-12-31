import type { CSSProperties } from "react";

/** The US price is always this long, so a car that asks 28% more is drawn 28% longer. */
const US_LENGTH = 400;
/** The two doors can lose this much before the car itself has to be squeezed. */
const DOORS = 96;
const DOORS_CAN_LOSE = 60;

const shapes = {
  car: {
    top: 14,
    glass: { y: 24, height: 26 },
    rear: "M151 14H140C114 14 101 21 84 35L64 50 20 53C9 54 4 61 3 72L1 92C0 101 4 106 12 106H45A33 33 0 0 1 111 106H151Z",
    rearGlass: "M146 24H138C120 24 109 29 97 39L84 50H146Z",
    front:
      "M244 14H250C271 14 284 25 301 47L366 55C385 58 396 66 398 80L400 94C400 102 396 106 388 106H355A33 33 0 0 0 289 106H244Z",
    frontGlass: "M249 24C265 24 274 32 287 50H249Z",
  },
  suv: {
    top: -14,
    glass: { y: -3, height: 47 },
    rear: "M151-14H56C41-14 34-8 29 4L15 42C7 46 4 54 3 66L1 92C0 101 4 106 12 106H45A33 33 0 0 1 111 106H151Z",
    rearGlass: "M146-3H62C50-3 46 1 42 11L29 44H146Z",
    front:
      "M244-14H252C273-14 283-3 299 38L374 46C390 49 397 58 398 72L400 94C400 102 396 106 388 106H355A33 33 0 0 0 289 106H244Z",
    frontGlass: "M249-3C265-3 272 6 286 44H249Z",
  },
};

export type Body = keyof typeof shapes;

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 106)`}>
      <circle r="27" />
      <circle r="15" className="fill-paper" />
      <path
        className="car-spokes"
        d="M0-16V16M-13.9-8L13.9 8M-13.9 8L13.9-8"
        stroke="currentColor"
        strokeWidth="4"
      />
    </g>
  );
}

function Door({ body, x, name }: { body: Body; x: number; name: string }) {
  const { top, glass } = shapes[body];
  return (
    <g className={name}>
      <rect x={x} y={top} width="49" height={106 - top} />
      <rect x={x + 5} width="38" {...glass} className="fill-paper" />
      <rect x={x + 5} y="60" width="13" height="4" className="fill-paper" />
    </g>
  );
}

/**
 * A car whose length is its price. What it asks over the US price is a red piece in the middle.
 * What it asks under it is the blue piece missing in front. The text beside it says the same.
 */
export function StretchCar({
  body,
  gap,
  longest,
  apart,
}: {
  body: Body;
  gap: number;
  /** The biggest gap the page shows, so that every car is drawn at the same scale. */
  longest: number;
  /** "+$4,700", written over the red or blue piece. */
  apart?: string;
}) {
  const { top, glass, ...shape } = shapes[body];
  const extra = (Math.max(gap, 0) / 100) * US_LENGTH;
  const missing = (Math.max(-gap, 0) / 100) * US_LENGTH;
  const fromDoors = Math.min(missing, DOORS_CAN_LOSE);
  const sizes = {
    "--extra": extra,
    "--missing": missing,
    "--from-doors": fromDoors,
    "--doors": (DOORS - fromDoors) / DOORS,
    "--squeeze": (US_LENGTH - missing) / (US_LENGTH - fromDoors),
  };
  const roof = apart === undefined ? -18 : -64;
  return (
    <svg
      viewBox={`0 ${roof} ${US_LENGTH * (1 + longest / 100) + 4} ${132 - roof}`}
      // On a tablet it can't grow so tall that it covers the chart below it.
      className="block w-full max-lg:max-w-[29rem]"
      fill="currentColor"
      aria-hidden="true"
      style={sizes as CSSProperties}
    >
      <g className="car">
        <path d={shape.rear} />
        <path d={shape.rearGlass} className="fill-paper" />
        <g className="car-extra fill-more">
          <rect x="197" y={top} width="1" height={106 - top} />
          <rect x="197" width="1" {...glass} className="fill-paper" />
        </g>
        <Door body={body} x={149} name="car-back-door" />
        <Door body={body} x={197} name="car-front-door" />
        <g className="car-front">
          <path d={shape.front} />
          <path d={shape.frontGlass} className="fill-paper" />
          <Wheel x={322} />
        </g>
        <Wheel x={78} />
      </g>
      <rect x="399" y="58" width="1" height="48" className="car-missing fill-less" />
      {/* The pale line underneath keeps the dashes visible where the car covers them. */}
      <path d={`M400 ${roof}V132`} className="stroke-paper" strokeWidth="2" />
      <path d={`M400 ${roof}V132`} className="stroke-ink" strokeWidth="2" strokeDasharray="6 5" />
      {apart && (
        <text
          x={gap > 0 ? 197 + extra / 2 : 392}
          y={gap > 0 ? top - 12 : 44}
          textAnchor={gap > 0 ? "middle" : "end"}
          className={`car-label ${gap > 0 ? "fill-more" : "fill-less"}`}
        >
          {apart}
        </text>
      )}
    </svg>
  );
}
