# Past bugs

One line for each real bug: what went wrong, the rule that prevents it, and the PR.

- The language button left `/es` in the address bar after going back to Spanish. Test the address
  as well as the page. (#1)
- The speed tool took Linux on Windows for Windows and left browser folders in the project, which
  broke the next build. After adding a tool, run `git status`. (#1)
- The "skip to content" link showed up on top of the site's name, with no background. The
  accessibility tool can't see that, so look at the page after pressing Tab. (#1)
- Wrong addresses with a dot, such as `/toyota-3.5`, got a bare English error page. Test odd
  addresses too. (#1)
- Text in the same color as its background passed the accessibility check: axe calls it "not sure",
  and we only read "wrong". Break a new check on purpose before trusting it. (#1)
- An untouched PR template passed as a complete page. Test a check with an empty input. (#1)
- The "before" pictures were taken from the newest `main`, not from the version the change started
  from, so other people's changes would have looked like this one's. (#3)
- `publish || publish` made bash ignore errors inside `publish`, so a network error could have deleted
  other pull requests' pictures. Test what a script does when a step fails. (#3)
- Two shades of a color counted as "exactly the same". Test a check with the smallest change it
  should notice. (#3)
- The guard let a push to `main` through when the command went over two lines with a `\`. Test a
  blocked command in each way a shell lets you write it. (#25)
- Auto.dev's own badge code leaves a cookie on every visitor. Load it from `www.auto.dev` with
  `crossOrigin="anonymous"`, and run the cookie test after adding anything from another site. (#23)
- The big headline ran off the side of the phone with one car and fit with another. Test every car, at
  every width. (#23)
- On tablets, the car that stays on top covered the row a keyboard was on. Test anything that sticks
  to the screen at tablet sizes too. (#23)
- A car tapped before the page finished loading stayed picked while the headline showed another one.
  Test what a visitor can touch before the code arrives. (#23)
- Going back with Shift+Tab put the keyboard on the badge, hidden behind the car that stays on top.
  Test the keyboard in both directions. (#23)
- The car's first movement started with a red bar on both cars, even the US one. Look at the first
  moment of a movement, not only its end. (#23)
- The same made-up price said 40 ads in one place and 142 in another. When two parts of a page show
  the same number, a test compares its ads too. (#23)
- After a language change, a tap on a car did nothing. Next.js keeps the page you left alive, and both
  pages had buttons with the same `name`. Names that group things come from `useId`. (#23)
- Picking a car in one part of the page left another part on a different car. One page has one picked
  car, and the address has it too. (#23)
- Picking a car made the page jump about 30 pixels, though no section changed its size: the browser
  scrolls to make up for letters that change size. Check the scroll, not only the layout. (#23)
- After a language change, a link inside the page led nowhere: both pages had a place with the same
  `id`. Those carry the language, as in `finding-es`. (#23)
- On a narrow phone, the prices in a picture ran into each other. Check that words side by side
  never touch, not only that they fit on the screen. (#23)
- The link to the comparison landed on a car still half stretched, with its full price written on it.
  A drawing that moves with the scroll must be done when all of it is on the screen. (#23)
- A button had no name for a screen reader: text inside `role="status"` doesn't count as one. Put the
  spoken text beside the button. (#23)
- A long headline made its column wider, so the text beside it took another line and the page moved.
  In a grid, a column of `1fr` grows with its content: write `minmax(0, 1fr)`. (#23)
- With letters at twice the size, as a phone can write them, words ran past the screen. Check that
  size too, and let side-by-side parts wrap. (#23)
- A town picked before the page's code arrived kept its name, with the number of another town. Every
  list needs its own test of a choice made before the code arrives. (#23)
- On a narrow phone, the prices by year hid every other year, so a year without a price looked blank.
  Never hide a number to make room: make the letters narrower, and test every number at 320 wide. (#23)
- With a car already picked, a tap on a most listed car showed the new one and left the old one in the
  address, because following a link writes the old one again. Test each way to pick a car after
  another one was picked, and look at the address too. (#23)
- A tap on a most listed car didn't go up to the search when the address already led there: a browser
  doesn't move for an address that stays the same. Test a link twice in a row. (#23)
- After leaving the site and pressing Back, the page showed another year: the browser fills in lists and
  buttons by itself, and the page took that for a visitor's choice. Turn it off with
  `autoComplete="off"`, and test leaving and coming back. (#23)
- A car that doesn't exist answered "200, all good" the first time someone asked for it, and 404 after
  that. Such a page needs `ensureStatic = "navigation"`, and its test asks for a new address each time.
  (#29)
- Scrolling a phone with a finger on the slider changed the miles and the price. The browser cancels a
  touch that turns into a scroll, so put the old value back on `pointercancel`, and test with a finger
  that goes up. (#29)
- A drawing copied from Home kept its fade-out, and vanished while it was still on the screen. Scroll
  through every new page at phone and tablet sizes with movement turned on. (#29)
- The ring that shows where a keyboard is was dark blue on dark blue: inside of a small car, "paper" is
  the color behind it. Test the color of the ring on each background. (#29)
- With six years instead of five, prices ran into each other. Letters that share a row get their size
  from the room each one has. (#29)
- A quick tap on another car after sliding the miles did nothing, or gave that car the old one's year:
  the page wrote its address 0.2 seconds later, over the tap. An address that changes while another page
  loads makes Next.js forget that page. Write it right away, never with a timer. (#29)
- Coming back to a car or to Home by a link showed the year or town picked before, with nothing in the address:
  Next.js keeps a page as it was. Leave a page, come back by a link, and compare it with a reload. (#29)
- The charts of a car moved up or down when a tap on them picked a year without a price, or with a longer
  text over them. Keep room for the longest text, and test the place of what gets tapped. (#29)
- The rules of the database let in a phone with other spaces or as an address, and a seller's name as a
  "reason". Say which characters are fine instead of which aren't, and use a fixed list where one is
  possible. (#33)
- The same rules refused real numbers that the made-up cars never have: a Camry with a gap but no
  example, and a price column under $0. Try new rules on the laptop's real ads before they merge. (#33)
- A missing number passed inside of a list, and a US price from 1 ad got in: in Postgres, a check that
  can't be answered passes. Test each rule with a missing value too. (#33)
- The script that sets up the database could save the owner's password as the website's, and dropped
  "channel_binding" from the address. Sign in with each new address before saving it. (#33)
- A price drop that the ads can't show arrived as $0, because the table asked for a number whenever the
  miles were known. Let each number be missing by itself. (#34)
- Every car started at 50,000 miles, and a 2025 almost never has that many. Start each year with the
  miles its ads usually have, and ask of any made-up default if a real car is like that. (#36)
- A year picked before the code arrived dropped the miles of a shared link, but not from the address,
  so a reload changed the price. Test a page with a full address too, and reload it. (#36)
- A test waited for an address that the page before already had, so on a slow computer it went on too
  soon and failed on `main`. Wait for something only the next page has. (#37)
- The difference in dollars was written on the car, blue on blue, so a big one would have lost its
  minus sign. Draw the largest number the real data can hold, not only the sample's. (#39)
- A make picked the moment Home appeared took the year of the car Home starts with, not the one in
  the address. Read the address before the page is drawn (`useLayoutEffect`), not after. (#40)
- Every made-up price fit, but a real price of six digits was
  too wide for a phone. Go through every real car at the narrowest width, not a few. (#40)
- The chart of comparisons moved under the finger after searching a car that isn't in it. The check
  only tried the cars that are always there. Try every car someone can search, too. (#40)
- Vercel built the preview without the address of the database, and the page quietly showed made-up
  cars while every check passed. A missing setting must stop the build online, not hide. (#40)
- With the real years, two prices of a picture touched, though none did with the made-up cars. The rule
  counted places, and not how wide each price is. Check every real car, year, and a few miles. (#41)
- The picture by year showed every year with the same 30,000 miles, so a car of 30 years was almost
  blank: no old car has that few. Look at a new picture with the car that has the most data. (#41)
- "Solo 0 anuncios parecidos" showed on a third of the real cars: the better text went to another message
  with the same name, and no made-up year had 0. Give the made-up cars every odd case of the real. (#41)
- The long road by year gave prices without their number of ads, which the short one has. A second way
  to draw something needs everything the first one says. (#41)
- A model with 9 similar ads and no price said that no year had 8. Say only the reason that the numbers
  prove, and test each one. (#41)
- The search of the list said that a "Toyota Corolla 2021" and a "Nissan Altima" didn't exist: one had a
  year, and the other has a page but no comparison. Search for every car the site knows, written the
  way people write it. (#44)
- With the results under the keyboard of a phone, a search looked like it did nothing. Test a search at
  the height that a keyboard leaves. (#44)
- "The percentage covers every year" and "very few dealer ads" weren't true for every car. Read in
  `pr-car-market` how a number is made before writing a sentence about it. (#44)
- A test tapped a button before the styles arrived, and the page moved under it. When a test holds back
  the code of a page, wait for its styles first. (#44)
- Anything typed in the search went to the page's address, and from there to the server. Only what the
  site recognizes goes in the address. (#44)
- The dashes of Home's road ran through its words when a fifth link made a third lane. A drawing behind a
  list must follow the number of things in it. (#46)
- "About the same" covered every region without a proven difference, also one that could be 10% off. Without
  proof, say that there is no clear difference. (#46)
- Red and blue text passed the color check only where the made-up cars put it. Check each color in every
  place it can land, also on a marked row. (#46)
