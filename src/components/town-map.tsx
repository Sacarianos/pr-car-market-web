import { useTranslations } from "next-intl";
import { adsByTown, mostAds, updated } from "@/data/sample";
import { towns } from "@/data/towns";
import { useFormats } from "@/lib/formats";
import { TownPicker } from "./town-picker";

/** From this many ads on, a town gets this much ink. */
const SHADES = [
  [0, 0.07],
  [1, 0.18],
  [100, 0.34],
  [250, 0.55],
  [600, 0.78],
  [1500, 1],
];
const shadeOf = (ads: number) => SHADES.findLast(([least]) => ads >= least)?.[1];

const MAP = { left: 4, top: -12, width: 958, height: 322 };

/** Where the ads are. A darker town has more, and a visitor can ask for any of them. */
export function TownMap() {
  const t = useTranslations("Towns");
  const { number, day } = useFormats();
  const byName = [...towns].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const top = [...towns].sort((a, b) => adsByTown[b.name] - adsByTown[a.name]).slice(0, 6);
  const [first, second] = mostAds.towns;
  const ads = (name: string) => t("ads", { count: adsByTown[name], ads: number(adsByTown[name]) });
  return (
    <section className="gutter py-16 lg:py-24">
      <h2 className="title max-w-[18em]">{t("title", { first, second, share: mostAds.share })}</h2>
      <p className="mt-4 text-lg leading-snug">{t("note", { date: day(updated.here, "long") })}</p>
      <TownPicker
        towns={byName.map(({ name, x, y }) => ({
          name,
          ads: ads(name),
          x,
          y,
        }))}
        start={byName.findIndex(({ name }) => name === top[0].name)}
        label={t("pick")}
        frame={MAP}
        map={byName.map(({ name, d }, index) => (
          <g
            key={name}
            className={`fill-ink ${adsByTown[name] ? "stroke-paper" : "stroke-[#7f8ca3]"}`}
            strokeWidth="1.5"
          >
            {/* The outline of the picked town is a copy of its shape, so the shape has no color. */}
            <defs>
              <path id={`town-${index}`} d={d} />
            </defs>
            <use href={`#town-${index}`} data-town={index} fillOpacity={shadeOf(adsByTown[name])} />
          </g>
        ))}
        scale={
          <div className="mt-4 text-sm" aria-hidden="true">
            <p>{t("scale")}</p>
            <ol className="mt-1.5 grid max-w-lg grid-cols-3 gap-y-2 text-xs tabular-nums min-[24rem]:grid-cols-[1fr_1fr_1.3fr_1.3fr_1.6fr_1fr]">
              {SHADES.map(([least, ink], at) => {
                const next = SHADES[at + 1]?.[0];
                return (
                  <li key={least}>
                    <span
                      className="mb-1 block h-3 border border-ink/25"
                      style={{
                        background: `color-mix(in srgb, var(--color-ink) ${ink * 100}%, transparent)`,
                      }}
                    />
                    {number(least)}
                    {next === undefined ? "+" : next > least + 1 && `–${number(next - 1)}`}
                  </li>
                );
              })}
            </ol>
          </div>
        }
      >
        <h3 className="mt-8 font-bold">{t("top")}</h3>
        <ol className="mt-1">
          {top.map(({ name }) => (
            <li
              key={name}
              className="flex items-baseline justify-between gap-3 border-ink/20 border-t py-1.5 max-sm:nth-[n+4]:hidden"
            >
              <span>{name}</span>
              <span className="tabular-nums">{ads(name)}</span>
            </li>
          ))}
        </ol>
      </TownPicker>
    </section>
  );
}
