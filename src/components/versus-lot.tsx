import { useTranslations } from "next-intl";
import type { Ranked } from "@/data/types";
import { nameOf } from "@/lib/name";
import { MINI, MiniCar } from "./mini-car";

/** How many points of percent are in one column. */
const STEP = 3;
/** Under every second column there is its percent. */
const EVERY = 2 * STEP;

const colorOf = (gap: number) => (gap > 0 ? "text-more" : gap < 0 ? "text-less" : "text-ink");

/** Every model parked by its difference with the US price: cheaper here at the left, pricier at the right. */
export function VersusLot({ compared }: { compared: Ranked[] }) {
  const t = useTranslations("Versus");
  const gap = useTranslations("Gap");
  const placeOf = (one: Ranked) => Math.floor(one.gap / STEP);
  const places = compared.map(placeOf);
  const first = Math.min(-1, ...places);
  const columns = Math.max(0, ...places) - first + 1;
  const inColumn = Array.from({ length: columns }, (_, at) =>
    compared.filter((one) => placeOf(one) === first + at),
  );
  const rows = Math.max(...inColumn.map((cars) => cars.length));
  const edges = Array.from({ length: columns + 1 }, (_, at) => (first + at) * STEP);
  const leftOf = (percent: number) => `${((percent / STEP - first) / columns) * 100}%`;
  return (
    <figure className="lot-by-gap">
      <figcaption className="text-sm font-bold">{t("lot")}</figcaption>
      <div className="relative mt-3" aria-hidden="true">
        <svg
          viewBox={`0 0 ${columns * MINI.width} ${rows * (MINI.height + 2)}`}
          className="block w-full"
          fill="currentColor"
          aria-hidden="true"
        >
          {inColumn.map((cars, column) =>
            cars.map((one, row) => (
              <g key={nameOf(one)} className={colorOf(one.gap)}>
                <MiniCar
                  body={one.body}
                  x={column * MINI.width + (MINI.width - MINI.car) / 2}
                  y={(rows - row) * (MINI.height + 2) - MINI.height + 1}
                />
              </g>
            )),
          )}
        </svg>
        <div className="relative h-7 border-ink border-t-4">
          {edges
            .filter((edge) => edge % EVERY === 0)
            .map((edge) => (
              <span key={edge} className="lot-edge" style={{ left: leftOf(edge) }}>
                {edge > 0 ? "+" : edge < 0 ? "−" : ""}
                {Math.abs(edge)}%
              </span>
            ))}
        </div>
        <span className="lot-us" style={{ left: leftOf(0) }} />
      </div>
      <p className="mt-1 flex justify-between gap-4 text-sm font-bold" aria-hidden="true">
        <span>← {gap("cheaper")}</span>
        <span>{gap("pricier")} →</span>
      </p>
    </figure>
  );
}
