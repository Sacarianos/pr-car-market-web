"use client";

import { SendCar } from "./send-car";
import { useShownCar } from "./shown-car";

/** Sends the car of the page, whichever a visitor picked. */
export function SendShown({
  start,
  label,
  sent,
  ...rest
}: {
  start: string;
  label: string;
  /** For each car in the address, "Coquí 2021: $19,000 a $22,000, 64 anuncios." */
  sent: Record<string, string>;
  texts: { copied: string; copyHere: string };
  className: string;
}) {
  const { car = start } = useShownCar();
  return (
    <SendCar side="left" pick={`carro=${car}`} text={sent[car] ?? sent[start]} {...rest}>
      {label}
    </SendCar>
  );
}
