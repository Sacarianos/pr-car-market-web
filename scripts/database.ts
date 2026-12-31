/**
 * Builds the online database, or brings it up to date.
 *
 *   node scripts/database.ts           runs the files of database/ that it doesn't have yet
 *   node scripts/database.ts sign-ins  gives new passwords to the website and the laptop
 *
 * The addresses are in ~/.config/pr-car-market, which only you can read: owner.url, which you put
 * there, and website.url and uploader.url, which "sign-ins" writes. The old passwords stop working.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { signInOf, withSignIn } from "./database-address.ts";

const FILES = join(import.meta.dirname, "../database");
const ADDRESSES = join(homedir(), ".config/pr-car-market");

/** Runs with psql. The password goes in its environment, where a list of programs doesn't show it. */
function run(address: string, sql: string, ...more: string[]) {
  const { status, stdout, stderr } = spawnSync(
    "psql",
    [
      "--no-psqlrc",
      "--quiet",
      "--tuples-only",
      "--no-align",
      "--set=ON_ERROR_STOP=1",
      "--file=-",
      ...more,
    ],
    { input: sql, encoding: "utf8", env: { ...process.env, ...signInOf(address) } },
  );
  if (status !== 0) throw new Error(stderr || "psql is missing");
  return stdout.trim();
}

const owner = readFileSync(join(ADDRESSES, "owner.url"), "utf8").trim();
const [job] = process.argv.slice(2);

if (job === "sign-ins") {
  mkdirSync(ADDRESSES, { recursive: true, mode: 0o700 });
  for (const role of ["website", "uploader"]) {
    const password = randomBytes(32).toString("hex");
    const address = withSignIn(owner, role, password);
    run(owner, `alter role ${role} login password '${password}'`);
    const found = run(address, "select current_user");
    if (found !== role) throw new Error(`The new address signs in as ${found}, not as ${role}`);
    const file = join(ADDRESSES, `${role}.url`);
    writeFileSync(`${file}.new`, `${address}\n`, { mode: 0o600 });
    renameSync(`${file}.new`, file);
    console.log(`saved ${file}`);
  }
} else if (job === undefined) {
  // Its own schema, so the website and the laptop can't see it.
  run(
    owner,
    `set client_min_messages = warning;
     create schema if not exists upkeep;
     create table if not exists upkeep.done (file text primary key, at timestamptz default now())`,
  );
  const files = readdirSync(FILES).filter((name) => /^\d+-[a-z-]+\.sql$/.test(name));
  for (const file of files.sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10))) {
    if (run(owner, `select 1 from upkeep.done where file = '${file}'`)) {
      console.log(`already there: ${file}`);
      continue;
    }
    const sql = readFileSync(join(FILES, file), "utf8");
    // All of the file or nothing of it.
    run(
      owner,
      `${sql}\n;insert into upkeep.done (file) values ('${file}');`,
      "--single-transaction",
    );
    console.log(`done: ${file}`);
  }
} else throw new Error("Use: database.ts, or database.ts sign-ins");
