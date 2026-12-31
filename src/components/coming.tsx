import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { models, previews, updated } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { slugOf } from "@/lib/slug";
import { startYear } from "@/lib/start";
import { MINI, MiniCar } from "./mini-car";
import { SendShown } from "./send-shown";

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

function OneCar({ className }: { className: string }) {
  return (
    <svg
      viewBox={`0 0 ${MINI.car} ${MINI.height}`}
      className={`block ${className}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <MiniCar body="car" x={0} y={1} />
    </svg>
  );
}

/** One car far to the left of the usual price. Every price is at its place on the line. */
function Deal({ price, low, high }: { price: number; low: number; high: number }) {
  const t = useTranslations("Next");
  const { dollars } = useFormats();
  const [width, height, car] = [340, 104, 2.9];
  // From half a car before the cheap one, to the end of the usual price.
  const half = (MINI.car * car) / 2;
  const placeOf = (amount: number) =>
    half + ((amount - price) / (high - price)) * (width - half - 38);
  const [from, to] = [placeOf(low), placeOf(high)];
  return (
    <svg
      viewBox={`0 0 ${width} ${height + 26}`}
      className="block w-full"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x={from} width={to - from} height={height} className="fill-white" />
      <text
        x={(from + to) / 2}
        y={height / 2 + 6}
        textAnchor="middle"
        className="text-[18px] font-bold"
      >
        {t("usual")}
      </text>
      <g className="text-less">
        <g transform={`translate(0 ${height - 11.5 * car}) scale(${car})`}>
          <MiniCar body="car" x={0} y={0} />
        </g>
        <text y={height - 12 * car - 8} className="fill-less text-[30px] font-extrabold">
          {dollars(price)}
        </text>
      </g>
      <path d={`M0 ${height}H${width}`} className="stroke-ink" strokeWidth="3" />
      {[low, high].map((amount) => (
        <text
          key={amount}
          x={placeOf(amount)}
          y={height + 21}
          textAnchor="middle"
          className="text-[17px] font-bold"
        >
          {dollars(amount)}
        </text>
      ))}
    </svg>
  );
}

/** A picture and two lines. The first one takes a whole row on a computer. */
function Preview({
  title,
  soon,
  about,
  car,
  usual,
  short,
  wide = false,
  children,
}: {
  title: string;
  /** "Pronto" */
  soon: string;
  about: string;
  /** The car in the picture: "Coquí 2021" */
  car?: string;
  /** Its usual price, how many ads, all in one line. */
  usual?: string;
  /** On a phone, this small picture beside the text takes the place of the big one. */
  short?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      className={`bg-paper p-5 text-ink sm:p-6 lg:p-8 ${short ? "grid grid-cols-[6.5rem_minmax(0,1fr)] max-[22rem]:grid-cols-1 items-center gap-5 sm:flex sm:flex-col sm:items-stretch" : "flex flex-col gap-5"} ${wide ? "sm:col-span-2 lg:grid lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-12" : ""}`}
    >
      {short && (
        <div className="sm:hidden" aria-hidden="true">
          {short}
        </div>
      )}
      <div
        className={`flex-1 ${short ? "max-sm:hidden" : ""} ${wide ? "lg:order-2" : ""}`}
        aria-hidden="true"
      >
        {car && <p className="font-bold lg:text-lg">{car}</p>}
        {usual && <p className="text-sm">{usual}</p>}
        {car && <div className="h-3 lg:h-5" />}
        {children}
      </div>
      <div>
        <h3
          className={`leading-none font-extrabold font-stretch-[78%] ${wide ? "text-3xl lg:text-5xl" : short ? "text-[min(1.5rem,6.8vw)] sm:text-3xl" : "text-3xl"}`}
        >
          {title}{" "}
          <span className="ml-1 inline-block border border-current px-1.5 py-0.5 align-middle text-xs font-bold font-stretch-[100%]">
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
  const { dollars, day } = useFormats();
  const { deal, check, budget, helper } = previews;
  const locale = useLocale();
  const search = useTranslations("Search");
  const carOf = ({ model, year }: { model: string; year: number }) =>
    t("oneCar", { model, year: String(year) });
  /** The same numbers as in the search. */
  const foundOf = ({ model, year }: { model: string; year: number }) => {
    const found = models.find((one) => one.model === model)?.years.find((one) => one.year === year);
    return { ads: found?.ads ?? 0, price: found?.price };
  };
  const usualOf = (car: { model: string; year: number }) => {
    const { ads, price } = foundOf(car);
    return price && t("usualPrice", { low: dollars(price.low), high: dollars(price.high), ads });
  };
  const usualDeal = foundOf(deal).price;
  const suggested = foundOf(helper);
  const perMonth = t("budgetCar", { amount: dollars(budget.car) });
  return (
    <section className="gutter on-ink bg-ink py-14 text-paper lg:py-24">
      <h2 id={`next-${locale}`} className="title">
        {t("title")}
      </h2>
      <p className="mt-4 text-lg leading-snug">{t("note", { date: day(updated.here, "long") })}</p>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4 lg:gap-6">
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
          title={t("check")}
          soon={t("soon")}
          about={t("checkAbout")}
          car={carOf(check)}
          usual={usualOf(check)}
        >
          <div className="@container">
            <p className="figure w-fit bg-white px-[5cqi] pt-[4cqi] pb-[7cqi] text-[21cqi]">
              {dollars(check.price)}
            </p>
            <p className="-mt-[6cqi] -rotate-4 relative ml-auto w-fit bg-less px-[3.5cqi] py-[1.5cqi] text-[10cqi] leading-none font-extrabold whitespace-nowrap text-white font-stretch-[78%]">
              {t("checkGood")}
            </p>
          </div>
        </Preview>
        <Preview
          title={t("deals")}
          soon={t("soon")}
          about={t("dealsAbout")}
          car={carOf(deal)}
          usual={usualOf(deal)}
          short={
            <div>
              <p className="text-xs font-bold">{carOf(deal)}</p>
              <p className="figure text-[1.75rem] text-less">{dollars(deal.price)}</p>
              <OneCar className="mt-1 w-full max-w-28 text-less border-ink border-b-2" />
            </div>
          }
        >
          {usualDeal && <Deal price={deal.price} low={usualDeal.low} high={usualDeal.high} />}
        </Preview>
        <Preview
          title={t("budget")}
          soon={t("soon")}
          about={t("budgetAbout")}
          short={
            <>
              <p className="figure text-[1.75rem]">{perMonth}</p>
              <p className="mt-1 text-xs leading-tight">
                {t("budgetShort", { amount: dollars(budget.pay) })}
              </p>
            </>
          }
        >
          <p className="figure text-[min(2.75rem,11vw)] xl:text-7xl">{perMonth}</p>
          <p className="mt-1 lg:text-lg">
            {t("budgetPay", { months: budget.months, amount: dollars(budget.pay) })}
          </p>
          <ul className="mt-5 grid grid-cols-3 text-sm leading-tight lg:mt-8">
            {budget.cars.map((car) => {
              const dealers = foundOf(car).price?.dealers;
              return (
                <li key={`${car.model} ${car.year}`}>
                  <OneCar className="w-4/5 max-w-32" />
                  <p className="border-ink border-t-2 pt-1.5">{carOf(car)}</p>
                  {dealers?.price && (
                    <>
                      <p className="figure my-0.5 text-xl lg:text-2xl">{dollars(dealers.price)}</p>
                      <p>{t("ads", { ads: dealers.ads })}</p>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </Preview>
        <Preview
          title={t("helper")}
          soon={t("soon")}
          about={t("helperAbout")}
          short={
            <div className="grid gap-1.5 text-[0.8125rem] leading-tight">
              <span className="ml-auto bg-ink px-2 py-1.5 text-paper">{t("helperShort")}</span>
              <span className="mr-auto bg-white px-2 py-1.5">{carOf(helper)}</span>
            </div>
          }
        >
          <div className="flex w-full flex-col gap-3 text-xl leading-snug lg:text-2xl">
            <p className="max-w-[90%] self-end bg-ink px-4 py-3 text-paper lg:px-6 lg:py-4">
              {t("helperAsk")}
            </p>
            {suggested.price && (
              <p className="max-w-[90%] self-start bg-white px-4 py-3 lg:px-6 lg:py-4">
                {t("helperAnswer", {
                  model: helper.model,
                  year: String(helper.year),
                  low: dollars(suggested.price.low),
                  high: dollars(suggested.price.high),
                  ads: suggested.ads,
                })}
              </p>
            )}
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
      <div className="title mt-14 flex flex-wrap items-baseline gap-x-16 gap-y-6 lg:mt-24">
        <a href={`#model-${locale}`}>
          <span className="underline decoration-[0.05em] underline-offset-[0.2em]">
            {t("again")}
          </span>{" "}
          <svg viewBox="0 0 20 24" aria-hidden="true" className="inline-block h-[0.6em]">
            <path d="M10 22V4M2 11l8-8 8 8" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
        </a>
        <SendShown
          start={`${slugOf(models[0].model)}-${models[0].years[startYear].year}`}
          names={Object.fromEntries(
            models.flatMap(({ model, body, years }) =>
              years.map(({ year }) => [
                `${slugOf(model)}-${year}`,
                t("send", { body, model, year: String(year) }),
              ]),
            ),
          )}
          texts={{ copied: search("copied"), copyHere: search("copyHere") }}
          className=""
        />
      </div>
    </section>
  );
}
