import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { problems } from "../scripts/pr-page";

const table = "| Check | Result |\n|---|---|\n| Links | None dead |";
const inside = `**Who merges:** by itself\n\n## What you get\nFaster checks.\n\n## Risk and undo\nLow.\n\n## Proof\n${table}\n`;
const forOwner = `${inside.replace("by itself", "you")}\n## Before and after\nBelow.\n\n## Try it\n1. Open it.\n\n## You decide\nNothing.\n`;

test("complete pages pass", () => {
  expect(problems(inside, ["tests/a.test.ts", "docs/past-bugs.md", "scripts/pictures.ts"])).toEqual(
    [],
  );
  expect(problems(forOwner, ["src/app/globals.css"])).toEqual([]);
  expect(problems(forOwner.replaceAll("\n", "\r\n"), ["messages/es.json"])).toEqual([]);
});

test.each([
  "src/app/[locale]/page.tsx",
  "messages/es.json",
  "public/car.jpg",
  "drizzle/0001.sql",
  "next.config.ts",
  "package.json",
  "a-new-folder/file.ts",
  "docs/decisions.md",
  ".github/workflows/ci.yml",
  ".agents/hooks/guard.py",
  "scripts/pr-page.ts",
  "scripts/upload.ts",
])("a change to %s can't merge by itself", (file) => {
  expect(problems(inside, ["docs/a.md", file]).join()).toContain(file);
});

test("a missing, empty, or untouched section is reported", () => {
  expect(problems(forOwner.replace("## Try it", "## Something"), []).join()).toContain("Try it");
  expect(problems(forOwner.replace("1. Open it.", ""), []).join()).toContain("Try it");
  expect(problems(forOwner.replace("1. Open it.", "<!-- 3 things -->"), []).join()).toContain(
    "Try it",
  );
});

test("proof without a table, and a page that doesn't say who merges, are reported", () => {
  expect(problems(inside.replace(table, "It works."), []).join()).toContain("table");
  expect(problems(inside.replace("**Who merges:** by itself", ""), []).join()).toContain(
    "Who merges",
  );
  expect(problems("", []).length).toBeGreaterThan(3);
});

test("the untouched template counts as an empty page", () => {
  const template = readFileSync(".github/pull_request_template.md", "utf8");
  const filled = template.replace(/<!-- "you".*-->/, "you");
  expect(problems(filled, [])).toHaveLength(6);
});
