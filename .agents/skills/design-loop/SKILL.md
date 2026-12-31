---
name: design-loop
description: Improve a page's design with rounds of fresh UI/UX experts. For whoever made the page. Use for a new page or a redesign, before opening its PR.
---

# design-loop

For whoever made the page. The expert and you never talk: it sees only the page, and you see only
its report.

1. **Get it ready.** Finish `look-at-it` first, so the expert doesn't spend a round on what you
   could see yourself. Run the page from a production build on a free port.
2. **Ask a fresh expert** to follow the `design-review` skill. In Claude Code that is the
   `design-reviewer` agent. Tell it only:
   - the page's address in both languages, and to leave that server running;
   - what the page is for, in the owner's words;
   - what is out of scope, such as made-up numbers or pages that don't exist;
   - a new folder in `.scratch/` for its pictures.

   Never tell it the round, earlier scores, what you changed, or the bar. Don't write the bar where
   it can see it, such as `docs/decisions.md` or the description of this skill.
3. **Does it pass?** Yes, when every category has at least an 8 and there is no MUST.
4. **If not, fix** every MUST, then each SHOULD in a category under 8. See each problem yourself
   first: the expert can be wrong. A behavior fix needs a failing test first. Leave TASTE alone.
   Never undo something the owner asked for.
5. **Go again** with a new expert, up to 3 rounds. Before each one, stop your server by its process
   ID, build again, and start it, so nobody scores the old page. After the third round, stop, also
   without a pass, and let the owner look. A page never waits for a perfect score.
6. **Stop your server** by its process ID, whether the page passed or not.

Scores move about half a point by themselves. Don't chase a half point, and don't add things to
raise a score: if two experts ask for opposite things, keep what you have.

Put in the PR: the scores of every round, what you didn't fix and why, and the LATER list. LATER
things that no issue covers get one. If the page changed after its last score, say so.
When the owner then notices something that no expert did, add it to "Look with the owner's eyes" in
`design-review`.
