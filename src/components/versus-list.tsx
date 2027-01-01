"use client";

import { useTranslations } from "next-intl";
import {
  type CSSProperties,
  Fragment,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { OLDEST_COMPARED } from "@/data/types";
import { Link } from "@/i18n/navigation";
import { remember, remembered, useInAddress } from "@/lib/address";
import { findModels } from "@/lib/find-model";
import { slugOf } from "@/lib/slug";
import { MINI, MiniCar } from "./mini-car";
import type { Body } from "./stretch-car";
import { Unbroken } from "./unbroken";

type Named = { slug: string; name: string };

/** One compared model with every text already written. */
type Row = Named & {
  body: Body;
  gap: number;
  adsHere: number;
  /** From the lower gap to the higher one, when it changes with 2WD or 4WD. */
  drives?: number[];
  /** "+13%" */
  short: string;
  /** "13% más caro aquí" */
  long: string;
  ads: string;
  versions: string[];
  /** "Comparamos: SE, LE" */
  compared: string;
  /** For a phone, when they are too many: "Comparamos: SE, LE, XSE y 4 más" */
  comparedShort?: string;
  /** Why the number isn't sure. Empty when it is. */
  unsure: string[];
};

const directionOf = (gap: number) => (gap > 0 ? "more" : gap < 0 ? "less" : "same");

const ORDERS = {
  pricier: () => 0, // They come like that.
  cheaper: (a: Row, b: Row) => a.gap - b.gap,
  ads: (a: Row, b: Row) => b.adsHere - a.adsHere,
  name: (a: Row, b: Row) => a.name.localeCompare(b.name, "es"),
};
type Order = keyof typeof ORDERS;
const orders = Object.keys(ORDERS) as Order[];
const isOrder = (text: string | null | undefined): text is Order => orders.includes(text as Order);

/** The order it starts with isn't in the address. */
const inAddress = (order: Order) => (order === "pricier" ? "" : order);

/** Every compared model, to search and sort, and the ones that aren't compared with the reason. */
export function VersusList({
  cars,
  uncompared,
  turns,
  others,
  texts,
}: {
  /** From the most expensive here to the cheapest. */
  cars: Row[];
  uncompared: { reason: string; cars: Named[] }[];
  /** "5 modelos piden menos aquí" */
  turns: Record<ReturnType<typeof directionOf>, string>;
  /** The rest of the models: too many to show them all before a search. */
  others: { reason: string; count: string; names: string[] };
  texts: Record<
    | Order
    | "list"
    | "search"
    | "sort"
    | "none"
    | "close"
    | "closeBelow"
    | "any"
    | "without"
    | "cheaperHere"
    | "pricierHere",
    string
  >;
}) {
  const t = useTranslations("Versus");
  const [{ search, order }, show] = useState<{ search: string; order: Order }>({
    search: "",
    order: "pricier",
  });
  const group = useId();
  const field = useRef<HTMLInputElement>(null);
  const buttons = useRef<HTMLFieldSetElement>(null);
  const arrived = useRef(false);
  const rest = {
    reason: others.reason,
    cars: others.names.map((name) => ({ name, slug: slugOf(name) })),
  };
  const everyCar: (Named & { versions?: string[] })[] = [
    ...cars,
    ...uncompared.flatMap((one) => one.cars),
    ...rest.cars,
  ];
  /** The address reaches the server. Only the name of a car goes there, not any text, as a phone number. */
  const searchInAddress = (text: string) => {
    const { models, close } = findModels(everyCar, text);
    return text.trim() && models.length > 0 && !close ? text : "";
  };
  const keepSearch = useEffectEvent((text: string) => {
    const kept = searchInAddress(text);
    if (kept !== (remembered("busca") ?? "")) remember("busca", kept);
  });
  // The list can be used before this code arrives. Then keep that. If not, the address decides, also
  // when a visitor comes back: Next.js kept the page as it was.
  useLayoutEffect(() => {
    const first = !arrived.current;
    arrived.current = true;
    const typed = first ? field.current?.value : "";
    const tapped = first
      ? buttons.current?.querySelector<HTMLInputElement>("input:checked")?.value
      : undefined;
    const saved = remembered("orden");
    const now = {
      search: typed || (remembered("busca") ?? ""),
      order: isOrder(tapped) && tapped !== "pricier" ? tapped : isOrder(saved) ? saved : "pricier",
    } as const;
    show(now);
    keepSearch(now.search);
    if (inAddress(now.order) !== (saved ?? "")) remember("orden", inAddress(now.order));
  }, []);
  useInAddress("busca", searchInAddress(search));
  useInAddress("orden", inAddress(order));

  // Only for a search: "nissan altima" isn't compared, and it has its page.
  const groups = search.trim() ? [...uncompared, rest] : uncompared;
  const { models, close, year } = findModels(everyCar, search);
  const slugs = new Set(models.map(({ slug }) => slug));
  const found = cars.filter(({ slug }) => slugs.has(slug)).sort(ORDERS[order]);
  const without = groups
    .map((one) => ({ ...one, cars: one.cars.filter(({ slug }) => slugs.has(slug)) }))
    .filter((one) => one.cars.length > 0);
  const answer = () => {
    if (!search.trim()) return "";
    if (slugs.size === 0) return texts.none;
    if (close) return found.length > 0 ? texts.close : texts.closeBelow;
    if (found.length === 0) return t("notYet", { count: slugs.size });
    const since = String(OLDEST_COMPARED);
    return [
      t("found", { count: found.length }),
      year && year >= OLDEST_COMPARED && t("allYears", { since }),
      year && year < OLDEST_COMPARED && t("older", { year: String(year), since }),
    ]
      .filter(Boolean)
      .join(" ");
  };

  // One scale for the whole list, so a search doesn't move it.
  const ends = cars.flatMap(({ gap, drives = [] }) => [gap, ...drives]);
  const [lowest, highest] = [Math.min(0, ...ends), Math.max(0, ...ends)];
  const place = (gap: number) => `${((gap - lowest) / (highest - lowest || 1)) * 100}%`;

  /** If the cars go from one side of the US price to the other here. */
  const turnsAt = (at: number) =>
    at > 0 &&
    !search.trim() &&
    (order === "pricier" || order === "cheaper") &&
    directionOf(found[at].gap) !== directionOf(found[at - 1].gap);

  const anyCar = (
    <Link
      href="/"
      className="mt-6 inline-flex min-h-12 items-center border-2 border-current px-5 py-3 font-bold hover:underline"
    >
      {texts.any}
    </Link>
  );

  return (
    // While someone searches on a phone, a shorter list doesn't move the box under their eyes.
    <div className={`flex flex-col ${search ? "max-lg:min-h-svh" : ""}`}>
      <section className="gutter bg-white py-14 last:grow lg:py-20">
        <h2 className="title">{texts.list}</h2>
        <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-5">
          <label className="block grow basis-64 lg:max-w-sm">
            <span className="block font-bold">{texts.search}</span>
            <input
              ref={field}
              type="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              value={search}
              // On a phone, the keyboard covers half of the screen. The results need the other half.
              onFocus={({ target }) => {
                if (!window.matchMedia("(width >= 64rem)").matches) target.scrollIntoView();
              }}
              onChange={({ target }) => {
                show({ search: target.value, order });
                remember("busca", searchInAddress(target.value));
              }}
              className="list-search"
            />
          </label>
          <fieldset ref={buttons} className={`min-w-0 ${search ? "max-lg:hidden" : ""}`}>
            <legend className="font-bold">{texts.sort}</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {orders.map((one) => (
                <label key={one} className="list-order">
                  <input
                    type="radio"
                    autoComplete="off"
                    name={group}
                    value={one}
                    checked={one === order}
                    onChange={() => {
                      show({ search, order: one });
                      remember("orden", inAddress(one));
                    }}
                  />
                  {texts[one]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <p role="status" className="mt-5 min-h-[1lh] font-semibold">
          {answer()}
        </p>
        {slugs.size === 0 && anyCar}
        {found.length > 0 && (
          <div className="mt-3" style={{ "--us": place(0) } as CSSProperties}>
            <div aria-hidden="true" className="versus-row text-sm font-bold">
              <div className="versus-plot versus-sides">
                <span className="versus-cheaper">{texts.cheaperHere}</span>
                <span className="versus-pricier">{texts.pricierHere}</span>
              </div>
            </div>
            <ol>
              {found.map(
                ({ slug, name, body, gap, drives, short, long, ads, unsure, ...one }, at) => (
                  <Fragment key={slug}>
                    {turnsAt(at) && <li className="versus-turn">{turns[directionOf(gap)]}</li>}
                    <li className="versus-row versus-car" data-testid="versus-car">
                      <h3 className="versus-name">
                        <Link
                          href={{ pathname: "/carro/[car]", params: { car: slug } }}
                          prefetch={false}
                          className="versus-link"
                        >
                          <Unbroken>{name}</Unbroken>
                        </Link>
                      </h3>
                      <p
                        className={`versus-value figure ${gap > 0 ? "text-more" : gap < 0 ? "text-less" : ""}`}
                      >
                        <span aria-hidden="true">{short}</span>
                        <span className="sr-only">{long}</span>
                      </p>
                      <div
                        aria-hidden="true"
                        className={`versus-plot ${gap > 0 ? "text-more" : gap < 0 ? "text-less" : "text-ink"}`}
                      >
                        <span className="chart-us" />
                        {drives && (
                          <span
                            className="versus-drives"
                            style={{
                              left: place(drives[0]),
                              right: `calc(100% - ${place(drives[1])})`,
                            }}
                          />
                        )}
                        <span
                          className="versus-stem"
                          style={{
                            left: place(Math.min(gap, 0)),
                            right: `calc(100% - ${place(Math.max(gap, 0))})`,
                          }}
                        />
                        <svg
                          viewBox={`0 0 ${MINI.car} ${MINI.height - 1}`}
                          className={`versus-mini ${gap > 0 ? "versus-over" : gap < 0 ? "versus-under" : ""}`}
                          style={{ left: place(gap) }}
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <MiniCar body={body} x={0} y={0} />
                        </svg>
                      </div>
                      <div className="versus-more">
                        <p className="font-semibold">{ads}</p>
                        <p className={one.comparedShort && "max-lg:hidden"}>{one.compared}</p>
                        {one.comparedShort && <p className="lg:hidden">{one.comparedShort}</p>}
                        {unsure.map((why) => (
                          <p key={why} className="versus-unsure">
                            {why}
                          </p>
                        ))}
                      </div>
                    </li>
                  </Fragment>
                ),
              )}
            </ol>
          </div>
        )}
      </section>
      {(without.length > 0 || !search.trim()) && (
        <section className="gutter on-ink grow bg-ink py-14 text-paper lg:py-20">
          <h2 className="title">{texts.without}</h2>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 lg:grid-cols-2">
            {without.map(({ reason, cars: names }) => (
              <div key={reason}>
                <h3 className="text-lg font-bold">{reason}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-5">
                  {names.map(({ slug, name }) => (
                    <li key={slug}>
                      <Link
                        href={{ pathname: "/carro/[car]", params: { car: slug } }}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center underline underline-offset-4 hover:decoration-2"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {!search.trim() && others.names.length > 0 && (
            <p className="mt-8 leading-snug">{others.count}</p>
          )}
          {anyCar}
        </section>
      )}
    </div>
  );
}
