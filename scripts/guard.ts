/**
 * Block the few commands an agent must never run here. Shared by every agent.
 *
 * Claude Code and Codex stop a command when this exits 2 with the reason on stderr.
 * Antigravity ignores exit codes and reads a JSON decision from stdout.
 *
 * This is a seatbelt, not a wall: a determined command can hide from it (`bash -c "..."`).
 * The real lock on `main` is the GitHub ruleset "protect main".
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SITE = "clasificadosonline.com";
const NOT_THE_SITE =
  "Use the car-market command for the site: it waits between pages and stops on a block.";
const NO_FORCE = "Force pushes are blocked. Push a new commit instead.";
const FETCHERS = new Set(["curl", "wget", "http", "https", "xh"]);
const GIT_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree"]);
const PUSH_OPTIONS_WITH_VALUE = new Set(["-o", "--push-option", "--repo", "--receive-pack"]);

type Reason = string | undefined;

/** Split a shell line into simple commands, respecting quotes. Undefined if a quote never ends. */
function splitCommands(line: string): string[][] | undefined {
  const commands: string[][] = [[]];
  let word: string | undefined;
  let quote = "";
  const endWord = () => {
    if (word !== undefined) commands.at(-1)?.push(word);
    word = undefined;
  };
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === "\\" && quote !== "'") {
      const next = line[++i];
      if (next === undefined) return undefined;
      if (next === "\n") continue; // The same command goes on in the next line.
      // Inside double quotes, a backslash only hides a quote or another backslash.
      word = (word ?? "") + (quote && next !== '"' && next !== "\\" ? char : "") + next;
    } else if (quote) {
      if (char === quote) quote = "";
      else word += char;
    } else if (char === "'" || char === '"') {
      quote = char;
      word ??= "";
    } else if (/[;&|()\n]/.test(char)) {
      endWord();
      commands.push([]);
    } else if (/\s/.test(char)) {
      endWord();
    } else {
      word = (word ?? "") + char;
    }
  }
  if (quote) return undefined;
  endWord();
  return commands;
}

/** The last part of a path: `/usr/bin/curl` is `curl`. */
const fileName = (path: string) =>
  path
    .split("/")
    .filter((part) => part && part !== ".")
    .at(-1) ?? "";

function checkPush(args: string[], branch: string): Reason {
  const refs: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (PUSH_OPTIONS_WITH_VALUE.has(arg)) i++;
    else if (arg.startsWith("--force") || /^-[a-z]*f[a-z]*$/i.test(arg)) return NO_FORCE;
    else if (arg === "--all" || arg === "--mirror")
      return "Pushing every branch is blocked. Push your feature branch.";
    else if (!arg.startsWith("-")) refs.push(arg);
  }
  const branches = refs.slice(1);
  if (branches.some((ref) => ref.startsWith("+"))) return NO_FORCE;
  const targets = branches.map((ref) =>
    ref
      .split(":")
      .at(-1)
      ?.replace(/^refs\/heads\//, ""),
  );
  if (targets.length === 0) targets.push("HEAD");
  if (targets.includes("main") || (branch === "main" && targets.includes("HEAD")))
    return "Pushing to main is blocked. Use a branch and the ship-pr skill.";
}

function checkCommand(line: string, branch: string): Reason {
  // A line we can't read is left to the permissions and the GitHub ruleset.
  for (const command of splitCommands(line) ?? []) {
    const start = command.findIndex((word) => !/^\w+=/.test(word));
    if (start < 0) continue;
    const words = command.slice(start);
    const program = fileName(words[0]);
    let args = words.slice(1);
    if (program === "git") {
      while (args[0]?.startsWith("-"))
        args = args.slice(GIT_OPTIONS_WITH_VALUE.has(args[0]) ? 2 : 1);
      const reason = args[0] === "push" && checkPush(args.slice(1), branch);
      if (reason) return reason;
    }
    if (FETCHERS.has(program) && args.join(" ").includes(SITE)) return NOT_THE_SITE;
    const names = words.map(fileName).filter((name) => name !== ".env.example");
    if (names.some((name) => name === ".env" || name.startsWith(".env.")))
      return "Files with secrets (.env) are off limits. Ask if a value seems to be missing.";
  }
}

const currentBranch = (folder: string) =>
  spawnSync("git", ["-C", folder, "branch", "--show-current"], { encoding: "utf8" }).stdout.trim();

function checkTool(tool: string, input: Record<string, unknown>, folder: string): Reason {
  if (tool === "Bash" || tool === "run_command")
    return checkCommand(String(input.command || input.CommandLine || ""), currentBranch(folder));
  const urls = Object.entries(input).filter(([key]) => key.toLowerCase() === "url");
  if (urls.some(([, url]) => String(url).includes(SITE))) return NOT_THE_SITE;
}

const event = JSON.parse(readFileSync(0, "utf8"));
const folder = event.cwd || event.workspacePaths?.[0] || ".";
if (event.toolCall) {
  // Antigravity
  const reason = checkTool(event.toolCall.name ?? "", event.toolCall.args ?? {}, folder);
  console.log(JSON.stringify(reason ? { decision: "deny", reason } : { decision: "allow" }));
} else {
  const reason = checkTool(event.tool_name ?? "", event.tool_input ?? {}, folder);
  if (reason) {
    console.error(reason);
    process.exitCode = 2;
  }
}
