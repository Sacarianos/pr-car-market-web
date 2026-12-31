import { Link } from "@/i18n/navigation";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";

export type Others = {
  title: string;
  /** "Busca otro carro" */
  search: string;
  cars: {
    slug: string;
    body: Body;
    /** "Coquí 2021" */
    name: string;
    /** One for each number of miles: "$20,900" and "138 anuncios", or "Sin precio" and why. */
    prices: { price: string; from: string }[];
  }[];
};

/** The way to every other car. Their prices are for the chosen miles, and those come along. */
export function OtherCars({
  title,
  search,
  cars,
  at,
  moved,
  miles,
}: Others & {
  at: number;
  /** If the visitor changed the miles. Then the address of each car has them. */
  moved: boolean;
  miles: { amount: number; others: string };
}) {
  return (
    <section className="gutter on-ink bg-ink py-14 text-paper lg:py-20">
      <h2 className="title">{title}</h2>
      <p className="mt-4 leading-snug lg:text-lg">{miles.others}</p>
      <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
        {cars.map(({ slug, body, name, prices }) => (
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
                <b className="block font-bold">{name}</b>{" "}
                <span className="figure text-2xl text-[#ffe838]">{prices[at].price}</span>
                <span className="sr-only">, </span>
                <span className="ml-2 text-sm">{prices[at].from}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-12 items-center bg-paper px-5 py-3 font-bold text-ink hover:bg-white"
      >
        {search}
      </Link>
    </section>
  );
}
