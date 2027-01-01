import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";
import { Unbroken } from "./unbroken";

type Shown = { price: string; from: string };

export type Others = {
  title: string;
  /** "Cada uno con sus millas usuales. Al 28 dic 2026." */
  usual: string;
  cars: {
    slug: string;
    body: Body;
    /** "Coquí 2021" */
    name: string;
    /** With the miles its page starts with: "$20,900" and "50,000 millas, 138 anuncios" */
    usual: Shown;
    /** One for each number of miles: "$20,900" and "138 anuncios", or "Sin precio" and why. */
    prices: Shown[];
  }[];
};

/**
 * The way to cars of the same kind, and to the rest. Their prices are for the chosen miles, and those come along. Until the
 * visitor chooses, each has the ones its own page starts with.
 */
export function OtherCars({
  title,
  usual,
  cars,
  at,
  moved,
  miles,
  children,
}: Others & {
  at: number;
  /** If the visitor changed the miles. Then the address of each car has them. */
  moved: boolean;
  miles: { amount: number; others: string };
  /** The way to the rest of the cars. */
  children: ReactNode;
}) {
  return (
    <section className="gutter on-ink bg-ink py-14 text-paper lg:py-20">
      <h2 className="title">{title}</h2>
      <p className="mt-4 leading-snug lg:text-lg">{moved ? miles.others : usual}</p>
      <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
        {cars.map(({ slug, body, name, ...car }) => {
          const { price, from } = moved ? car.prices[at] : car.usual;
          return (
            <li key={slug}>
              <Link
                href={{
                  pathname: "/carro/[car]",
                  params: { car: slug },
                  query: moved ? { millas: miles.amount } : undefined,
                }}
                className="other-car"
              >
                <svg
                  viewBox={`0 0 ${MINI.car} ${MINI.height - 1}`}
                  className="mini-on-ink h-[28px] shrink-0"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <MiniCar body={body} x={0} y={0} />
                </svg>
                <span className="min-w-0 leading-tight wrap-anywhere">
                  <b className="block font-bold">
                    <Unbroken>{name}</Unbroken>
                  </b>{" "}
                  <span className="figure text-2xl">{price}</span>
                  <span className="sr-only">, </span>
                  <span className="ml-2 text-sm">{from}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {children}
    </section>
  );
}
