import type { CSSProperties } from "react";

/** The US price is always this long, so a car that asks 28% more is drawn 28% longer. */
const US_LENGTH = 400;

/**
 * The car is cut between its two doors. Next to the cut, the roof, the windows, and the doors are
 * straight, so that part can get longer or shorter and the slopes at both ends keep their shape.
 */
const CUT = 190;
const STRAIGHT = 34;
/** The straight part can lose this much before the whole car has to be squeezed. */
const CAN_LOSE = 52;

/**
 * Drawn from the real measurements: a Toyota Corolla sedan (4,630 mm long, 2,700 between the
 * wheels) and a four-door Ford Bronco (4,810 and 2,949). The ground is at 132.
 */
export const shapes = {
  car: {
    roof: 8.5,
    sill: 113,
    glass: { y: 17, height: 30 },
    doorBottom: 107,
    handle: 57,
    rear: "M157 8.5C137 8.5 120 11 104 18.5L63 36.5C46 37.5 28 38 13 38.5C8 39 6 42 5 47L2 62C1 74 1 88 3 101C4 109 8 113 16 113H157Z",
    rearGlass:
      "M160 17H157C143 17 131 18.5 121 22L117.5 47H160ZM115.5 24C104 28.5 92 35.5 82 43.5C79.5 45.8 80.5 47 83 47H112.5Z",
    rearLines: "M96 47.5C94 60 97 69 105 77C115 86 121 96 122 107.7H157",
    rearLamp: "M4.5 51L26 48.5C29 48.5 29.5 51 27.5 53L22 58C15 60.5 9 61.5 2.6 62Z",
    rearHandle: 105,
    front:
      "M223 8.5C234 8.5 243 10.5 252 15.5L305 46.5C332 48.5 356 53.5 376 63.5C388 69.5 396 77 398 87L400 99C400 108 396 113 388 113H223Z",
    frontGlass:
      "M220 17H223C232 17 239 18.5 246 22.5L287 46.5C289 48 288 48.5 286 48.4L223 47H220Z",
    frontLines: "M223 107.7H280C285 90 289 70 286.5 50",
    frontLamp: "M397 83C388 74 378 69 361 66C358 65.6 357.6 67 360 68.6C370 75 382 80 397.6 85Z",
    mirror: "M260 50C259 42 263 38.5 270 38.5H277C281 38.5 283 41 283 44V50Z",
    wheels: { rear: 85.5, front: 319, y: 104.6, tire: 27.4, rim: 19.5, arch: 31 },
    step: false,
  },
  suv: {
    roof: -22,
    sill: 99,
    glass: { y: -13, height: 37 },
    doorBottom: 93,
    handle: 36,
    rear: "M157-22H42C33-22 28-19 27-11L22 27L20 32V93C20 97 22 99 26 99H157Z",
    rearGlass:
      "M160-13H122C119-13 118-12 118-9V24H160ZM106-13H45C40-13 37.5-11 37-7L33.5 20C33 23 34 24 37 24H106C108 24 109 23 109 21V-10C109-12 108-13 106-13Z",
    rearLines: "M113.5-21V61.6M20 28H113M43.6 86A45 45 0 0 1 131.8 93.7H157",
    rearLamp: "M20 34H26V60H20Z",
    rearHandle: 119,
    front:
      "M223-22H240C245-22 248-20 250-15L268 27L350 29L353 24H361L364 30L376 32C382 33 385 36 385 42V72H396C399 72 400 74 400 77V90C400 96 397 99 391 99H223Z",
    frontGlass: "M220-13H237C240-13 241.5-12 242.5-9.5L255 21C256 23 255 24 253 24H220Z",
    frontLines: "M223 93.7H263V28M268 34H372M385 72.8H372M288.6 86A45 45 0 0 1 375.4 86",
    frontLamp: "M385 40H379C374 45 374 57 379 62H385Z",
    mirror: "M243 27V12C243 9 245 7 248 7H259C262 7 264 9 264 12V22C264 25 262 27 259 27Z",
    wheels: { rear: 87, front: 332, y: 98, tire: 34, rim: 21, arch: 39 },
    step: true,
  },
};

export type Body = keyof typeof shapes;
type Shape = (typeof shapes)[Body];

/** Roof, window, and door, straight from one side to the other. */
function Straight({
  shape,
  x,
  width,
  name,
}: {
  shape: Shape;
  x: number;
  width: number;
  name: string;
}) {
  const { roof, sill, glass, doorBottom, step } = shape;
  return (
    <g className={name}>
      <rect x={x} y={roof} width={width} height={sill - roof} />
      {step && <rect x={x} y="102" width={width} height="4" />}
      <rect x={x} width={width} {...glass} className="fill-paper" />
      <rect x={x} y={doorBottom} width={width} height="1.4" className="fill-paper" />
    </g>
  );
}

function Wheel({ x, wheels }: { x: number; wheels: Shape["wheels"] }) {
  const { y, tire, rim } = wheels;
  const spokes = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={tire} />
      <circle r={rim} className="fill-paper" />
      <g className="car-spokes">
        {spokes.map((turn) => (
          <path key={turn} transform={`rotate(${turn})`} d={`M-5 0L-3.6 ${-rim - 0.5}H3.6L5 0Z`} />
        ))}
        <circle r="6.5" />
        <circle r="2.2" className="fill-paper" />
      </g>
    </g>
  );
}

