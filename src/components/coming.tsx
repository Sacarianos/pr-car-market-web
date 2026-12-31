import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { models, previews, updated } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { MINI, MiniCar } from "./mini-car";

/** The pages to come without a picture. Each one becomes a link when it exists. */
const OTHERS = ["trend", "method", "about"] as const;

/** The middle price of the dealers for one model, by year: a road on pillars that start at $0. */
function PriceByYear() {
  const t = useTranslations("Next");
  const { dollars } = useFormats();
  const [{ body, years }] = models;
  const cars = years
    .flatMap(({ year, price }) =>
      price?.dealers.price ? [{ year, price: price.dealers.price, ads: price.dealers.ads }] : [],
    )
    .sort((a, b) => a.year - b.year);
  const highest = Math.max(...cars.map(({ price }) => price));
  const [step, flat, ground, tallest] = [100, 58, 160, 108];
  const [width, size] = [step * cars.length, 1.8];
  const spots = cars.map((car, at) => ({
    ...car,
    x: step * (at + 0.5),
    y: ground - (car.price / highest) * tallest,
  }));
  // Flat under each car, and a ramp up to the next one.
  const road = spots.map(({ x, y }) => `${x - flat / 2} ${y}H${x + flat / 2}`).join("L");
  return (
    <div data-testid="by-year">
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${ground}`}
          className="block w-full"
          fill="currentColor"
          aria-hidden="true"
        >
          {spots.map(({ year, x, y }) => (
            <g key={year}>
              <path
                d={`M${x - 7} ${y}h14l-3 9V${ground}h-8V${y + 9}z`}
                className="fill-[#7f8ca3]"
              />
              <g
                transform={`translate(${x - (MINI.car * size) / 2} ${y - 4 - 11 * size}) scale(${size})`}
              >
                <MiniCar body={body} x={0} y={0} />
              </g>
            </g>
          ))}
          <path d={`M${road}`} fill="none" stroke="currentColor" strokeWidth="8" />
          <path
            d={`M${road}`}
            fill="none"
            className="stroke-paper"
            strokeWidth="1.2"
            strokeDasharray="7 6"
          />
        </svg>
        {spots.map(({ year, price, x, y }, at) => (
          <b
            key={year}
            className={`${at % 2 ? "max-[25rem]:hidden" : ""} figure absolute -translate-x-1/2 -translate-y-full text-[0.9375rem] sm:text-xl`}
            style={{ left: `${(x / width) * 100}%`, top: `${((y - 27) / ground) * 100}%` }}
          >
            {dollars(price)}
          </b>
        ))}
      </div>
      <div className="grid grid-flow-col auto-cols-fr border-ink border-t-2 pt-1.5 text-center text-xs leading-tight font-stretch-[85%] sm:text-sm sm:font-stretch-[100%]">
        {/* A narrow phone has room for every other year. */}
        {spots.map(({ year, ads }, at) => (
          <p key={year} className={at % 2 ? "max-[25rem]:invisible" : ""}>
            <b className="block text-sm font-bold sm:text-base">{year}</b>
            {t("ads", { ads })}
          </p>
        ))}
      </div>
    </div>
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
  usual,
  soon,
  wide = false,
  children,
}: {
  title: string;
  about: string;
  /** The car in the picture: "Coquí 2021" */
  car?: string;
  /** Its usual price, how many ads, all in one line. */
  usual?: string;
  /** "Pronto" */
  soon: string;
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
        {car && <p className="font-bold lg:text-lg">{car}</p>}
        {usual && <p className="text-sm">{usual}</p>}
        {car && <div className="h-3" />}
        {children}
      </div>
      <div>
        <h3
          className={`leading-none font-extrabold font-stretch-[78%] ${wide ? "text-3xl lg:text-5xl" : "text-3xl"}`}
        >
          {title}{" "}
          <span className="ml-1 inline-block border border-current px-1.5 py-0.5 align-middle text-sm font-bold font-stretch-[100%]">
            {soon}
          </span>
        </h3>
        <p className={`mt-2 leading-snug text-pretty ${wide ? "lg:text-lg" : ""}`}>{about}</p>
      </div>
    </li>
  );
}

/** The pages that come next: a small picture of the big ones, and a line for the rest. */
export function Coming() {
  const t = useTranslations("Next");
  const { number, dollars, day } = useFormats();
  const { deal, check, budget, helper } = previews;
  const carOf = ({ model, year }: { model: string; year: number }) =>
    t("oneCar", { model, year: String(year) });
  const usualOf = ({ model, year }: { model: string; year: number }) => {
    const found = models.find((one) => one.model === model)?.years.find((one) => one.year === year);
    if (!found?.price) return;
    const [low, high] = [dollars(found.price.low), dollars(found.price.high)];
    return t("usualPrice", { low, high, ads: found.ads });
  };
  return (
    <section className="gutter on-ink bg-ink py-16 text-paper lg:py-24">
      <h2 className="title">{t("title")}</h2>
      <p className="mt-4 text-lg leading-snug">{t("note", { date: day(updated.here, "long") })}</p>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:gap-6">
        <Preview
          title={t("car")}
          soon={t("soon")}
          about={t("carAbout")}
          car={t("carByYear", { model: models[0].model })}
          wide
        >
          <PriceByYear />
        </Preview>
        <Preview
          title={t("deals")}
          soon={t("soon")}
          about={t("dealsAbout")}
          car={carOf(deal)}
          usual={usualOf(deal)}
        >
          <Deal price={dollars(deal.price)} usual={t("usual")} />
        </Preview>
        <Preview
          title={t("check")}
          soon={t("soon")}
          about={t("checkAbout")}
          car={carOf(check)}
          usual={usualOf(check)}
        >
          <div className="flex items-center">
            <p className="figure bg-white py-3 pr-8 pl-3 text-[min(2.75rem,10vw)] lg:py-5 lg:pr-10 lg:pl-5 lg:text-5xl xl:text-7xl">
              {dollars(check.price)}
            </p>
            <p className="-ml-6 -rotate-6 bg-less px-[min(0.75rem,3vw)] py-1.5 text-[min(1.25rem,4.8vw)] font-extrabold whitespace-nowrap text-white font-stretch-[78%] lg:text-2xl xl:text-4xl">
              {t("checkGood")}
            </p>
          </div>
        </Preview>
        <Preview title={t("budget")} soon={t("soon")} about={t("budgetAbout")}>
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
        <Preview title={t("helper")} soon={t("soon")} about={t("helperAbout")}>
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
      <a href={`#model-${useLocale()}`} className="title mt-16 inline-block lg:mt-24">
        <span className="underline decoration-[0.09em] decoration-more underline-offset-[0.12em]">
          {t("again")}
        </span>{" "}
        <svg viewBox="0 0 20 24" aria-hidden="true" className="inline-block h-[0.6em]">
          <path d="M10 22V4M2 11l8-8 8 8" fill="none" stroke="currentColor" strokeWidth="4" />
        </svg>
      </a>
    </section>
  );
}
