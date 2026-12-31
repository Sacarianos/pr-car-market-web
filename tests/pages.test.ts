import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { routing } from "@/i18n/routing";

test("every page is on the list that the site map and the checks use", () => {
  const pages = readdirSync("src/app/[locale]", { recursive: true, encoding: "utf8" })
    .filter((file) => /(^|\/)page\.tsx$/.test(file) && !file.startsWith("[...missing]"))
    .map((file) => `/${file.replace(/\/?page\.tsx$/, "")}`);
  expect(pages.sort()).toEqual(Object.keys(routing.pathnames).sort());
});
