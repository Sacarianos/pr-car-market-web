import { useEffect } from "react";

function write(name: "carro" | "pueblo", value: string, place: string) {
  const address = new URL(window.location.href);
  address.searchParams.set(name, value);
  address.hash = place;
  // It takes the place of the one before, so "Back" still leaves the page.
  window.history.replaceState(null, "", address);
}

/** Writes what a visitor picked in the address, so that it survives a reload and can be sent. */
export function remember(name: "carro" | "pueblo", value: string) {
  // The part of the page that a link led to isn't where the visitor is anymore.
  write(name, value, "");
}

export const remembered = (name: "carro" | "pueblo") =>
  new URLSearchParams(window.location.search).get(name);

/** This page with a car in it, as "reinita-2021". */
export function addressOf(car: string) {
  const address = new URL(window.location.pathname, window.location.origin);
  address.searchParams.set("carro", car);
  return address.href;
}

/** Back and links can lead to an address without what the page shows. This puts it there again. */
export function useInAddress(name: "carro" | "pueblo", value: string | undefined) {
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
