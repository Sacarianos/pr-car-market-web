"use client";

import { useTranslations } from "next-intl";
import { findCar } from "@/lib/find-car";
import { useFormats } from "@/lib/formats";
import { nameOf } from "@/lib/name";
import { SendCar } from "./send-car";
import { useShownCar } from "./shown-car";

/** Sends the car of the page, whichever a visitor picked. */
export function SendShown({
  start,
  date,
  isSample,
  className,
}: {
  start: string;
  /** "28 dic 2026" */
  date: string;
  isSample: boolean;
  className: string;
}) {
  const t = useTranslations("Next");
  const search = useTranslations("Search");
  const sample = useTranslations("Sample");
  const { dollars } = useFormats();
  const { models, car = start } = useShownCar();
  const found = findCar(models, car) ?? findCar(models, start);
  const model = found && models[found.model];
  const year = found && model?.years[found.year];
  /** "Coquí 2021: $19,000 a $22,000, 64 anuncios, al 28 dic 2026." */
  const text =
    model &&
    year &&
    t("sent", {
      model: nameOf(model),
      year: String(year.year),
      price: year.price
        ? search("range", { low: dollars(year.price.low), high: dollars(year.price.high) })
        : t("noPrice"),
      ads: year.ads,
      date,
    });
  return (
    <SendCar
      side="left"
      pick={`carro=${car}`}
      text={isSample ? `${text} ${sample("notice")}` : text}
      texts={{ copied: search("copied"), copyHere: search("copyHere") }}
      className={className}
    >
      {t("send")}
    </SendCar>
  );
}
