import { type ReactNode, useId } from "react";
import type { Body } from "./stretch-car";

/** Where the roof starts, and how round it is. An SUV and a pickup stand straighter. */
type Front = { roof: number; arch: number; bow: number; round: number };

/** In a drawing of 1000 by 500. On a phone the glass needs all the width, so there are no mirrors. */
const FRONTS: Record<"narrow" | "wide", { ground: number } & Record<Body, Front>> = {
  narrow: {
    ground: 24,
    car: { roof: 88, arch: 24, bow: 26, round: 44 },
    suv: { roof: 56, arch: 10, bow: 12, round: 30 },
    pickup: { roof: 56, arch: 10, bow: 12, round: 30 },
    van: { roof: 70, arch: 18, bow: 20, round: 40 },
  },
  wide: {
    ground: 92,
    car: { roof: 186, arch: 26, bow: 30, round: 46 },
    suv: { roof: 140, arch: 12, bow: 14, round: 30 },
    pickup: { roof: 140, arch: 12, bow: 14, round: 30 },
    van: { roof: 160, arch: 20, bow: 22, round: 40 },
  },
};

const PILLAR = 24;
const GLASS = { top: 46, bottom: 446 };

/** A shape that is the same on both sides, with round corners on top. */
function both(ground: number, top: number, y: { top: number; bottom: number }, front: Front) {
  const { arch, bow, round } = front;
  const side = top + ((ground - top) * round) / (y.bottom - y.top);
  const x = top + round;
  return (
    `M${ground} ${y.bottom}L${side} ${y.top + round}Q${top} ${y.top} ${x} ${y.top - 4}` +
    `Q500 ${y.top - arch} ${1000 - x} ${y.top - 4}` +
    `Q${1000 - top} ${y.top} ${1000 - side} ${y.top + round}` +
    `L${1000 - ground} ${y.bottom}Q500 ${y.bottom + bow} ${ground} ${y.bottom}Z`
  );
}

function CarFront({ body, screen }: { body: Body; screen: "narrow" | "wide" }) {
  // Next.js keeps the page in the other language alive, so each glass needs its own name.
  const id = useId();
  const { ground, [body]: front } = FRONTS[screen];
  const glass = both(ground + PILLAR + 18, front.roof + PILLAR, GLASS, front);
  const mirror = `M${ground + 26} 402L${ground - 8} 388C${ground - 60} 398 ${ground - 92} 388 ${ground - 92} 356C${ground - 92} 322 ${ground - 74} 312 ${ground - 44} 312C${ground - 10} 312 ${ground + 2} 326 ${ground + 4} 366L${ground + 34} 378Z`;
  return (
    <svg
      viewBox="0 0 1000 500"
      preserveAspectRatio="none"
      className={`absolute inset-0 size-full overflow-visible ${screen === "wide" ? "max-sm:hidden" : "sm:hidden"}`}
      aria-hidden="true"
    >
      <g className="fill-ink">
        <path d={both(ground, front.roof, { top: 22, bottom: 500 }, front)} />
        {/* The fenders go down from the glass to both sides of the screen. */}
        <path
          d={`M${ground + 40} 420C${ground - 10} 462 ${ground - 60} 476 -600 501H1600C${1060 - ground} 476 ${1010 - ground} 462 ${960 - ground} 420Z`}
        />
        {screen === "wide" && (
          <>
            <path d={mirror} />
            <path d={mirror} transform="matrix(-1 0 0 1 1000 0)" />
          </>
        )}
      </g>
      <path d={glass} className="fill-[#123842]" />
      <clipPath id={id}>
        <path d={glass} />
      </clipPath>
      <g clipPath={`url(#${id})`} className="fill-[#0d2b33]">
        <rect x="262" y="300" width="140" height="210" rx="44" />
        <rect x="598" y="300" width="140" height="210" rx="44" />
        <path d="M250 520L420 10H500L330 520Z" className="fill-white/7" />
        <path d="M366 520L536 10H562L392 520Z" className="fill-white/5" />
        <rect x="444" y="14" width="112" height="42" rx="13" className="fill-[#0a1f26]" />
        <path
          d="M400 470L172 436M836 470L608 436"
          className="stroke-[#081a20]"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * The front of a car at a car lot. What is painted on its glass goes inside. The drawing takes the
 * size of the words, so it fits any screen and any size of letters.
 */
export function Windshield({ body, children }: { body: Body; children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[75rem]">
      <CarFront body={body} screen="narrow" />
      <CarFront body={body} screen="wide" />
      <div
        data-testid="windshield"
        className="glass-text relative mx-auto flex flex-col items-center justify-center text-center"
      >
        {children}
      </div>
    </div>
  );
}
