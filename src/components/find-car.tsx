"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { slugOf } from "@/lib/slug";
import { Field } from "./field";

/** Leads to the page of any model. The ones without enough ads say so there. */
export function FindCar({
  makes,
  start,
  texts,
}: {
  /** Every make and its models, by name. "first" is the most listed one that isn't on the page. */
  makes: { make: string; models: string[]; first?: string }[];
  /** The make of the car of the page, by its place. */
  start: number;
  texts: Record<"title" | "make" | "model" | "see", string>;
}) {
  const firstOf = (make: number) => ({
    make,
    model: Math.max(0, makes[make].models.indexOf(makes[make].first ?? "")),
  });
  const [{ make, model }, pick] = useState(firstOf(start));
  const { models } = makes[make];
  const makeList = useRef<HTMLSelectElement>(null);
  const modelList = useRef<HTMLSelectElement>(null);
  // The lists can be used before this code arrives. Then keep what is already picked. When a visitor
  // comes back to this page, it starts again: Next.js kept the lists as they were.
  const arrived = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page appears
  useLayoutEffect(() => {
    if (arrived.current) return pick(firstOf(start));
    arrived.current = true;
    const [makeNow, modelNow] = [makeList, modelList].map(
      ({ current }) => current?.selectedIndex ?? 0,
    );
    pick((shown) => (makeNow === shown.make ? { ...shown, model: modelNow } : firstOf(makeNow)));
  }, []);
  return (
    <div className="mt-10 lg:mt-14">
      <p className="font-bold lg:text-lg">{texts.title}</p>
      <div className="figure mt-3 flex max-w-[52rem] flex-wrap gap-3 text-[1.75rem] text-ink sm:text-4xl">
        <Field
          list={makeList}
          label={texts.make}
          shown={makes[make].make}
          options={makes.map((one) => one.make)}
          value={make}
          onPick={(index) => pick(firstOf(index))}
          className="year-field min-w-0 flex-[1_1_9rem]"
        />
        <Field
          list={modelList}
          label={texts.model}
          shown={models[model]}
          options={models}
          value={model}
          onPick={(index) => pick({ make, model: index })}
          className="year-field min-w-0 flex-[1_1_9rem]"
        />
        <Link
          href={{
            pathname: "/carro/[car]",
            params: { car: slugOf(`${makes[make].make} ${models[model]}`) },
          }}
          prefetch={false}
          className="inline-flex min-h-11 items-center bg-paper px-6 text-lg font-bold font-stretch-[100%] text-ink hover:bg-white"
        >
          {texts.see}
        </Link>
      </div>
    </div>
  );
}
