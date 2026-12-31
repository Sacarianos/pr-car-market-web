"use client";

import { useEffect, useState } from "react";

/** Copies the address of this page with the car in it, to send to someone. */
export function CopyLink({
  car,
  copy,
  copied,
  className,
}: {
  /** As in the address: "reinita-2021" */
  car: string;
  copy: string;
  copied: string;
  className: string;
}) {
  const [done, setDone] = useState<string>();
  useEffect(() => {
    if (!done) return;
    const later = setTimeout(() => setDone(undefined), 2500);
    return () => clearTimeout(later);
  }, [done]);
  return (
    <div className={className}>
      <button
        type="button"
        className="min-h-11 cursor-pointer underline decoration-2 underline-offset-4"
        onClick={async () => {
          const address = new URL(window.location.pathname, window.location.origin);
          address.searchParams.set("carro", car);
          // It only says "copied" when it did.
          await navigator.clipboard.writeText(address.href).then(
            () => setDone(car),
            () => {},
          );
        }}
      >
        {done === car ? copied : copy}
      </button>
      {/* Read out loud. Inside of the button, it would leave the button without a name. */}
      <span role="status" className="sr-only">
        {done === car && copied}
      </span>
    </div>
  );
}
