/**
 * Fails when a pull request page is missing something its reader needs, or claims that it can
 * merge by itself while it changes something people see.
 *
 * Usage: PR_BODY=... node scripts/pr-page.ts <file with the changed paths, one per line>
 */
import { readFileSync } from "node:fs";

const FOR_EVERY_PR = ["What you get", "Risk and undo", "Proof"];
const FOR_THE_OWNER = ["Before and after", "Try it", "You decide"];

/**
 * Only these can merge by themselves. Everything else reaches visitors, data, money, or privacy,
 * or decides what gets checked.
 */
const INSIDE_ONLY = [
  /^docs\/(?!decisions\.md$)/,
  /^(e2e|tests|\.agents\/skills)\//,
  /^scripts\/pictures\.ts$/,
  /^(AGENTS|CLAUDE|README)\.md$/,
  /^(biome|knip|tsconfig)\.json$/,
  /^(playwright|vitest)\.config\.ts$/,
  /^\.gitignore$/,
];

/** The text under each "## Title", without the template's hidden hints and folded details. */
function sections(body: string): Map<string, string> {
  const parts = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<details>[\s\S]*?<\/details>/g, "")
    .split(/^## +/m);
  return new Map(
    parts.slice(1).map((part) => {
      const [title, ...text] = part.split("\n");
      return [title.trim(), text.join("\n").trim()];
    }),
  );
}

export function problems(body: string, changedFiles: string[]): string[] {
  const found: string[] = [];
  const page = sections(body.replaceAll("\r\n", "\n"));
  const owner = /^\*\*Who merges:\*\* you$/im.test(body);
  const itself = /^\*\*Who merges:\*\* by itself$/im.test(body);
  if (owner === itself) found.push('Say "**Who merges:** you" or "**Who merges:** by itself".');

  const seen = changedFiles.filter((file) => !INSIDE_ONLY.some((inside) => inside.test(file)));
  if (itself && seen.length > 0)
    found.push(`This changes more than the project's insides, so you merge it: ${seen.join(", ")}`);

  for (const title of owner ? [...FOR_EVERY_PR, ...FOR_THE_OWNER] : FOR_EVERY_PR)
    if (!page.get(title)) found.push(`The section "${title}" is missing or empty.`);

  const proof = page.get("Proof");
  if (proof && !/^\|[-| :]+\|\n\|.*\w.*\|.*\w.*\|/m.test(proof))
    found.push('"Proof" needs a filled table: what was checked, and what happened.');
  return found;
}

if (import.meta.main) {
  const changed = readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean);
  if (changed.length === 0) throw new Error("No changed files. The list wasn't made correctly.");
  const found = problems(process.env.PR_BODY ?? "", changed);
  for (const problem of found) console.error(`- ${problem}`);
  if (found.length > 0) process.exit(1);
  console.log("The PR page has everything it needs.");
}
