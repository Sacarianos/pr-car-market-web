# Past bugs

One line for each real bug: what went wrong, the rule that prevents it, and the PR.

- The language button left `/es` in the address bar after going back to Spanish. Test the address
  as well as the page. (#1)
- The speed tool took Linux on Windows for Windows and left browser folders in the project, which
  broke the next build. After adding a tool, run `git status`. (#1)
