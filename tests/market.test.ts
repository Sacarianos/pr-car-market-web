import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const marketWith = (settings: Record<string, string | undefined>) => {
  for (const [name, value] of Object.entries(settings)) vi.stubEnv(name, value);
  return import("../src/data/market");
};

test("a laptop without the address of the database shows made-up cars", async () => {
  const { isSample } = await marketWith({ VERCEL: undefined, DATABASE_URL: undefined });
  expect(isSample).toBe(true);
});

test("Vercel never puts made-up cars online for lack of the address", async () => {
  for (const DATABASE_URL of [undefined, ""]) {
    vi.resetModules();
    await expect(marketWith({ VERCEL: "1", VERCEL_ENV: "preview", DATABASE_URL })).rejects.toThrow(
      "DATABASE_URL is missing in Vercel, for preview",
    );
  }
});
