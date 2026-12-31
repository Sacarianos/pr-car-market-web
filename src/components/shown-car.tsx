"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

/** A part of the page where a visitor can pick a car. The last one used says the answer out loud. */
type Part = "search" | "chart";

type Shown = {
  /** The car of the whole page, as in the address: "reinita-2021". Nothing until someone picks. */
  car?: string;
  from: Part;
  show: (car: string, from: Part) => void;
  speak: (from: Part) => void;
};

const Context = createContext<Shown>({ from: "search", show: () => {}, speak: () => {} });

/** One car for the whole page. The address has it too, so it can be sent and survives a reload. */
export function ShownCar({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<{ car?: string; from: Part }>({ from: "search" });
  const value = useMemo(
    () => ({
      ...shown,
      show: (car: string, from: Part) => {
        setShown({ car, from });
        const address = new URL(window.location.href);
        address.searchParams.set("carro", car);
        // It takes the place of the one before, so "Back" still leaves the page.
        window.history.replaceState(null, "", address);
      },
      speak: (from: Part) => setShown((now) => (now.from === from ? now : { ...now, from })),
    }),
    [shown],
  );
  return <Context value={value}>{children}</Context>;
}

export const useShownCar = () => useContext(Context);
