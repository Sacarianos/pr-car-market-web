import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { models, previews } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { MINI, MiniCar } from "./mini-car";

/** The pages to come without a picture. Each one becomes a link when it exists. */
const OTHERS = ["trend", "method", "about"] as const;

/** What dealers ask for one model, year by year: the older, the lower on the road. */
function PriceByYear({ step, className }: { step: number; className: string }) {
  const t = useTranslations("Next");
  const { dollars } = useFormats();
  const [{ body, years }] = models;
  const cars = years
    .flatMap(({ year, price }) =>
      price?.dealers.price ? [{ year, price: price.dealers.price, ads: price.dealers.ads }] : [],
    )
    .sort((a, b) => a.year - b.year);
  const prices = cars.map(({ price }) => price);
  const [lowest, highest] = [Math.min(...prices), Math.max(...prices)];
  const [top, bottom] = [46, 118];
  const spots = cars.map((car, at) => ({
    ...car,
    x: step * (at + 0.5),
    y: bottom - ((car.price - lowest) / (highest - lowest)) * (bottom - top),
  }));
  const road = spots.map(({ x, y }) => `${x} ${y}`).join("L");
  return (
    <svg
      viewBox={`0 0 ${step * cars.length} 165`}
      className={`w-full ${className}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d={`M${road}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M${road}`}
        fill="none"
        className="stroke-paper"
        strokeWidth="1.2"
        strokeDasharray="7 6"
      />
      {spots.map(({ year, price, ads, x, y }) => (
        <g key={year} textAnchor="middle">
          <g transform={`translate(${x - 25} ${y - 24}) scale(1.8)`}>
            <MiniCar body={body} x={0} y={0} />
          </g>
          <text x={x} y={y - 29} className="text-[14px] font-extrabold">
            {dollars(price)}
          </text>
          <text x={x} y="148" className="text-[13px] font-bold">
            {year}
          </text>
          <text x={x} y="161" className="fill-muted text-[10.5px]">
            {t("ads", { ads })}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** One car far under the usual price of the others. */
function Deal({ price, usual }: { price: string; usual: string }) {
  const parked = [0, 0, 2, 4, 3, 2];
  const [third, height] = [2 * MINI.width, 4 * MINI.height + 22];
  return (
    <svg
      viewBox={`0 0 ${3 * third} ${height + 1}`}
      className="block w-full"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x={third} width={2 * third} height={height} className="fill-white" />
      <text x={2 * third} y="13" textAnchor="middle" className="text-[9.5px] font-bold">
        {usual}
      </text>
      {parked.flatMap((count, column) =>
        Array.from({ length: count }, (_, row) => (
          <MiniCar
            // biome-ignore lint/suspicious/noArrayIndexKey: a parked car is its place
            key={`${column} ${row}`}
            body="car"
            x={column * MINI.width + 3}
            y={height - (row + 1) * MINI.height}
          />
        )),
      )}
      <g className="text-less">
        <g transform={`translate(5 ${height - 22}) scale(1.9)`}>
          <MiniCar body="car" x={0} y={0} />
        </g>
        <text x="5" y={height - 28} className="fill-less text-[14px] font-extrabold">
          {price}
        </text>
      </g>
      <path d={`M0 ${height}H${3 * third}`} className="stroke-ink" strokeWidth="2" />
    </svg>
  );
}

/** A picture and two lines. The wide one takes a whole row on a computer. */
function Preview({
  title,
  about,
  car,
  wide = false,
  children,
}: {
  title: string;
  about: string;
  /** The car in the picture: "Coquí 2021" */
  car?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      className={`flex flex-col gap-5 bg-paper p-5 text-ink sm:p-6 lg:p-8 ${wide ? "sm:col-span-2 lg:grid lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-12" : ""}`}
    >
      <div
        className={`flex flex-1 flex-col justify-center ${wide ? "lg:order-2" : ""}`}
        aria-hidden="true"
      >
        {car && <p className="mb-2 font-bold lg:text-lg">{car}</p>}
        {children}
      </div>
      <div>
        <h3
          className={`leading-none font-extrabold font-stretch-[78%] ${wide ? "text-3xl lg:text-5xl" : "text-3xl"}`}
        >
          {title}
        </h3>
        <p className={`mt-2 leading-snug text-pretty ${wide ? "lg:text-lg" : ""}`}>{about}</p>
      </div>
    </li>
  );
}

/** The pages that come next: a small picture of the big ones, and a line for the rest. */
export function Coming() {
  const t = useTranslations("Next");
  const { number, dollars } = useFormats();
  const { deal, check, budget, helper } = previews;
  const carOf = ({ model, year }: { model: string; year: number }) =>
    t("oneCar", { model, year: String(year) });
  return (
    <section className="gutter bg-ink py-16 text-paper lg:py-24">
      <h2 className="title">{t("title")}</h2>
      <p className="mt-4 text-lg leading-snug">{t("note")}</p>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:gap-6">
        <Preview
          title={t("car")}
          about={t("carAbout")}
          car={t("carByYear", { model: models[0].model })}
          wide
        >
          {/* On a phone the years are closer together, so that their letters are bigger. */}
          <PriceByYear step={64} className="sm:hidden" />
          <PriceByYear step={100} className="max-sm:hidden" />
        </Preview>
        <Preview title={t("deals")} about={t("dealsAbout")} car={carOf(deal)}>
          <Deal price={dollars(deal.price)} usual={t("usual")} />
        </Preview>
        <Preview title={t("check")} about={t("checkAbout")} car={carOf(check)}>
          <div className="flex items-center">
            <p className="figure bg-white py-3 pr-8 pl-3 text-[min(2.75rem,10vw)] lg:py-5 lg:pr-10 lg:pl-5 lg:text-5xl xl:text-7xl">
              {dollars(check.price)}
            </p>
            <p className="-ml-6 -rotate-6 bg-less px-[min(0.75rem,3vw)] py-1.5 text-[min(1.25rem,4.8vw)] font-extrabold whitespace-nowrap text-white font-stretch-[78%] lg:text-2xl xl:text-4xl">
              {t("checkGood")}
            </p>
          </div>
        </Preview>
        <Preview title={t("budget")} about={t("budgetAbout")}>
          <p className="figure text-[min(2.75rem,11vw)] xl:text-6xl">
            {t("budgetCar", { amount: dollars(budget.car) })}
          </p>
          <p className="mt-1">{t("budgetPay", { amount: dollars(budget.pay) })}</p>
          <ul className="mt-5 grid grid-cols-3 text-sm leading-tight">
            {budget.cars.map((car) => (
              <li key={`${car.model} ${car.year}`}>
                <svg
                  viewBox={`0 0 ${MINI.car} ${MINI.height}`}
                  className="block w-4/5 max-w-32"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <MiniCar body="car" x={0} y={1} />
                </svg>
                <p className="border-ink border-t-2 pt-1.5">{carOf(car)}</p>
              </li>
            ))}
          </ul>
        </Preview>
        <Preview title={t("helper")} about={t("helperAbout")}>
          <div className="flex w-full flex-col gap-2 leading-snug lg:text-xl">
            <p className="self-end bg-ink px-4 py-2 text-paper">{t("helperAsk")}</p>
            <p className="self-start bg-white px-4 py-2">
              {t("helperAnswer", {
                model: helper.model,
                year: String(helper.year),
                ads: number(helper.ads),
              })}
            </p>
          </div>
        </Preview>
      </ul>
      <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {OTHERS.map((page) => (
          <li key={page}>
            <h3 className="font-bold">{t(page)}</h3>
            <p className="mt-0.5 leading-snug text-pretty text-paper/80">{t(`${page}About`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
