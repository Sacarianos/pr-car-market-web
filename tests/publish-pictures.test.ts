import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";

const PNG = Buffer.from("89504e470d0a1a0a00", "hex");

type Files = Record<string, Buffer>;

function folderWith(files: Files): string {
  const folder = mkdtempSync(join(tmpdir(), "pictures-"));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), content);
  }
  return folder;
}

function run(folder: string, env: Record<string, string>) {
  const { status, stdout } = spawnSync("bash", ["scripts/publish-pictures.sh", folder], {
    encoding: "utf8",
    env: { ...process.env, PR: "7", SHA: "abcdef0123456789", GITHUB_REPOSITORY: "o/r", ...env },
  });
  return { status, stdout };
}

/** The comment it would post for these files, without publishing anything. */
const publish = (files: Files) => run(folderWith(files), { DRY_RUN: "1" });

/** A stand-in for GitHub: a git repo on disk, and a `gh` that only writes down what it is told. */
function fakeGitHub() {
  const home = mkdtempSync(join(tmpdir(), "github-"));
  const git = (...args: string[]) => spawnSync("git", args, { encoding: "utf8" }).stdout;
  git("init", "--quiet", "--bare", join(home, "o/r.git"));
  const command = (name: string, script: string) => {
    writeFileSync(join(home, name), `#!/usr/bin/env bash\n${script}\n`);
    chmodSync(join(home, name), 0o755);
  };
  command("gh", `echo "$@" >> ${home}/said`);
  return {
    command,
    saved: () =>
      git("-C", join(home, "o/r.git"), "ls-tree", "-r", "--name-only", "pr-evidence").split("\n"),
    said: () => readFileSync(join(home, "said"), "utf8"),
    publish: (pr: string, sha = "abcdef0123456789") =>
      run(folderWith({ "start.phone.after.png": PNG }), {
        PR: pr,
        SHA: sha,
        PATH: `${home}:${process.env.PATH}`,
        GIT_CONFIG_COUNT: "1",
        GIT_CONFIG_KEY_0: `url.${home}/.insteadOf`,
        GIT_CONFIG_VALUE_0: "https://github.com/",
      }).status,
  };
}

test("each pull request keeps its latest pictures, next to the others'", () => {
  const github = fakeGitHub();
  expect(github.publish("5")).toBe(0);
  expect(github.publish("6", "aaaaaaaaaaaaaaaa")).toBe(0);
  expect(github.publish("6", "bbbbbbbbbbbbbbbb")).toBe(0);
  expect(github.saved().filter(Boolean)).toEqual([
    "pr-5/abcdef012345/start.phone.after.png",
    "pr-6/bbbbbbbbbbbb/start.phone.after.png",
  ]);
  expect(github.said()).toContain("issues/6/comments");
});

test("a network error stops it and deletes nobody's pictures", () => {
  const github = fakeGitHub();
  github.publish("5");
  const before = github.saved();
  github.command("git", 'case " $* " in *" fetch "*) exit 1;; esac; exec /usr/bin/git "$@"');
  expect(github.publish("6")).not.toBe(0);
  expect(github.saved()).toEqual(before);
});

test("a link to another file is refused", () => {
  const folder = folderWith({});
  symlinkSync("/etc/hostname", join(folder, "start.phone.after.png"));
  expect(run(folder, { DRY_RUN: "1" }).status).toBe(1);
});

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
