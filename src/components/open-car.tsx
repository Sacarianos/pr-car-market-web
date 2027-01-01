"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { useShownCar } from "./shown-car";

/** Leads to the page of the car that Home shows, with its year. If it has none yet, to the first one. */
export function OpenCar({
  start,
  pages,
  children,
}: {
  start: string;
  /** The cars that have a page, as in the address: "yunque-coqui" */
  pages: string[];
  children: ReactNode;
}) {
  const { car = start } = useShownCar();
  const partsOf = (name: string) => name.match(/^(.*)-(\d+)$/)?.slice(1) ?? [];
  const [slug, year] = partsOf(pages.includes(partsOf(car)[0]) ? car : start);
  return (
    <Link
      href={{ pathname: "/carro/[car]", params: { car: slug }, query: { anio: year } }}
      className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 lg:text-lg"
    >
      {children}
      <svg viewBox="0 0 24 20" aria-hidden="true" className="h-4">
        <path d="M2 10h18M13 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
    </Link>
  );
}
