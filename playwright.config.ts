import { defineConfig, devices } from "@playwright/test";

const url = process.env.SITE_URL ?? "http://localhost:3100";

/** The real numbers have checks of their own. The others know the made-up cars by name. */
const PAGES = [
  "site.spec.ts",
  "versus.spec.ts",
  ...(process.env.REAL_NUMBERS ? ["real.spec.ts"] : ["home.spec.ts", "car.spec.ts"]),
];

export default defineConfig({
  testDir: "e2e",
  // A check that only passes sometimes is broken. Fix it, never retry it.
  retries: 0,
  forbidOnly: true,
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [
    { name: "computer", testMatch: PAGES, use: devices["Desktop Chrome"] },
    { name: "phone", testMatch: PAGES, use: devices["Pixel 7"] },
    { name: "speed", testMatch: "speed.spec.ts" },
  ],
  // With SITE_URL set, the same checks run against a site that is already online.
  webServer: process.env.SITE_URL
    ? undefined
    : { command: "pnpm start -p 3100", url, reuseExistingServer: false },
});
