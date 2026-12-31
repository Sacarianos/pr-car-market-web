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
  const place = `#model-${useLocale()}`;
  return (
    <a
      // Also for a new tab, and for a visitor who comes before this code does.
      href={`?carro=${car}${place}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        show(car, "search");
        window.location.hash = place;
      }}
    >
      {children}
    </a>
  );
}
