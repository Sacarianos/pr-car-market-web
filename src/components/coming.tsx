import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { models, previews, updated } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { startYear } from "@/lib/start";
import { MINI, MiniCar } from "./mini-car";
import { OpenCar } from "./open-car";
import { SendShown } from "./send-shown";
import { ShownPrices } from "./shown-prices";

/** The pages to come without a picture. Each one becomes a link when it exists. */
const OTHERS = ["trend", "method", "about"] as const;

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

/** "Pronto" when there is nothing to open yet, and "Nuevo" when there is. */
const Tag = ({ children }: { children: ReactNode }) => (
  <span className="ml-1 inline-block border border-current px-1.5 py-0.5 align-middle text-xs leading-none font-bold font-stretch-[100%]">
    {children}
  </span>
);

/** A picture and two lines. The first one takes a whole row on a computer. */
function Preview({
  title,
  about,
  car,
  usual,
  short,
  wide = false,
  link,
  children,
}: {
  title: string;
  about: string;
  /** The car in the picture: "Coquí 2021" */
  car?: string;
  /** Its usual price, how many ads, all in one line. */
  usual?: string;
  /** On a phone, this small picture beside the text takes the place of the big one. */
  short?: ReactNode;
  wide?: boolean;
  /** Leads to the page, when it exists. */
  link?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("Next");
  return (
    <li
      className={`bg-paper p-5 text-ink sm:p-6 ${short ? "flex flex-wrap items-center gap-5 sm:flex-col sm:flex-nowrap sm:items-stretch" : "flex flex-col gap-5"} ${wide ? "sm:col-span-2 xl:col-span-4 lg:grid lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-12 lg:p-8" : ""}`}
    >
      {short && (
        <div className="w-26 sm:hidden" aria-hidden="true">
          {short}
        </div>
      )}
      <div
        className={`flex-1 ${short ? "max-sm:hidden" : ""} ${wide ? "lg:order-2" : ""}`}
        aria-hidden={!wide}
      >
        {car && <p className="font-bold lg:text-lg">{car}</p>}
        {usual && <p className="text-sm">{usual}</p>}
        {car && <div className="h-3 lg:h-5" />}
        {children}
      </div>
      {/* With no room beside the picture, it goes under it. */}
      <div className={short ? "max-sm:flex-[1_1_10rem]" : ""}>
        <h3
          className={`leading-none font-extrabold font-stretch-[78%] ${wide ? "text-3xl lg:text-5xl" : short ? "text-[min(1.5rem,6.8vw)] sm:text-3xl" : "text-3xl"}`}
        >
          {title} <Tag>{t(link ? "new" : "soon")}</Tag>
        </h3>
        <p className={`mt-2 leading-snug text-pretty ${wide ? "lg:text-lg" : ""}`}>{about}</p>
        {link}
        {short && usual && (
          <p className="mt-1.5 text-xs leading-snug sm:hidden" aria-hidden="true">
            {usual}
          </p>
        )}
      </div>
    </li>
  );
}

type OneOf = { make: string; model: string; year: number };

/** The pages that come next: a small picture of the big ones, and a line for the rest. */
export function Coming() {
  const t = useTranslations("Next");
  const { dollars, day } = useFormats();
  const { deal, check, budget, helper } = previews;
  const locale = useLocale();
  const search = useTranslations("Search");
  const sample = useTranslations("Sample");
  const carOf = (car: OneOf) => t("oneCar", { model: nameOf(car), year: String(car.year) });
  /** The same numbers as in the search. */
  const foundOf = (car: OneOf) => {
    const model = models.find((one) => nameOf(one) === nameOf(car));
    const found = model?.years.find(({ year }) => year === car.year);
    return { body: model?.body ?? "car", ads: found?.ads ?? 0, price: found?.price };
  };
  const usualOf = (car: OneOf) => {
    const { ads, price } = foundOf(car);
    return price && t("usualPrice", { low: dollars(price.low), high: dollars(price.high), ads });
  };
  const usualDeal = foundOf(deal).price;
  const suggested = foundOf(helper);
  const start = `${slugOf(nameOf(models[0]))}-${models[0].years[startYear].year}`;
  const perMonth = t("budgetCar", { amount: dollars(budget.car) });
  return (
    <section className="gutter on-ink bg-ink py-14 text-paper lg:py-24">
      <h2 id={`next-${locale}`} className="title">
        {t("title")}
      </h2>
      <p className="mt-4 text-lg leading-snug">{t("note", { date: day(updated.here, "long") })}</p>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Preview
          title={t("car")}
          about={t("carAbout")}
          wide
          link={<OpenCar start={start}>{t("open")}</OpenCar>}
        >
          <ShownPrices
            models={models.map((model) => ({
              slug: slugOf(nameOf(model)),
              body: model.body,
              title: t("carByYear", { model: nameOf(model) }),
              years: model.years
                .map(({ year, ads, price }) => ({
                  year,
                  amount: price?.dealers.price,
                  price: price?.dealers.price ? dollars(price.dealers.price) : t("noPrice"),
                  // With so few ads, nobody counted the dealers' ones apart.
                  ads: price ? t("ads", { ads: price.dealers.ads }) : t("allAds", { ads }),
                }))
                .reverse(),
            }))}
          />
        </Preview>
        <Preview
          title={t("check")}
          about={t("checkAbout")}
          car={t("example", { car: carOf(check) })}
          usual={usualOf(check)}
          short={
            <>
              <p className="text-xs font-bold">{carOf(check)}</p>
              <p className="figure mt-1 text-[1.75rem]">{dollars(check.price)}</p>
              <p className="-rotate-4 mt-1 w-fit bg-less px-1.5 py-0.5 text-base leading-tight font-extrabold text-white font-stretch-[78%]">
                {t("checkGood")}
              </p>
            </>
          }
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
          about={t("dealsAbout")}
          car={t("example", { car: carOf(deal) })}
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
          <p className="figure text-[min(2.75rem,11vw)] xl:text-5xl">{perMonth}</p>
          <p className="mt-1 lg:text-lg">
            {t("budgetPay", {
              months: budget.months,
              rate: budget.rate,
              amount: dollars(budget.pay),
            })}
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-x-3 text-sm leading-tight lg:mt-8">
            {budget.cars.map((car) => {
              const dealers = foundOf(car).price?.dealers;
              return (
                <li key={carOf(car)}>
                  <OneCar className="w-4/5 max-w-32" />
                  <p className="border-ink border-t-2 pt-1.5">{carOf(car)}</p>
                  {dealers?.price && (
                    <>
                      <p className="figure my-0.5 text-xl lg:text-2xl">{dollars(dealers.price)}</p>
                      <p>{t("adsDealers", { ads: dealers.ads })}</p>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </Preview>
        <Preview
          title={t("helper")}
          about={t("helperAbout")}
          short={
            <div className="grid gap-1.5 text-[0.8125rem] leading-tight">
              <span className="ml-auto bg-ink px-2 py-1.5 text-paper">{t("helperShort")}</span>
              <span className="mr-auto bg-white px-2 py-1.5">{carOf(helper)}</span>
            </div>
          }
        >
          <div className="flex w-full flex-col gap-3 text-xl leading-snug xl:text-lg">
            <p className="max-w-[90%] self-end bg-ink px-4 py-3 text-paper">{t("helperAsk")}</p>
            {suggested.price && (
              <p className="max-w-[90%] self-start bg-white px-4 py-3">
                {t("helperAnswer", {
                  body: suggested.body,
                  model: nameOf(helper),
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
            <h3 className="font-bold">
              {t(page)} <Tag>{t("soon")}</Tag>
            </h3>
            <p className="mt-0.5 leading-snug text-pretty text-paper/80">{t(`${page}About`)}</p>
          </li>
        ))}
      </ul>
      <div className="title mt-14 flex flex-wrap items-baseline gap-x-16 gap-y-6 lg:mt-24">
        <a href={`#search-${locale}`}>
          <span className="underline decoration-[0.05em] underline-offset-[0.2em]">
            {t("again")}
          </span>{" "}
          <svg viewBox="0 0 20 24" aria-hidden="true" className="inline-block h-[0.6em]">
            <path d="M10 22V4M2 11l8-8 8 8" fill="none" stroke="currentColor" strokeWidth="4" />
          </svg>
        </a>
        <SendShown
          start={start}
          label={t("send")}
          sent={Object.fromEntries(
            models.flatMap((model) =>
              model.years.map(({ year, ads, price }) => {
                const range = price
                  ? search("range", { low: dollars(price.low), high: dollars(price.high) })
                  : t("noPrice");
                const date = day(updated.here, "medium");
                const text = t("sent", {
                  model: nameOf(model),
                  year: String(year),
                  price: range,
                  ads,
                  date,
                });
                return [`${slugOf(nameOf(model))}-${year}`, `${text} ${sample("notice")}`];
              }),
            ),
          )}
          texts={{ copied: search("copied"), copyHere: search("copyHere") }}
          className="text-xl font-bold font-stretch-[100%] tracking-normal"
        />
      </div>
    </section>
  );
}
