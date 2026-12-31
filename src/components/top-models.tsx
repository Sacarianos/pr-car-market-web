import { useLocale, useTranslations } from "next-intl";
import { allAds, models, mostListed, updated, type Year } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { LookUp } from "./look-up";
import { MINI, MiniCar } from "./mini-car";

/** How many ads one small car stands for. */
const UNIT = 80;

/** How long a line of cars is. Half of the ads of a car is half a car, cut at its right. */
function lengthOf(ads: number) {
  const whole = Math.floor(ads / UNIT);
  const part = ads / UNIT - whole;
  // Less than a fifth of a car doesn't look like one. It's left out.
  return whole * MINI.width + (part < 0.2 ? 0 : part * MINI.car);
}

/** The year of a model with the most ads: the one with the best answer. */
const mainYear = (years: Year[]) => years.reduce((a, b) => (b.ads > a.ads ? b : a)).year;

/** The most listed models, as lanes of traffic: the longer the line of cars, the more ads. */
export function TopModels() {
  const t = useTranslations("Top");
  const { number, day } = useFormats();
  const top = models.slice(0, mostListed.models);
  const [{ ads: most }] = top;
  const longest = lengthOf(most);
  return (
    <section className="gutter on-ink bg-ink py-14 text-paper lg:py-24">
      <h2 id={`top-${useLocale()}`} className="title">
        {t("title", mostListed)}
      </h2>
      <p className="mt-4 text-lg leading-snug">
        {t("note", { unit: UNIT, all: number(allAds), date: day(updated.here, "long") })}
      </p>
      <ol className="mt-10">
        {top.map((model) => {
          const { body, ads, years } = model;
          const name = nameOf(model);
          const width = lengthOf(ads);
          return (
            <li key={name}>
              <LookUp car={`${slugOf(name)}-${mainYear(years)}`} className="lane">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3 lg:block">
                  <b className="text-xl leading-tight font-bold">
                    {name}{" "}
                    <svg viewBox="0 0 20 24" aria-hidden="true" className="inline-block h-[0.65em]">
                      <path
                        d="M10 22V4M2 11l8-8 8 8"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                    </svg>
                  </b>
                  <span className="text-sm lg:block">{t("ads", { ads: number(ads) })}</span>
                </p>
                <svg
                  viewBox={`0 0 ${width} ${MINI.height}`}
                  style={{ width: `${(width / longest) * 100}%` }}
                  className="mini-on-ink block max-lg:mt-1.5"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  {Array.from({ length: Math.ceil(width / MINI.width) }, (_, place) => (
                    <MiniCar
                      // biome-ignore lint/suspicious/noArrayIndexKey: every car in a lane is the same
                      key={place}
                      body={body}
                      x={place * MINI.width}
                      y={0}
                    />
                  ))}
                </svg>
              </LookUp>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
