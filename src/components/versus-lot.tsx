import { useTranslations } from "next-intl";
import { FEW_HERE, type Ranked } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { MINI, MiniCar } from "./mini-car";
import { Unbroken } from "./unbroken";

/** How many points of percent are in one column. */
const STEP = 3;

const colorOf = (gap: number) => (gap > 0 ? "text-more" : gap < 0 ? "text-less" : "text-ink");

/** "+13%" */
export const signed = (gap: number) => `${gap > 0 ? "+" : gap < 0 ? "−" : ""}${Math.abs(gap)}%`;

/** The car at one end of the picture. */
function End(one: Ranked) {
  const t = useTranslations("Versus");
  return (
    <>
      <Link
        href={{ pathname: "/carro/[car]", params: { car: slugOf(nameOf(one)) } }}
        prefetch={false}
        className="inline-block py-2 text-lg leading-tight font-bold underline decoration-1 underline-offset-4 hover:decoration-2"
      >
        <Unbroken>{nameOf(one)}</Unbroken>
      </Link>
      <p>{t("end", { percent: signed(one.gap), ads: one.ads.here })}</p>
      {one.ads.here < FEW_HERE && <p className="font-semibold text-balance">{t("few")}</p>}
      {one.noDriveAds && (
        <p className="font-semibold text-balance">{t("drive", { ads: one.noDriveAds })}</p>
      )}
    </>
  );
}

/** Every model parked by its difference with the US price: cheaper here at the left, pricier at the right. */
export function VersusLot({ compared }: { compared: Ranked[] }) {
  const t = useTranslations("Versus");
  const gap = useTranslations("Gap");
  const [priciest, cheapest] = [compared[0], compared[compared.length - 1]];
  const placeOf = (one: Ranked) => Math.floor(one.gap / STEP);
  const places = compared.map(placeOf);
  const first = Math.min(-1, ...places);
  const columns = Math.max(0, ...places) - first + 1;
  const inColumn = Array.from({ length: columns }, (_, at) =>
    compared.filter((one) => placeOf(one) === first + at),
  );
  const rows = Math.max(...inColumn.map((cars) => cars.length));
  const edges = Array.from({ length: columns + 1 }, (_, at) => (first + at) * STEP);
  // A percent under every second column, or fewer when there are many columns. Zero always has its own.
  const every = 2 * STEP * Math.ceil(columns / 8);
  const leftOf = (percent: number) => `${((percent / STEP - first) / columns) * 100}%`;
  return (
    <figure className="lot-by-gap">
      <figcaption className="text-sm font-bold text-balance">{t("lot")}</figcaption>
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
                <title>{`${nameOf(one)}, ${signed(one.gap)}`}</title>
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
            .filter((edge) => edge % every === 0)
            .map((edge) => (
              <span
                key={edge}
                className={`lot-edge ${edge === edges[0] ? "lot-first" : edge === edges[columns] ? "lot-last" : ""}`}
                style={{ left: leftOf(edge) }}
              >
                {signed(edge)}
              </span>
            ))}
        </div>
        <span className="lot-us" style={{ left: leftOf(0) }} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-6 text-sm leading-snug">
        <div>
          <p className="font-bold">
            <span aria-hidden="true">← </span>
            {gap("cheaper")}
          </p>
          {cheapest.gap < 0 && <End {...cheapest} />}
        </div>
        <div className="text-right">
          <p className="font-bold">
            {gap("pricier")}
            <span aria-hidden="true"> →</span>
          </p>
          {priciest.gap > 0 && <End {...priciest} />}
        </div>
      </div>
    </figure>
  );
}
