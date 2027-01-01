import type { CSSProperties } from "react";

/** The US price is always this long, so a car that asks 28% more is drawn 28% longer. */
const US_LENGTH = 400;

/**
 * Each car has its "cut" between its two doors. On both sides of it, the roof, the windows, and the
 * doors are straight, so that part can get longer or shorter and the slopes at both ends keep their
 * shape.
 */
const STRAIGHT = 34;
/** The straight part can lose this much before the whole car has to be squeezed. */
const CAN_LOSE = 52;

/**
 * Drawn from the real measurements: a Toyota Corolla sedan (4,630 mm long, 2,700 between the
 * wheels) and a four-door Ford Bronco (4,810 and 2,949). The pickup is a Toyota Tacoma with four
 * doors and the short bed, and the van a Dodge Grand Caravan, both measured on a photo of their
 * side. The ground is at 132.
 */
export const shapes = {
  car: {
    cut: 190,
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
    cut: 190,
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
  pickup: {
    cut: 212,
    roof: 2,
    sill: 100,
    glass: { y: 10.5, height: 29 },
    doorBottom: 96,
    handle: 50,
    rear: "M180 2H151C145 2 142 3.5 141 6.5L131 36.5H6C4 36.5 3.2 37.5 3.2 40V70H1.5C.5 70 0 70.5 0 72V90C0 92 1 93 3 93H21L25 91H66L70 100H180Z",
    rearGlass:
      "M182 10.5H164C160 10.5 158 12 157.5 15L156 30C156 33.5 158 35.5 162 36.5L174 39.5H182Z",
    rearLines:
      "M140 37V99M153 10C149.5 24 148 40 147.5 96.7H180M0 70H17V92.5M56.6 93A39.5 39.5 0 0 1 132.4 93",
    rearLamp: "M6 41.5L16 43C17.5 50 17 58 15 65.5L6 64.5Z",
    rearHandle: 153,
    front:
      "M244 2C254 3 261 8 270 17L283 29.5C288 34 292 37.5 297 39C318 37 346 40 371 44.5C384 47 391.5 51 393.5 58L395 84L400 88V92C400 97 396 101 390 101H369L366 100H244Z",
    frontGlass: "M241 10.5H243C252 11.5 258 15.5 264 22L277 36C278.5 38 278 39.5 275.5 39.5H241Z",
    frontLines:
      "M244 96.7H294V42M298.1 93A39.5 39.5 0 0 1 373.9 93M371 84H395M300 43C325 42 350 44 366 48",
    frontLamp: "M364 52.5L388 54.5C390.5 58 390.5 62 389 65.5L379 63.5C373 60.5 368 57 364 52.5Z",
    mirror: "M269 41V33C269 30 271 28 274 28H281C285 28 287 31 287 34V41Z",
    wheels: { rear: 94.5, front: 336, y: 104, tire: 28, rim: 17.5, arch: 33.5 },
    step: false,
  },
  van: {
    cut: 211,
    roof: -8,
    sill: 113,
    glass: { y: -1, height: 42 },
    doorBottom: 106,
    handle: 56,
    rear: "M180-8C148-10 106-10.5 80-9.5C66-8.5 56-7 48-2.5C40 3 34 11 28 18L13 36C9.5 41 8.8 46 9.2 52L11 70.5C4 71.5 0 75 0 82C.5 90 3 96 10 100C24 102.5 38 104 49 105L58 113H180Z",
    rearGlass:
      "M182-1C166-2.5 150-3 134.5-3C132 10 130 24 129.5 37.5L182 41ZM128-3.5C112-4 96-4 82-3.5C70-2.5 61 0 54 5C47 10 41 17 37 24C35.5 27 36.5 28.8 39 29.3L123.5 36.5C124 22 125.5 9 128-3.5Z",
    rearLines: "M131.5-9C129 8 126 24 126.5 40C127 62 130 84 136 106.7H180M11 70.5H51",
    rearLamp:
      "M16.5 37L28 38.5C31 39 31.5 42 30.5 45C28.5 50 24 55 18 58.5L12.5 60.8C11.5 52 12 43 16.5 37Z",
    rearHandle: 190,
    front:
      "M243-8C254-6.5 262-2 272 4L290 16C302 24 314 33 328 41C344 43.5 360 49 374 56C385 62 392 70 395.5 82L399.5 85.5V100C399 108 396 112.5 389 113H243Z",
    frontGlass: "M240-1H242C251 0 258 4 265 9.5L289 27V43.5L240 41Z",
    frontLines: "M243 106.7H294C300 92 303.5 74 301 46M370 84.5H399",
    frontLamp:
      "M371 65.5C377 64 382 64.5 384.5 67C387.5 70.5 389.5 74 390 78.5C385 79 379.5 78.5 377 77C374 74 372 70 371 65.5Z",
    mirror: "M288 45V33C288 29 290 27 294 27H298C302 27 304 30 304 34V45Z",
    wheels: { rear: 82, front: 339, y: 104, tire: 28, rim: 19, arch: 33 },
    step: false,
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
  const { cut, roof, sill, glass, doorBottom, wheels, handle } = shape;
  // On a minivan both handles are next to the cut, so the rear one moves with it.
  const handleMoves = shape.rearHandle > cut - STRAIGHT;
  const rearHandle = (
    <rect x={shape.rearHandle} y={handle} width="14" height="4" rx="2" className="fill-paper" />
  );
  const extra = (Math.max(gap, 0) / 100) * US_LENGTH;
  const missing = (Math.max(-gap, 0) / 100) * US_LENGTH;
  const lost = Math.min(missing, CAN_LOSE);
  const sizes = {
    "--cut": `${cut}px`,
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
            x={cut + STRAIGHT - 2}
            y={roof}
            width="100"
            height={sill - roof}
            className="car-extra"
          />
          <path d={shape.front} className="car-extra-front" />
        </g>
        <g className={`fill-less ${missing > 0 ? "" : "opacity-0"}`}>
          <rect x={cut - STRAIGHT} y={roof} width={2 * STRAIGHT} height={sill - roof} />
          <path d={shape.front} />
        </g>
        <g className="car-body">
          <Straight shape={shape} x={cut - STRAIGHT} width={STRAIGHT} name="car-rear-door" />
          <path d={shape.rear} />
          <path d={shape.rearGlass} className="fill-paper" />
          <path d={shape.rearLines} {...lines} />
          <path d={shape.rearLamp} className="fill-paper" />
          {!handleMoves && rearHandle}
          {shape.step && (
            <>
              <rect y="24" width="16" height="66" rx="5" />
              <path d="M14 50H22V66H14ZM128 102H157V106H131Z" />
            </>
          )}
          <circle cx={wheels.rear} cy={wheels.y} r={wheels.arch} className="fill-paper" />
          <Wheel x={wheels.rear} wheels={wheels} />

          <Straight shape={shape} x={cut} width={STRAIGHT} name="car-front-door" />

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
            <rect x={cut - 5} y={glass.y - 1} width="5" height={glass.height + 2} />
            {handleMoves && rearHandle}
            <rect
              x={cut - 0.7}
              y={roof}
              width="1.4"
              height={doorBottom - roof}
              className="fill-paper"
            />
          </g>
          <g className="car-front-pillar">
            <rect x={cut + 0.7} y={glass.y - 1} width="5" height={glass.height + 2} />
            <rect x={cut + 7} y={handle} width="14" height="4" rx="2" className="fill-paper" />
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
