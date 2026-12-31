/**
 * Before-and-after pictures of every page, on a computer and a phone.
 *
 *   node scripts/pictures.ts take <site address> <folder>
 *   node scripts/pictures.ts compare <before folder> <after folder> <folder for what changed>
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { everyPage } from "../e2e/pages.ts";

const SCREENS = { computer: devices["Desktop Chrome"], phone: devices["Pixel 7"] };

/** "/en/deals" becomes "en-deals". The start page has no name of its own. */
const nameOf = (path: string) => path.split("/").filter(Boolean).join("-") || "start";

async function take(site: string, folder: string) {
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const [screen, device] of Object.entries(SCREENS)) {
      const context = await browser.newContext({
        ...device,
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      for (const path of await everyPage(site)) {
        await page.goto(new URL(path, site).href, { waitUntil: "networkidle" });
        await page.screenshot({
          path: join(folder, `${nameOf(path)}.${screen}.png`),
          fullPage: true,
          animations: "disabled",
        });
      }
    }
  } finally {
    await browser.close();
  }
}

function looksTheSame(before: string, after: string): boolean {
  const [a, b] = [before, after].map((file) => PNG.sync.read(readFileSync(file)));
  if (a.width !== b.width || a.height !== b.height) return false;
  return pixelmatch(a.data, b.data, undefined, a.width, a.height, { threshold: 0.1 }) === 0;
}

function compare(before: string, after: string, changed: string) {
  mkdirSync(changed, { recursive: true });
  const names = new Set([...readdirSync(before), ...readdirSync(after)]);
  for (const name of [...names].sort()) {
    const [old, now] = [join(before, name), join(after, name)];
    if (existsSync(old) && existsSync(now) && looksTheSame(old, now)) continue;
    const save = (from: string, label: string) =>
      existsSync(from) && copyFileSync(from, join(changed, name.replace(/png$/, `${label}.png`)));
    save(old, "before");
    save(now, "after");
    console.log(`changed: ${name}`);
  }
}

const [job, ...folders] = process.argv.slice(2);
if (job === "take" && folders.length === 2) await take(folders[0], folders[1]);
else if (job === "compare" && folders.length === 3) compare(folders[0], folders[1], folders[2]);
else throw new Error("Use: pictures.ts take <site> <folder> | compare <before> <after> <changed>");
