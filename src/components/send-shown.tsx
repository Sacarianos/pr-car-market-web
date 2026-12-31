"use client";

import { SendCar } from "./send-car";
import { useShownCar } from "./shown-car";

/** Sends the car of the page, whichever a visitor picked. */
export function SendShown({
  start,
  names,
  ...rest
}: {
  start: string;
  /** For each car in the address, "Envía el Coquí 2021". */
  names: Record<string, string>;
  texts: { copied: string; copyHere: string };
  className: string;
}) {
  const { car = start } = useShownCar();
  return (
    <SendCar car={car} menu {...rest}>
      {names[car] ?? names[start]}
    </SendCar>
  );
}
