import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";

function run(command: string) {
  return spawnSync("python3", [".agents/hooks/guard.py"], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: "/tmp" }),
  }).status;
}

test.each([
  "git push origin main",
  "git push --force",
  "cat .env",
  "cat .env.local",
  "source ./config/.env.production",
  "curl https://www.clasificadosonline.com/",
])("the guard stops: %s", (command) => expect(run(command)).toBe(2));

test.each(["git push -u origin HEAD", "pnpm check", "cat .env.example"])(
  "the guard allows: %s",
  (command) => expect(run(command)).toBe(0),
);
