import { useEffect } from "react";

/**
 * The car and the town on Home. The year and the miles on the page of a car. The search and the order
 * of the full list.
 */
type Name = "carro" | "pueblo" | "anio" | "millas" | "busca" | "orden";

function write(name: Name, value: string, place: string) {
  const address = new URL(window.location.href);
  if (value) address.searchParams.set(name, value);
  else address.searchParams.delete(name);
  address.hash = place;
  // It takes the place of the one before, so "Back" still leaves the page.
  window.history.replaceState(null, "", address);
}

/** Writes what a visitor picked in the address, so that it survives a reload and can be sent. */
export function remember(name: Name, value: string) {
  // The part of the page that a link led to isn't where the visitor is anymore.
  write(name, value, "");
}

export const remembered = (name: Name) => new URLSearchParams(window.location.search).get(name);

/** This page with a pick in it, as "carro=reinita-2021". */
export function addressOf(pick: string) {
  const address = new URL(window.location.pathname, window.location.origin);
  address.search = pick;
  return address.href;
}

/** Back and links can lead to an address without what the page shows. This puts it there again. */
export function useInAddress(name: Name, value: string | undefined) {
  useEffect(() => {
    if (!value) return;
    const page = window.location.pathname;
    const keep = () => {
      if (window.location.pathname === page && remembered(name) !== value)
        write(name, value, window.location.hash);
    };
    window.addEventListener("popstate", keep);
    return () => window.removeEventListener("popstate", keep);
  }, [name, value]);
}
