import { useLocale, useTranslations } from "next-intl";
import { towns } from "@/data/towns";
import type { Market } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { slugOf } from "@/lib/slug";
import { TownPicker } from "./town-picker";

/** From this many ads on, a town gets this color. */
const SHADES: [number, string][] = [
  [0, "#e4e9ef"],
  [1, "#c3d0e0"],
  [100, "#92a9c8"],
  [250, "#5b7aa8"],
  [600, "#2f4d7f"],
  [1500, "#101c3a"],
];
const shadeOf = (ads: number) => SHADES.findLast(([least]) => ads >= least)?.[1];

const MAP = { left: 4, top: -12, width: 958, height: 322 };

/** Where the ads are. A darker town has more, and a visitor can ask for any of them. */
export function TownMap({
  ads: allAds,
  adsByTown,
  placeByTown,
  regionByTown,
  regions,
  updated,
}: Market) {
  const t = useTranslations("Towns");
  const regionName = useTranslations("Regions");
  // Next.js keeps the page in the other language alive, so each drawing carries the language.
  const locale = useLocale();
  const { number, day } = useFormats();
  const byName = [...towns].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const top = [...towns].sort((a, b) => adsByTown[b.name] - adsByTown[a.name]).slice(0, 6);
  const [first, second] = top;
  const ads = (name: string) => t("ads", { count: adsByTown[name], ads: number(adsByTown[name]) });
  return (
    <section className="gutter py-14 lg:py-24">
      <h2 id={`towns-${locale}`} className="title max-w-[18em]">
        {t("title", { town: first.name, ads: number(adsByTown[first.name]) })}
      </h2>
      <p className="mt-4 text-lg leading-snug">
        {t("note", { all: number(allAds), date: day(updated.here, "long") })}
      </p>
      <TownPicker
        towns={byName.map(({ name, x, y }) => ({
          name,
          ads: ads(name),
          place: adsByTown[name] > 0 && t("place", { place: placeByTown[name], all: towns.length }),
          region: t(regions ? "regionPrices" : "region", {
            name: regionName("name", { region: regionByTown[name] }),
          }),
          prices: regions && `#region-${slugOf(regionByTown[name])}-${locale}`,
          x,
          y,
        }))}
        start={byName.findIndex(({ name }) => name === first.name)}
        label={t("pick")}
        most={{
          title: t("top"),
          towns: top.map(({ name }) => byName.findIndex((town) => town.name === name)),
        }}
        second={byName.findIndex(({ name }) => name === second.name)}
        frame={MAP}
        map={byName.map(({ name, d }, index) => (
          <g
            key={name}
            className={`${adsByTown[name] ? "stroke-paper" : "stroke-[#7f8ca3]"}`}
            strokeWidth="1.5"
          >
            {/* The outline of the picked town is a copy of its shape, so the shape has no color. */}
            <defs>
              <path id={`town-${locale}-${index}`} d={d} />
            </defs>
            <use
              href={`#town-${locale}-${index}`}
              data-town={index}
              fill={shadeOf(adsByTown[name])}
            />
          </g>
        ))}
        scale={
          <div className="mt-4 text-sm" aria-hidden="true">
            <p>{t("scale")}</p>
            <ol className="mt-1.5 grid max-w-lg grid-cols-3 gap-y-2 text-xs tabular-nums min-[24rem]:grid-cols-[1fr_1fr_1.3fr_1.3fr_1.6fr_1fr]">
              {SHADES.map(([least, color], at) => {
                const next = SHADES[at + 1]?.[0];
                return (
                  <li key={least}>
                    <span
                      className="mb-1 block h-3 border border-ink/25"
                      style={{ background: color }}
                    />
                    {number(least)}
                    {next === undefined ? "+" : next > least + 1 && `–${number(next - 1)}`}
                  </li>
                );
              })}
            </ol>
          </div>
        }
      />
    </section>
  );
}
