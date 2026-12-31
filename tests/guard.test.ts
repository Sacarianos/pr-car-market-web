import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

const onMain = mkdtempSync(join(tmpdir(), "guard-"));
execFileSync("git", ["init", "-q", "-b", "main", onMain]);

const guard = (event: object) =>
  spawnSync("node", ["scripts/guard.ts"], { input: JSON.stringify(event), encoding: "utf8" });

const run = (command: string, cwd = tmpdir()) =>
  guard({ tool_name: "Bash", tool_input: { command }, cwd });

test.each([
  ["git push origin main", "Pushing to main"],
  ["git push origin HEAD:refs/heads/main", "Pushing to main"],
  ["cd web && git -C . push origin main", "Pushing to main"],
  ["git push --force", "Force pushes"],
  ["git push -uf origin work", "Force pushes"],
  ["git push origin +work", "Force pushes"],
  ["git push origin \\\n  main", "Pushing to main"],
  ["git push --all", "Pushing every branch"],
  ["cat .env", "secrets"],
  ["cat .env.local", "secrets"],
  ['cat "$HOME/web/.env"', "secrets"],
  ["source ./config/.env.production", "secrets"],
  ["echo hi\ncat .env", "secrets"],
  ["curl https://www.clasificadosonline.com/", "car-market"],
  ["KEY=1 /usr/bin/curl -s https://www.clasificadosonline.com/", "car-market"],
])("the guard stops: %s", (command, reason) => {
  const result = run(command);
  expect(result.stderr).toContain(reason);
  expect(result.status).toBe(2);
});

test.each([
  "git push -u origin HEAD",
  "git push -o main origin work",
  "git commit -m 'stop; git push --force'",
  "pnpm check",
  "cat .env.example",
  "curl https://example.com",
  "echo 'a quote that never ends",
])("the guard allows: %s", (command) => {
  const result = run(command);
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
});

test("a plain push is stopped on main and allowed anywhere else", () => {
  expect(run("git push", onMain).status).toBe(2);
  expect(run("git push").status).toBe(0);
});

test("opening the ads site with a web tool is stopped", () => {
  const open = (url: string) => guard({ tool_name: "WebFetch", tool_input: { url } }).status;
  expect(open("https://www.clasificadosonline.com/")).toBe(2);
  expect(open("https://example.com/")).toBe(0);
});

test("Antigravity gets its answer as text", () => {
  const ask = (CommandLine: string) => {
    const toolCall = { name: "run_command", args: { CommandLine } };
    const result = guard({ toolCall, workspacePaths: [tmpdir()] });
    expect(result.status).toBe(0);
    return JSON.parse(result.stdout);
  };
  expect(ask("git push --force")).toMatchObject({
    decision: "deny",
    reason: expect.stringContaining("Force"),
  });
  expect(ask("pnpm check")).toEqual({ decision: "allow" });
});

/** The command each app runs before a tool, from its own settings file. */
const hookOf = (file: string) => {
  const settings = JSON.parse(readFileSync(file, "utf8"));
  return (settings.hooks ?? settings.guard).PreToolUse[0].hooks[0].command as string;
};
const start = (file: string, event: object, options: { PATH?: string; cwd?: string } = {}) =>
  spawnSync("/bin/sh", ["-c", hookOf(file)], {
    input: JSON.stringify(event),
    encoding: "utf8",
    cwd: options.cwd,
    env: {
      ...process.env,
      CLAUDE_PROJECT_DIR: process.cwd(),
      PATH: options.PATH ?? process.env.PATH,
    },
  });
const withoutNode = mkdtempSync(join(tmpdir(), "no-node-"));

test.each([".claude/settings.json", ".codex/hooks.json"])("%s runs the guard", (file) => {
  const event = (command: string) => ({ tool_name: "Bash", tool_input: { command } });
  expect(start(file, event("git push --force")).status).toBe(2);
  expect(start(file, event("pnpm check")).status).toBe(0);
  // A guard that can't start must stop the command, not let it through.
  expect(start(file, event("pnpm check"), { PATH: withoutNode }).status).toBe(2);
});

test.each([".", ".agents"])(".agents/hooks.json runs the guard from %s", (cwd) => {
  const event = (CommandLine: string) => ({
    toolCall: { name: "run_command", args: { CommandLine } },
  });
  const answer = (command: string, PATH?: string) =>
    JSON.parse(start(".agents/hooks.json", event(command), { cwd, PATH }).stdout).decision;
  expect(answer("git push --force")).toBe("deny");
  expect(answer("pnpm check")).toBe("allow");
  expect(answer("pnpm check", withoutNode)).toBe("deny");
});
