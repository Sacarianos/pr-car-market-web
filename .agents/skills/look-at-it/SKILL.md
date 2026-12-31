---
name: look-at-it
description: Look at every changed page the way a visitor would, on a phone and a computer, in both languages, and fix what looks wrong. Use after any change to a page, its text, or its style, and before opening a PR.
---

# look-at-it

A page isn't done until you have seen it.

1. Take pictures of what changed: 
   `scripts/before-and-after.sh "$(git merge-base origin/main HEAD)" .scratch/pictures`. Use a new folder each time.
2. Open every picture of a changed page. For each one, write down what you see: the first thing
   the eye lands on, anything cut off, crowded, misaligned, or hard to read.
3. Try it as a visitor: click everything new, use only the keyboard, and turn on reduced motion.
   Try the longest car name, a missing value, an empty list, and one car with too few ads.
4. Read the Spanish out loud. It's Puerto Rico Spanish: `carro`, `millas`, `guagua` where people
   say it, `tú`, and dollars as `$12,500`. Write each language on its own. Never translate word
   by word.
5. Check it against `docs/decisions.md` and the `web-design-guidelines` skill. Where they
   disagree, `docs/decisions.md` wins.
6. Fix, then take the pictures again. Stop when a fresh look finds nothing.

Report what you saw, what you fixed, and what you left.
