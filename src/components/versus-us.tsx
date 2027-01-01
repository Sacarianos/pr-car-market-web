import { useTranslations } from "next-intl";
import { updated } from "@/data/sample";
import type { Comparison } from "@/data/types";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { AutoDevBadge } from "./auto-dev-badge";
import { Price } from "./price";
import { StretchCar } from "./stretch-car";

/** One car here and in the US. The length of each is its price. */
export function VersusUs({
  make,
  model,
  body,
  gap,
  example,
}: Comparison & Required<Pick<Comparison, "example">>) {
  const { ads } = example;
  const t = useTranslations("Gap");
  const car = useTranslations("Car");
  const { number, dollars, day } = useFormats();
  const direction = gap > 0 ? "more" : gap < 0 ? "less" : "same";
  const sign = { more: "+", less: "−", same: "" }[direction];
  const name = nameOf({ make, model });
  const year = String(example.year);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-2">
      <div>
        <h2 className="title">
          {car.rich("us", {
            body,
            model: name,
            year,
            direction,
            percent: Math.abs(gap),
            more: (text) => <span className="text-more">{text}</span>,
            less: (text) => <span className="text-less">{text}</span>,
          })}
        </h2>
        <p className="mt-5 max-w-[34em] leading-snug text-pretty lg:text-lg">{t("compared")}</p>
      </div>
      <div>
        <p className="mb-2 font-semibold">
          {car("version", {
            model: name,
            year,
            version: example.version,
            miles: number(example.miles),
          })}
        </p>
        <Price
          amount={dollars(example.here)}
          who={car("here")}
          from={t("fromHere", { ads: number(ads.here), date: day(updated.here, "medium") })}
        />
        <p className="sr-only">{t("apart", { direction, amount: dollars(example.apart) })}</p>
        <div className="border-ink border-b-4">
          <StretchCar
            body={body}
            gap={gap}
            longest={gap}
            apart={gap === 0 ? "" : `${sign}${dollars(example.apart)}`}
            us={{ name: t("usShort"), price: dollars(example.us) }}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-4">
          <div data-testid="us-price">
            <Price
              amount={dollars(example.us)}
              who={t("us")}
              from={t("from", { ads: number(ads.us), date: day(updated.us, "medium") })}
            />
          </div>
          <div className="-ml-[10px]">
            <AutoDevBadge />
          </div>
        </div>
        <div className="mt-1">
          <div className="border-current border-b-4 text-[#7f8ca3]">
            <StretchCar body={body} gap={0} longest={gap} />
          </div>
          <p className="mt-3 text-sm text-muted">{t("length")}</p>
        </div>
      </div>
    </div>
  );
}
