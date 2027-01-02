import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import type { Market } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { findingOf } from "@/lib/region-finding";
import { slugOf } from "@/lib/slug";
import { MINI, MiniCar } from "./mini-car";

const COLORS = { more: "text-more", less: "text-less", same: "" };
// Red and blue are only easy to read in large letters.
const LARGE = "text-[1.1875rem] leading-none";
const SIZES = { more: `text-more ${LARGE}`, less: `text-less ${LARGE}`, same: "text-sm" };

function Car({ left }: { left: string }) {
  return (
    <svg
      viewBox={`0 0 ${MINI.car} ${MINI.height - 1}`}
      className="region-car"
      style={{ left }}
      fill="currentColor"
      aria-hidden="true"
    >
      <MiniCar body="car" x={0} y={0} />
    </svg>
  );
}

function Picture({
  title,
  about,
  children,
}: {
  title: string;
  about: string;
  children: ReactNode;
}) {
  return (
    <div className="lg:row-span-3 lg:grid lg:grid-rows-subgrid">
      <h3 className="figure text-3xl leading-none">{title}</h3>
      <p className="mt-2 leading-snug">{about}</p>
      {children}
    </div>
  );
}

/**
 * Two pictures: the cars of each region, which cost different, and the same car, which mostly doesn't.
 * Both use the same order, so each row of one is beside its row of the other.
 */
export function Regions({ regions }: Market) {
  const t = useTranslations("Regions");
  const locale = useLocale();
  const { list } = useFormatter();
  const { number, dollars, day } = useFormats();
  const found = regions && findingOf(regions.all);
  if (!found) return null;

  const { more, less, priciest, only } = found;
  const places = (names: string[]) => list(names.map((region) => t("place", { region })));
  const where = only ? "some" : "all";
  const values = { where, places: places(only ?? []) };
  const differ = more.length + less.length > 0;
  const title = differ
    ? t.rich("different", {
        direction: more.length === 0 ? "less" : less.length === 0 ? "more" : "both",
        pricier: places(more),
        cheaper: places(less),
        more: (words) => <span className="text-more">{words}</span>,
        less: (words) => <span className="text-less">{words}</span>,
      })
    : priciest
      ? t.rich("priciest", {
          ...values,
          region: t("place", { region: priciest }),
          more: (words) => <span className="text-more">{words}</span>,
        })
      : t("same", values);

  const all = [...regions.all].sort((a, b) => (b.result?.middle ?? 0) - (a.result?.middle ?? 0));
  const highest = all[0].result?.middle ?? 1;
  return (
    <section className="gutter bg-white py-14 [--color-paper:white] lg:py-24">
      <h2 id={`regions-${locale}`} className="title max-w-[18em]">
        {title}
      </h2>
      <div className="region-pictures mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 lg:gap-y-0 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
        <Picture title={t("allCars")} about={t("allCarsAbout")}>
          <ol className="region-rows mt-10" data-testid="region-prices">
            {all.map(({ name, ads, result }) => {
              // The nose of the car is at the price.
              // The one in the headline has its color.
              const color = !differ && name === priciest ? "text-more" : "";
              const end = `calc(${((result?.middle ?? 0) / highest) * 100}% - 2.5rem)`;
              return (
                <li key={name} id={`region-${slugOf(name)}-${locale}`} className="region-row">
                  <b className="font-bold">{t("name", { region: name })}</b>
                  <div className={`region-plot ${color}`} aria-hidden="true">
                    {result && (
                      <>
                        <span className="region-stem" style={{ width: end }} />
                        <Car left={end} />
                      </>
                    )}
                  </div>
                  <p className="leading-tight">
                    {result ? (
                      <span className={`figure text-2xl leading-none ${color}`}>
                        {dollars(result.middle)}
                      </span>
                    ) : (
                      <span className="text-sm">{t("missing")}</span>
                    )}
                    <span className="block text-muted text-sm">
                      {t("ads", { ads: number(ads.all) })}
                    </span>
                  </p>
                </li>
              );
            })}
          </ol>
        </Picture>
        <Picture title={t("sameCar")} about={t("sameCarAbout")}>
          <ol className="region-rows mt-10" data-testid="region-differences">
            {all.map(({ name, ads, result }, row) => (
              <li key={name} className="region-row">
                <b className="font-bold">{t("name", { region: name })}</b>
                <div
                  className={`region-plot ${result ? COLORS[result.countsAs] : ""}`}
                  style={{ "--us": "50%" } as CSSProperties}
                  aria-hidden="true"
                >
                  <span className="chart-us" />
                  {row === 0 && (
                    <span className="region-sides">
                      <span>← {t("cheaper")}</span>
                      <span>{t("pricier")} →</span>
                    </span>
                  )}
                  {/* One percent is as long here as one percent of the highest price beside it. */}
                  {result && (
                    <>
                      <span
                        className="chart-stem bg-current"
                        style={{
                          left: `${50 + Math.min(result.difference, 0)}%`,
                          width: `${Math.abs(result.difference)}%`,
                        }}
                      />
                      <span
                        className="chart-dot bg-current"
                        style={{ left: `${50 + result.difference}%` }}
                      />
                    </>
                  )}
                </div>
                <p className="leading-tight">
                  {result ? (
                    <b className={`font-bold ${SIZES[result.countsAs]}`}>
                      {t("difference", {
                        direction: result.countsAs,
                        percent: Math.abs(result.difference),
                      })}
                    </b>
                  ) : (
                    <span className="text-sm">{t("missing")}</span>
                  )}
                  <span className="block text-muted text-sm">
                    {t("adsCompared", { ads: number(ads.compared) })}
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </Picture>
      </div>
      <p className="mt-8 max-w-[46rem] text-muted text-sm leading-snug">
        {t("rule", { date: day(regions.on, "long") })}
      </p>
      <p className="mt-2">
        <a
          href={`#find-town-${locale}`}
          className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
        >
          {t("find")}
        </a>
      </p>
    </section>
  );
}
