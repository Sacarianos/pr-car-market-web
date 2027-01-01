import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { type Car, type Cars, FEWEST_ADS } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { useFormats } from "@/lib/formats";
import { genderOf } from "@/lib/gender";
import { nameOf } from "@/lib/name";
import { slugOf } from "@/lib/slug";
import { Unbroken } from "./unbroken";

/** Most ads of the first one don't say if they are for the second. So `pr-car-market` sends no price. */
const UNCLEAR: Record<string, string> = { "Ford Bronco": "Ford Bronco Sport" };

/** A model without enough ads for a price: why, and the way to other cars. */
export function NoPrice({
  car,
  cars,
  updated,
  children,
}: {
  car: Car;
  /** The way to any other model. */
  children: ReactNode;
} & Cars) {
  const t = useTranslations("Car");
  const { number, day } = useFormats();
  const { make, model, ads, main } = car;
  const name = nameOf(car);
  const date = day(updated.here, "medium");
  const other = cars.find((one) => nameOf(one) === UNCLEAR[name] && one.years.length > 0);
  return (
    <>
      <section className="gutter py-10 lg:py-20">
        <h1 className="title">
          <Unbroken>{t("title", { gender: genderOf(car), make, model })}</Unbroken>
        </h1>
        <p className="figure mt-8 text-4xl lg:text-6xl">{t("noPrice")}</p>
        <p className="mt-3 max-w-[36em] text-lg leading-snug text-pretty">
          {other
            ? t("unclear", { other: nameOf(other), ads: number(ads), date })
            : t((car.similar ?? 0) >= FEWEST_ADS ? "tooFar" : "tooFew", { ads, date })}
        </p>
        {(other || main) && (
          <Link
            href={
              other
                ? { pathname: "/carro/[car]", params: { car: slugOf(nameOf(other)) } }
                : { pathname: "/", query: { carro: `${slugOf(name)}-${main}` } }
            }
            className="mt-6 inline-flex min-h-12 items-center bg-ink px-5 py-3 font-bold text-paper hover:bg-muted"
          >
            {other ? t("seeOther", { other: nameOf(other) }) : t("seeHome")}
          </Link>
        )}
      </section>
      <section className="gutter on-ink bg-ink pt-4 pb-14 text-paper lg:pt-6 lg:pb-20">
        {children}
      </section>
    </>
  );
}
