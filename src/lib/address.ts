/** Writes what a visitor picked in the address, so that it survives a reload and can be sent. */
export function remember(name: "carro" | "pueblo", value: string) {
  const address = new URL(window.location.href);
  address.searchParams.set(name, value);
  // The part of the page that a link led to isn't where the visitor is anymore.
  address.hash = "";
  // It takes the place of the one before, so "Back" still leaves the page.
  window.history.replaceState(null, "", address);
}

export const remembered = (name: "carro" | "pueblo") =>
  new URLSearchParams(window.location.search).get(name);

/** This page with a car in it, as "reinita-2021". */
export function addressOf(car: string) {
  const address = new URL(window.location.pathname, window.location.origin);
  address.searchParams.set("carro", car);
  return address.href;
}
