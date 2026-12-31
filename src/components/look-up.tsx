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
  /** As in the address: "toyota-corolla-2021" */
  car: string;
  className: string;
  children: ReactNode;
}) {
  const { show } = useShownCar();
  const place = `#search-${useLocale()}`;
  return (
    <a
      // Also for a new tab, and for a visitor who comes before this code does.
      href={`?carro=${car}${place}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // First the place: going there puts the car from before in the address once more.
        window.location.hash = place;
        show(car, "search");
        // The browser doesn't move when the address already led there.
        const search = document.getElementById(place.slice(1));
        search?.focus({ preventScroll: true });
        search?.scrollIntoView();
      }}
    >
      {children}
    </a>
  );
}
