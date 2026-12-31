"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

/** The name of the site. On Home it leads to the top, and the picked car and town stay. */
export function HomeLink({ className, children }: { className: string; children: ReactNode }) {
  return (
    <Link
      href="/"
      className={className}
      onClick={(event) => {
        const { origin, pathname } = window.location;
        if (event.currentTarget.href.replace(/\/$/, "") !== (origin + pathname).replace(/\/$/, ""))
          return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.scrollTo({ top: 0 });
      }}
    >
      {children}
    </Link>
  );
}
