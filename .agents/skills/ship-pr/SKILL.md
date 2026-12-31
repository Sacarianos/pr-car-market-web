---
name: ship-pr
description: Ship the current branch as a pull request - checks, a look at the pages, a review by a fresh AI, a PR page its reader can judge without code, and the merge. Use for "/ship-pr", "ship this", or "open the PR".
---

# ship-pr

Run the steps in order. If one can't run, say so in the PR.

1. **Rebase.** `git fetch origin && git rebase origin/main`. Commit only what belongs here.
2. **Check.** `pnpm check`. Fix the cause, never the check. After 2 failed attempts, stop and
   report.
3. **Look.** If a visitor could notice the change, follow the `look-at-it` skill. For a new
   page or a redesign, follow `design-loop` too. If this step changed anything, commit it and run
   `pnpm check` again.
4. **Review.** Give the branch name, and nothing else, to a fresh agent that follows the
   `review-branch` skill. In Claude Code that is the `reviewer` agent; pass `model: opus` for data,
   money, privacy, AI, or `.github/`. Fix every P0 and P1, check again, then review once more. Skip
   the review only for docs other than `docs/decisions.md`.
5. **Write the PR page** from `.github/pull_request_template.md`. The reader decides from this page
   alone and doesn't read code. Plain, short words. Real results only, with what wasn't checked.
   Pick who merges:

   | Change | Who merges |
   |---|---|
   | A visitor can see it, or it touches data, money, privacy, or AI | you |
   | It decides what gets checked: `.github/`, the guard, `scripts/pr-page.ts` | you |
   | Tests, docs, and other insides | by itself |

6. **Open it.** `git push -u origin HEAD`, then `gh pr create --body-file .scratch/pr.md`.
7. **Wait for the checks**, then read the pictures comment yourself. After 2 failed attempts at
   the same check, stop and report.
8. **Merge** only a "by itself" PR, pinned to the commit that was checked:
   `gh pr merge <number> --squash --match-head-commit <sha>`. For the others, report the link, what
   to look at, and what needs a decision.
