"use client";

import { type ReactNode, useEffect, useState } from "react";
import { addressOf } from "@/lib/address";

type Texts = Record<"copied" | "copyHere", string>;

/** Copies the address of this page with the picked car in it. On a phone it can open the menu to share. */
export function SendCar({
  pick,
  text,
  texts,
  className,
  side,
  children,
}: {
  /** As in the address: "carro=reinita-2021" */
  pick: string;
  /** "Coquí 2021: $19,000 a $22,000, 64 anuncios.", to send with the link from the menu of a phone. */
  text?: string;
  texts: Texts;
  className: string;
  /** The side of the screen it is on, so its box stays inside. */
  side: "left" | "right";
  children: ReactNode;
}) {
  const [last, setLast] = useState<{ pick: string; copied: boolean }>();
  const now = last?.pick === pick ? last : undefined;
  useEffect(() => {
    if (!last?.copied) return;
    const later = setTimeout(() => setLast(undefined), 2500);
    return () => clearTimeout(later);
  }, [last]);

  const send = async () => {
    const url = addressOf(pick);
    if (text && navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      const sent = await navigator.share({ text, url }).then(
        () => true,
        // Closing the menu without sending is fine. If it can't open, copy the link.
        (reason) => reason instanceof DOMException && reason.name === "AbortError",
      );
      if (sent) return;
    }
    // Some browsers don't let a page copy. Then the visitor gets the address to copy it.
    const copied = await Promise.resolve()
      .then(() => navigator.clipboard.writeText(url))
      .then(
        () => true,
        () => false,
      );
    setLast({ pick, copied });
  };

  return (
    <div className={`${className} relative`}>
      <button type="button" className="min-h-11 cursor-pointer text-left" onClick={send}>
        <span className="underline decoration-[max(2px,0.05em)] underline-offset-[0.2em]">
          {now?.copied ? texts.copied : children}
        </span>
      </button>
      {/* Read out loud. Inside of the button, it would leave the button without a name. */}
      <span role="status" className="sr-only">
        {now?.copied && texts.copied}
      </span>
      {now && !now.copied && (
        <label
          className={`${side === "left" ? "left-0" : "right-0"} absolute top-full z-10 w-72 max-w-[80vw] border-2 border-paper bg-ink p-3 text-base leading-snug font-bold font-stretch-[100%] text-paper`}
        >
          {texts.copyHere}
          <input
            readOnly
            // biome-ignore lint/a11y/noAutofocus: the visitor just asked for it
            autoFocus
            onFocus={(event) => event.target.select()}
            value={addressOf(pick)}
            className="mt-1 w-full bg-white p-2 font-normal text-ink"
          />
        </label>
      )}
    </div>
  );
}
