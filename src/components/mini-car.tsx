import { useLocale } from "next-intl";
import { type Body, shapes } from "./stretch-car";

/** The small car every other chart is made of. "width" is the car and the room after it. */
export const MINI = { width: 34, car: 28, height: 12 };

/** Where each drawing starts and how long it is, so that every car starts right at its "x". */
const FRAMES = {
  car: "1 -24 400 156",
  suv: "20 -24 380 156",
  pickup: "0 -24 400 156",
  van: "0 -24 400 156",
};

/** Goes on the page once. Every small car is a copy of one of these drawings. */
export function MiniCarDrawings() {
  const locale = useLocale();
  return (
    <svg className="absolute size-0" aria-hidden="true">
      {(Object.keys(shapes) as Body[]).map((body) => {
        const { cut, rear, front, rearGlass, frontGlass, roof, sill, glass, wheels } = shapes[body];
        return (
          <symbol
            key={body}
            id={`mini-${locale}-${body}`}
            viewBox={FRAMES[body]}
            preserveAspectRatio="xMinYMax"
          >
            <path d={`${rear}${front}`} />
            <rect x={cut - 35} y={roof} width="70" height={sill - roof} />
            <g className="mini-glass">
              <path d={`${rearGlass}${frontGlass}`} />
              <rect x={cut - 33} width="29" {...glass} />
              <rect x={cut + 4} width="29" {...glass} />
              <circle cx={wheels.rear} cy={wheels.y} r={wheels.arch + 4} />
              <circle cx={wheels.front} cy={wheels.y} r={wheels.arch + 4} />
            </g>
            <circle cx={wheels.rear} cy={wheels.y} r={wheels.tire} />
            <circle cx={wheels.front} cy={wheels.y} r={wheels.tire} />
          </symbol>
        );
      })}
    </svg>
  );
}

export function MiniCar({ body, x, y }: { body: Body; x: number; y: number }) {
  return (
    <use
      href={`#mini-${useLocale()}-${body}`}
      x={x}
      y={y}
      width={MINI.car}
      height={MINI.height - 1}
    />
  );
}
