import { type Body, shapes } from "./stretch-car";

/** The small car every other chart is made of. Its size, with a little room behind it. */
export const MINI = { width: 34, car: 30, height: 12 };

/** Goes on the page once. Every small car is a copy of one of these two drawings. */
export function MiniCarDrawings() {
  return (
    <svg className="absolute size-0" aria-hidden="true">
      {(Object.keys(shapes) as Body[]).map((body) => {
        const { rear, front, rearGlass, frontGlass, roof, sill, glass, wheels } = shapes[body];
        return (
          <symbol key={body} id={`mini-${body}`} viewBox="0 -24 400 156">
            <path d={`${rear}${front}M155 ${roof}H225V${sill}H155Z`} />
            <g className="mini-glass">
              <path d={`${rearGlass}${frontGlass}`} />
              <rect x="157" width="29" {...glass} />
              <rect x="194" width="29" {...glass} />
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
  return <use href={`#mini-${body}`} x={x} y={y} width={MINI.car} height={MINI.height - 1} />;
}
