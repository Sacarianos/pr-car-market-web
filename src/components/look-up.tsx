"use client";

import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import { useShownCar } from "./shown-car";

/** Goes up to the search with this car in it. */
export function LookUp({
  car,
  className,
  children,
}: {
  /** As in the address: "reinita-2021" */
  car: string;
  className: string;
  children: ReactNode;
}) {
  const { show } = useShownCar();
  return (
    <a href={`#model-${useLocale()}`} className={className} onClick={() => show(car, "search")}>
      {children}
    </a>
  );
}
