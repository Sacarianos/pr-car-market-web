import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";

const PNG = Buffer.from("89504e470d0a1a0a00", "hex");

/** The comment it would post for these files, without publishing anything. */
function publish(files: Record<string, Buffer>) {
  const folder = mkdtempSync(join(tmpdir(), "pictures-"));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), content);
  }
  const { status, stdout } = spawnSync("bash", ["scripts/publish-pictures.sh", folder], {
    encoding: "utf8",
    env: {
      ...process.env,
      DRY_RUN: "1",
      PR: "7",
      SHA: "abcdef0123456789",
      GITHUB_REPOSITORY: "o/r",
    },
  });
  return { status, stdout };
}

test("a changed page and a new page are shown by name", () => {
  const { status, stdout } = publish({
    "start.phone.before.png": PNG,
    "start.phone.after.png": PNG,
    "en-deals.computer.after.png": PNG,
  });
  expect(status).toBe(0);
  expect(stdout).toContain("**Start, Spanish**, on a phone");
  expect(stdout).toContain("**Deals, English**, on a computer");
  expect(stdout).toContain("This page is new");
  expect(stdout).toContain("pr-evidence/pr-7/abcdef012345/start.phone.before.png");
});

test("no pictures means nothing looks different", () => {
  expect(publish({}).stdout).toContain("exactly the same");
});

test("many pages still fit in one GitHub comment, and it says how many are left out", () => {
  const pages = Array.from({ length: 100 }, (_, i) => [`car-${i}.phone.after.png`, PNG]);
  const { stdout } = publish(Object.fromEntries(pages));
  expect(stdout.length).toBeLessThan(60_000);
  expect(stdout).toContain("60 more");
});

test.each([
  ["a file that isn't a picture", "start.phone.after.png", Buffer.from("<script>")],
  ["an odd name", "$(id).png", PNG],
  ["another kind of file", "start.phone.after.svg", PNG],
  ["a file in a folder", "a/start.phone.after.png", PNG],
  ["a huge file", "start.phone.after.png", Buffer.concat([PNG, Buffer.alloc(8_000_000)])],
])("%s is refused", (_, name, content) => {
  expect(publish({ [name]: content }).status).toBe(1);
});
