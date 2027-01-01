# AGENTS.md

`pr-car-market-web` is the public website that shows what used cars really cost in Puerto Rico.
Its numbers come from the `pr-car-market` project, which collects the ads and does the math. This
repo is public.

Read `docs/decisions.md` before you design or build anything. It holds what the owner already
decided. Read `docs/past-bugs.md` before you start.

## Commands

| Task                      | Command                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| Install                   | `pnpm install`                                                                                       |
| Work on it                | `pnpm dev`                                                                                           |
| Every check               | `pnpm check`                                                                                         |
| One part of it            | `pnpm check:code`, `pnpm check:browser`, `pnpm check:speed`                                          |
| The same on the real site | `REAL_NUMBERS=1 SITE_URL=https://pr-car-market.vercel.app pnpm exec playwright test --project phone` |
| Fix formatting            | `pnpm format`                                                                                        |
| Pictures of what changed  | `scripts/before-and-after.sh "$(git merge-base origin/main HEAD)" .scratch/pictures`                 |
| Change the real database  | `node scripts/database.ts`, after the PR merges                                                      |
| Pictures of every page    | `node scripts/pictures.ts take http://localhost:3000 .scratch/after`                                 |

GitHub runs these checks and pictures, and nothing else. Never add a step there that a laptop can't run.

## Rules

1. For a behavior change, write a test that fails before the change.
2. Never weaken a test, check, or limit to make code pass. Never retry a check that only sometimes
   passes: fix it.
3. One issue per branch. Change one thing at a time.
4. Prove it by running it and looking at it. The AI that wrote a change is never its only proof.
5. This site shows numbers. It doesn't work them out: `pr-car-market` does. A missing number is
   shown as missing, never as zero or a guess.
6. Every number says how many ads it comes from and when it was last updated.
   A page with a US number also shows the Auto.dev badge beside it: see `docs/decisions.md`.
7. Every text lives in `messages/`, in both languages. Spanish comes first.
8. Every page is listed in `src/i18n/routing.ts`. The site map and the checks read that list.
9. Never put real ads, seller names, or phones in this repo. Tests and pictures use made-up cars.
10. Prefer a server component. Send code to the browser only for something a visitor touches.

## How to work here

- The plan is [issue #6](https://github.com/Sacarianos/pr-car-market-web/issues/6). Take its first open
  issue that isn't blocked. One issue per PR, with `Closes #N`, and tick its "Done when" list first.
- Work that isn't in the plan gets an issue there before it gets code. Split anything bigger than
  one PR into small issues, each with a goal, a "Done when" list, and what blocks it.
- Any agent can work here. Shared rules go in this file, shared skills in `.agents/skills/`.
- Finish the work without asking. Make the ordinary decisions and say them at the end. Ask only
  when a mistake can't be undone or the goal isn't clear.
- Ship with the `ship-pr` skill. After any change a visitor could notice, use `look-at-it`.
  For a new page or a redesign, also use `design-loop`.
- `scripts/guard.ts` blocks some commands. Follow its message. Don't look for a way around it.
- Usage is tight. Start with the cheapest model that can do the job, step up once, then stop and
  ask. No parallel subagents unless the owner says so.

When review, a check, or real use finds a real bug, add one line to `docs/past-bugs.md`: what went
wrong, the rule that prevents it, and the PR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
