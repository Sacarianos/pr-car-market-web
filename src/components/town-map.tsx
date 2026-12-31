import { useTranslations } from "next-intl";
import { adsByTown, updated } from "@/data/sample";
import { towns } from "@/data/towns";
import { useFormats } from "@/lib/formats";

/** From this many ads on, a town gets this much ink. */
const SHADES = [
  [1500, 1],
  [600, 0.78],
  [250, 0.55],
  [100, 0.34],
  [1, 0.17],
  [0, 0.06],
];
const shadeOf = (ads: number) => SHADES.find(([least]) => ads >= least)?.[1];

/** Where the ads are: a darker town has more. The list beside it says the same for the top six. */
export function TownMap() {
  const t = useTranslations("Towns");
  const { number, day } = useFormats();
  const top = [...towns].sort((a, b) => adsByTown[b.name] - adsByTown[a.name]).slice(0, 6);
  return (
    <section className="gutter bg-white py-16 lg:py-24">
      <h2 className="title">{t("title")}</h2>
      <p className="mt-4 text-lg leading-snug">{t("note", { date: day(updated.here, "long") })}</p>
      <div className="mt-10 grid items-center gap-x-16 gap-y-8 lg:grid-cols-[2.4fr_1fr]">
        <svg viewBox="4 8 958 302" className="block w-full" aria-hidden="true">
          {towns.map(({ name, d }) => (
            <path
              key={name}
              d={d}
              className="fill-ink stroke-white"
              fillOpacity={shadeOf(adsByTown[name])}
              strokeWidth="1.5"
            />
          ))}
          {top.map(({ name, x, y }, place) => (
            <g key={name} transform={`translate(${x} ${y})`}>
              <circle r="15" className="fill-white max-sm:[r:22px]" />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-ink text-[20px] font-extrabold max-sm:text-[32px]"
              >
                {place + 1}
              </text>
            </g>
          ))}
        </svg>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-x-8 gap-y-4 lg:grid-cols-1">
          {top.map(({ name }, place) => (
            <li key={name} className="flex items-baseline gap-3">
              <span className="figure w-[1ch] text-muted" aria-hidden="true">
                {place + 1}
              </span>
              <span>
                <b className="block text-xl leading-tight font-bold">{name}</b>
                <span className="text-sm">{t("ads", { ads: number(adsByTown[name]) })}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