/**
 * A car whose length is its price. What it asks over the US price is a red piece in front of it.
 * What it asks under it is the blue nose of the US car, showing in front. The text beside it says
 * the same.
 */
export function StretchCar({
  body,
  gap,
  longest,
  apart,
  us,
}: {
  body: Body;
  gap: number;
  /** The biggest gap the page shows, so that every car is drawn at the same scale. */
  longest: number;
  /** "+$4,700", written beside the line where the US car ends. */
  apart?: string;
  /** "EE. UU." and "$16,800", beside the line where the US car ends. */
  us?: { name: string; price: string };
}) {
  const shape = shapes[body];
  const { roof, sill, glass, doorBottom, wheels, handle } = shape;
  const extra = (Math.max(gap, 0) / 100) * US_LENGTH;
  const missing = (Math.max(-gap, 0) / 100) * US_LENGTH;
  const lost = Math.min(missing, CAN_LOSE);
  const sizes = {
    "--extra": extra,
    "--lost": lost,
    "--straight": (2 * STRAIGHT - lost) / (2 * STRAIGHT),
    "--squeeze": (US_LENGTH - missing) / (US_LENGTH - lost),
  };
  const top = apart === undefined ? -24 : -70;
  // Past the line there is always room for the US price.
  const width = US_LENGTH * (1 + Math.max(longest, 26) / 100) + 4;
  const lines = { className: "stroke-paper", fill: "none", strokeWidth: 1.4 };
  return (
    <svg
      viewBox={`0 ${top} ${width} ${132 - top}`}
      // On a tablet it can't grow so tall that it covers the chart below it.
      className="car-scene block w-full lg:max-w-[max(24rem,(100vh-29rem)*1.4)] max-lg:max-w-[28rem] max-lg:shorter:max-w-[14rem] sm:max-lg:taller:max-w-[36rem]"
      fill="currentColor"
      aria-hidden="true"
      style={sizes as CSSProperties}
    >
      <g className="car">
        {/* Both are the front of the car, behind it: one goes further, and the other one stays. */}
        <g className={`car-more fill-more ${extra > 0 ? "" : "opacity-0"}`}>
          <rect
            x={CUT + STRAIGHT - 2}
            y={roof}
            width="100"
            height={sill - roof}
            className="car-extra"
          />
          <path d={shape.front} className="car-extra-front" />
        </g>
        <g className={`fill-less ${missing > 0 ? "" : "opacity-0"}`}>
          <rect x={CUT - STRAIGHT} y={roof} width={2 * STRAIGHT} height={sill - roof} />
          <path d={shape.front} />
        </g>
        <g className="car-body">
          <Straight shape={shape} x={CUT - STRAIGHT} width={STRAIGHT} name="car-rear-door" />
          <path d={shape.rear} />
          <path d={shape.rearGlass} className="fill-paper" />
          <path d={shape.rearLines} {...lines} />
          <path d={shape.rearLamp} className="fill-paper" />
          <rect
            x={shape.rearHandle}
            y={handle}
            width="14"
            height="4"
            rx="2"
            className="fill-paper"
          />
          {shape.step && (
            <>
              <rect y="24" width="16" height="66" rx="5" />
              <path d="M14 50H22V66H14ZM128 102H157V106H131Z" />
            </>
          )}
          <circle cx={wheels.rear} cy={wheels.y} r={wheels.arch} className="fill-paper" />
          <Wheel x={wheels.rear} wheels={wheels} />

          <Straight shape={shape} x={CUT} width={STRAIGHT} name="car-front-door" />

          <g className="car-front">
            <path d={shape.front} />
            <path d={shape.frontGlass} className="fill-paper" />
            <path d={shape.frontLines} {...lines} />
            <path d={shape.frontLamp} className="fill-paper" />
            <path d={shape.mirror} className="stroke-paper" strokeWidth="1.4" />
            {shape.step && <path d="M223 102H290L287 106H223Z" />}
            <circle cx={wheels.front} cy={wheels.y} r={wheels.arch} className="fill-paper" />
            <Wheel x={wheels.front} wheels={wheels} />
          </g>

          <g className="car-rear-pillar">
            <rect x={CUT - 5} y={glass.y - 1} width="5" height={glass.height + 2} />
            <rect
              x={CUT - 0.7}
              y={roof}
              width="1.4"
              height={doorBottom - roof}
              className="fill-paper"
            />
          </g>
          <g className="car-front-pillar">
            <rect x={CUT + 0.7} y={glass.y - 1} width="5" height={glass.height + 2} />
            <rect x={CUT + 7} y={handle} width="14" height="4" rx="2" className="fill-paper" />
          </g>
        </g>
      </g>
      {/* The pale line underneath keeps the dashes visible where the car covers them. */}
      <path d={`M400 ${top}V132`} className="stroke-paper" strokeWidth="2" />
      <path
        d={`M400 ${top}V132`}
        className="car-line stroke-ink"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      {us && (
        <text className="car-us">
          <tspan x="409" y={top + 24}>
            {us.name}
          </tspan>
          <tspan x="409" dy="1.1em">
            {us.price}
          </tspan>
        </text>
      )}
      {apart && (
        <text
          x="392"
          y={gap > 0 ? roof - 12 : roof + 14}
          textAnchor="end"
          className={`car-label ${gap > 0 ? "fill-more" : "fill-less"}`}
        >
          {apart}
        </text>
      )}
    </svg>
  );
}
