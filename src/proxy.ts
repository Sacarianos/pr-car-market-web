import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Everything except files. A new file in `public/` or a new route.ts has to be added here.
  matcher: "/((?!_next/|_vercel/|(?:icon\\.svg|robots\\.txt|sitemap\\.xml)$).*)",
};
