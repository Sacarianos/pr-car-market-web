"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

type Shown = {
  /** The model that the comparison shows. */
  model?: string;
  /** The search picked it, so the search is the one that says it out loud. */
  quiet: boolean;
  show: (model: string, quiet?: boolean) => void;
};

const Context = createContext<Shown>({ quiet: false, show: () => {} });

/** Lets the search and the comparison talk about the same car. */
export function ShownCar({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<{ model?: string; quiet: boolean }>({ quiet: false });
  const value = useMemo(
    () => ({
      ...shown,
      show: (model: string, quiet = false) => setShown({ model, quiet }),
    }),
    [shown],
  );
  return <Context value={value}>{children}</Context>;
}

export const useShownCar = () => useContext(Context);
