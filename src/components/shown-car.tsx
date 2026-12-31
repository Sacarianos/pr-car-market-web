"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { remember, useInAddress } from "@/lib/address";

/** A part of the page where a visitor can pick a car. The last one used says the answer out loud. */
type Part = "search" | "chart";

type Shown = {
  /** The car of the whole page, as in the address: "reinita-2021". Nothing until someone picks. */
  car?: string;
  from: Part;
  show: (car: string, from: Part) => void;
  /** Back to the car the page starts with. */
  clear: () => void;
  speak: (from: Part) => void;
};

const Context = createContext<Shown>({
  from: "search",
  show: () => {},
  clear: () => {},
  speak: () => {},
});

/** One car for the whole page. The address has it too, so it can be sent and survives a reload. */
export function ShownCar({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<{ car?: string; from: Part }>({ from: "search" });
  useInAddress("carro", shown.car);
  const value = useMemo(
    () => ({
      ...shown,
      show: (car: string, from: Part) => {
        setShown({ car, from });
        remember("carro", car);
      },
      clear: () => setShown((now) => (now.car ? { from: "search" } : now)),
      speak: (from: Part) => setShown((now) => (now.from === from ? now : { ...now, from })),
    }),
    [shown],
  );
  return <Context value={value}>{children}</Context>;
}

export const useShownCar = () => useContext(Context);
