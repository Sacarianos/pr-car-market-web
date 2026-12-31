import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Everything except Next.js files and addresses with a dot, such as sitemap.xml.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
