import { chromium, expect, test } from "@playwright/test";
import lighthouse, { type Result } from "lighthouse";
import { everyPage } from "./pages";

const RUNS = 3;
const PORT = 9333;

const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];

// Lighthouse pretends to be a mid-range phone on a slow connection.
test("every page is fast on a slow phone", async ({ baseURL }) => {
  test.setTimeout(600_000);
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
  try {
    for (const path of await everyPage(baseURL ?? "")) {
      const reports: Result[] = [];
      for (let run = 0; run < RUNS; run++) {
        const result = await lighthouse(new URL(path, baseURL).href, {
          port: PORT,
          logLevel: "error",
          onlyCategories: ["performance", "best-practices", "seo"],
        });
        if (!result || result.lhr.runtimeError) throw new Error(`Lighthouse failed on ${path}`);
        reports.push(result.lhr);
      }
      const score = (name: string) => middle(reports.map((r) => r.categories[name].score ?? 0));
      const measure = (name: string) =>
        middle(reports.map((r) => r.audits[name].numericValue ?? Number.POSITIVE_INFINITY));
      const found = {
        speed: score("performance"),
        practices: score("best-practices"),
        search: score("seo"),
        secondsToMainContent: measure("largest-contentful-paint") / 1000,
        jumping: measure("cumulative-layout-shift"),
        kilobytes: measure("total-byte-weight") / 1000,
      };
      console.log(path, JSON.stringify(found));
      await test.step(path, () => {
        expect.soft(found.speed, `${path} speed score`).toBeGreaterThanOrEqual(0.9);
        expect.soft(found.practices, `${path} good practices score`).toBeGreaterThanOrEqual(0.95);
        expect.soft(found.search, `${path} search engine score`).toBeGreaterThanOrEqual(0.95);
        expect
          .soft(found.secondsToMainContent, `${path} seconds until the main content shows`)
          .toBeLessThanOrEqual(2.5);
        expect.soft(found.jumping, `${path} content jumping around`).toBeLessThanOrEqual(0.1);
        expect.soft(found.kilobytes, `${path} total download, KB`).toBeLessThanOrEqual(600);
      });
    }
  } finally {
    await browser.close();
  }
});
