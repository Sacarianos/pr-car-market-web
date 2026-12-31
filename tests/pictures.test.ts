import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PNG } from "pngjs";
import { expect, test } from "vitest";

/** Which pictures are kept when a page goes from one gray to another. */
function compare(before: number, after: number): string[] {
  const home = mkdtempSync(join(tmpdir(), "compare-"));
  for (const [folder, gray] of Object.entries({ before, after })) {
    const picture = new PNG({ width: 20, height: 20 });
    picture.data.fill(gray).forEach((_, i, data) => {
      if (i % 4 === 3) data[i] = 255;
    });
    mkdirSync(join(home, folder));
    writeFileSync(join(home, folder, "start.phone.png"), PNG.sync.write(picture));
  }
  const [a, b, changed] = ["before", "after", "changed"].map((name) => join(home, name));
  expect(spawnSync("node", ["scripts/pictures.ts", "compare", a, b, changed]).status).toBe(0);
  return readdirSync(changed).sort();
}

test("even a faint color change counts as different", () => {
  expect(compare(255, 252)).toEqual(["start.phone.after.png", "start.phone.before.png"]);
  expect(compare(255, 255)).toEqual([]);
});
