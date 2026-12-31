import { useTranslations } from "next-intl";
import { models, updated } from "@/data/sample";
import { useFormats } from "@/lib/formats";
import { MINI, MiniCar } from "./mini-car";

/** How many ads one small car stands for. */
const UNIT = 80;

/** The most listed models, as lanes of traffic: the longer the line of cars, the more ads. */
export function TopModels() {
  const t = useTranslations("Top");
  const { number, day } = useFormats();
  const most = models[0].ads;
  return (
    <section className="gutter bg-ink py-16 text-paper lg:py-24">
      <h2 className="title">{t("title")}</h2>
      <p className="mt-4 text-lg leading-snug">
        {t("note", { unit: UNIT, date: day(updated.here, "long") })}
      </p>
      <ol className="mt-10">
        {models.map(({ model, body, ads }) => {
          const width = (ads / UNIT) * MINI.width;
          return (
            <li key={model} className="lane">
              <p className="flex items-baseline justify-between gap-3 lg:block">
                <b className="text-xl leading-tight font-bold">{model}</b>
                <span className="text-sm lg:block">{t("ads", { ads: number(ads) })}</span>
              </p>
              <svg
                // The last car is cut where the line starts, so the length is exact. A sliver is left out.
                viewBox={`${-width} 0 ${width} ${MINI.height}`}
                style={{ width: `${(ads / most) * 100}%` }}
                className="mini-on-ink block max-lg:mt-1.5"
                fill="currentColor"
                aria-hidden="true"
              >
                {Array.from({ length: Math.ceil(ads / UNIT - 0.2) }, (_, place) => (
                  <MiniCar
                    // biome-ignore lint/suspicious/noArrayIndexKey: every car in a lane is the same
                    key={place}
                    body={body}
                    x={-(place + 1) * MINI.width + 2}
                    y={0}
                  />
                ))}
              </svg>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
