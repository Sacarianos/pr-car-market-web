import { useTranslations } from "next-intl";
import type { Comparison } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { useFormats } from "@/lib/formats";
import { genderOf } from "@/lib/gender";
import { nameOf } from "@/lib/name";
import { versionOf } from "@/lib/version";
import { AutoDevBadge } from "./auto-dev-badge";
import { Price } from "./price";
import { StretchCar } from "./stretch-car";
import { Unbroken } from "./unbroken";

/** One car here and in the US. The length of each is its price. */
export function VersusUs({
  on,
  ...comparison
}: Comparison & {
  /** The day of the prices of each side: "2026-12-28" */
  on: { here: string; us: string };
}) {
  const { body, gap, ads, example } = comparison;
  const t = useTranslations("Gap");
  const car = useTranslations("Car");
  const versus = useTranslations("Versus");
  const { number, dollars, day } = useFormats();
  const direction = gap > 0 ? "more" : gap < 0 ? "less" : "same";
  const sign = { more: "+", less: "−", same: "" }[direction];
  const percent = Math.abs(gap);
  const name = nameOf(comparison);
  const date = { here: day(on.here, "medium"), us: day(on.us, "medium") };
  const apart = example ? `${sign}${dollars(example.apart)}` : `${sign}${percent}%`;
  const badge = (
    <div className="-ml-[10px]">
      <AutoDevBadge />
    </div>
  );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-2">
      <div>
        <h2 className="title">
          {car.rich("us", {
            gender: genderOf(comparison),
            model: () => <Unbroken>{name}</Unbroken>,
            direction,
            percent,
            more: (text) => <span className="text-more">{text}</span>,
            less: (text) => <span className="text-less">{text}</span>,
          })}
        </h2>
        <p className="mt-5 max-w-[34em] leading-snug text-pretty lg:text-lg">
          {t("compared")} {t("wholeModel")}
        </p>
        <p className="mt-3 max-w-[34em] leading-snug">
          {car("usAds", {
            here: number(ads.here),
            us: number(ads.us),
            hereDate: date.here,
            usDate: date.us,
          })}
        </p>
        {!example && badge}
      </div>
      <div>
        {example && (
          <>
            <p className="mb-2 font-semibold">
              {car("version", {
                model: name,
                year: String(example.year),
                version: versionOf(example.version),
                miles: number(example.miles),
              })}
            </p>
            <Price
              amount={dollars(example.here)}
              who={car("here")}
              from={t("fromHere", { ads: number(example.ads.here), date: date.here })}
            />
            <p className="sr-only">{t("apart", { direction, amount: dollars(example.apart) })}</p>
          </>
        )}
        <div className="border-ink border-b-4">
          <StretchCar
            body={body}
            gap={gap}
            longest={gap}
            apart={gap === 0 ? "" : apart}
            us={{ name: t("usShort"), price: example ? dollars(example.us) : "" }}
          />
        </div>
        {example && (
          <div className="mt-6 flex flex-wrap items-center gap-x-4">
            <div data-testid="us-price">
              <Price
                amount={dollars(example.us)}
                who={t("us")}
                from={t("from", { ads: number(example.ads.us), date: date.us })}
              />
            </div>
            {badge}
          </div>
        )}
        <div className="mt-1">
          <div className="border-current border-b-4 text-[#7f8ca3]">
            <StretchCar body={body} gap={0} longest={gap} />
          </div>
          <p className="mt-3 text-sm text-muted">{t("length")}</p>
        </div>
        <Link
          href="/aqui-vs-eeuu"
          className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4"
        >
          {versus("all")}
        </Link>
      </div>
    </div>
  );
}
