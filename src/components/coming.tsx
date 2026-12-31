import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { previews } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { MINI, MiniCar } from "./mini-car";

/** The pages to come without a picture. Each one becomes a link when it exists. */
const OTHERS = ["car", "trend", "method", "about"] as const;

/** One car far under the usual price of the others. */
function Deal({ price }: { price: string }) {
  const parked = [0, 0, 3, 5, 4, 2];
  const height = 5 * MINI.height + 10;
  return (
    <svg
      viewBox={`0 -4 ${6 * MINI.width} ${height + 6}`}
      className="block w-full"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect
        x={2 * MINI.width}
        y="-4"
        width={4 * MINI.width}
        height={height + 4}
        className="fill-white"
      />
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
        <MiniCar body="car" x={3} y={height - MINI.height} />
        <text x="3" y={height - MINI.height - 5} className="fill-less text-[14px] font-extrabold">
          {price}
        </text>
      </g>
      <path d={`M0 ${height}H${6 * MINI.width}`} className="stroke-ink" strokeWidth="2" />
    </svg>
  );
}

function Preview({
  title,
  about,
  children,
}: {
  title: string;
  about: string;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-col bg-paper text-ink">
      <div
        className="flex min-h-44 items-center px-6 pt-6 sm:min-h-52 lg:min-h-64 lg:px-10 lg:pt-10"
        aria-hidden="true"
      >
        {children}
      </div>
      <div className="p-6 lg:px-10 lg:pb-10">
        <h3 className="text-3xl lg:text-4xl leading-none font-extrabold font-stretch-[78%]">
          {title}
        </h3>
        <p className="mt-2 leading-snug text-pretty">{about}</p>
      </div>
    </li>
  );
}

/** The pages that come next: a small picture of the big ones, and a line for the rest. */
export function Coming() {
  const t = useTranslations("Next");
  const { number, dollars } = useFormats();
  const { deal, check, budget, helper } = previews;
  return (
    <section className="gutter bg-ink py-16 text-paper lg:py-24">
      <h2 className="title">{t("title")}</h2>
      <p className="mt-4 text-lg leading-snug">{t("note")}</p>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:gap-6">
        <Preview title={t("deals")} about={t("dealsAbout")}>
          <Deal price={dollars(deal)} />
        </Preview>
        <Preview title={t("check")} about={t("checkAbout")}>
          <div>
            <p className="font-bold lg:text-xl">
              {t("checkCar", { model: check.model, year: String(check.year) })}
            </p>
            <div className="mt-2 flex items-center">
              <p className="figure bg-white py-3 pr-8 pl-3 lg:pl-5 lg:pr-10 text-[min(2.25rem,9vw)] lg:text-5xl xl:text-7xl">
                {dollars(check.price)}
              </p>
              <p className="-ml-5 -rotate-6 bg-less px-3 py-1.5 text-[min(1.25rem,5vw)] whitespace-nowrap font-extrabold text-white font-stretch-[78%] lg:text-2xl xl:text-4xl">
                {t("checkGood")}
              </p>
            </div>
          </div>
        </Preview>
        <Preview title={t("budget")} about={t("budgetAbout")}>
          <div className="w-full">
            <p className="flex justify-between gap-4 font-bold lg:text-xl">
              <span>{t("budgetCar", { amount: dollars(budget.car) })}</span>
              <span>{t("budgetPay", { amount: dollars(budget.pay) })}</span>
            </p>
            <div className="mt-2 flex h-14 bg-white lg:h-20">
              <div className="w-[10%] bg-ink" />
            </div>
          </div>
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
      <ul className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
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
