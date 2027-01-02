# What was decided

The owner decided these in December 2026. Change one only when the owner says so.

## What it is

A public portfolio website, not a business. Name: **Puerto Rico Car Market**. Tagline: **¿Cuánto
vale de verdad?** Spanish first, with an English button.

| Page          | What a visitor gets                                                           |
| ------------- | ----------------------------------------------------------------------------- |
| Home          | A search for any car and year, then a taste of everything else the site shows |
| Car           | What one model is worth by year and miles, and its safety record and costs    |
| Here vs. US   | Which cars cost more here than in the United States, and which cost less      |
| Deals         | Ads priced well under similar cars, with a link to the ad                     |
| Check a price | Type a car and a price, get a verdict                                         |
| Budget        | What you can spend, from your pay                                             |
| Helper        | An AI that helps you choose a car                                             |
| How it works  | Where the numbers come from and what they can't tell you                      |
| About         | Why it was built, and friendly suggestions for ClasificadosOnline             |

## How it looks

The owner wants it to look amazing, so design gets the most effort.

- **"Data story"** everywhere: Archivo, dark blue `#101c3a` on `#eef1f4`. A big headline says the
  finding, such as "Un Civic usado pide 28% más aquí." On Home, the headline is the search. Charts are
  made of small cars where they can be. Red `#e2341d` means more expensive, blue
  `#1467d8` means cheaper. Never use those two for anything else, and never color alone.
  One exception, asked for by the owner: red lines and arrows on the search boxes of Home.
- **The car that stretches** stays whole. The red part, for more expensive, goes in front of it.
- **"Windshield"** once per car page: the price in white on dark glass `#123842`, like at a car lot. It
  uses the straight numbers of the rest of the site. Yellow brush letters looked like a cartoon ad to
  the first visitor who saw them.
- **On a car page,** yellow `#ffe838` marks only what the visitor picked. The car on
  the road of the miles has no box around it: a label says to move it.

## How it sounds

- "Un" or "una" goes by the kind of car: "una" for an SUV, a pickup, and a van. A Jeep, a MINI, and a
  Kia Soul are always "un".
- A car always has its make and its model, such as "Toyota Corolla 2021". The search has a list for each.
- Few words. If a sentence works without a word, take the word out.
- "What" is only for a question, and only on purpose. The same goes for "lo que" and "qué" in Spanish.

## How the numbers work

- **The ads come from ClasificadosOnline.** Every page with real numbers from our ads says so.
- The laptop collects ads twice a week, does all the math, and uploads only finished numbers. The
  website never collects and never calculates a market number.
- **Fair price:** the middle half of similar ads, adjusted for year and miles. Fewer than 8 similar
  ads means no verdict.
- **Used, here vs. US:** the asking price here against the US asking price for the same version,
  year, and miles. Dealers only on both sides: Auto.dev has no private sellers, and ours ask less.
  Nothing added. No score without a matching version and 8 local ads.
- **New, here vs. US:** the asking price here against the US sticker price plus Puerto Rico's tax.
  No shipping.
- **Deals** show year, make, model, miles, price, town, dealer or private, the link, and the day it
  was last checked. An ad 40% or more under the middle says "check it carefully". An ad not checked
  for 10 days is hidden.
- US prices come from Auto.dev once a month.
- **Real or made up:** with `DATABASE_URL`, Home and the pages of the cars show the real numbers.
  Without it, as in the checks and on a laptop, they show made-up cars and say so. On Vercel, a build
  without it fails. An example of a page to come keeps its own label.
- **A car gets a page** when any of its years has a price by miles. The address of any other car says
  why it has none, and search engines skip it. Home and the list under "Otros carros" lead to every
  model.
- **The Ford Bronco has no price.** Most of its ads don't say if it is the Bronco Sport, and the ones
  that do are the priciest. Its page says so.
- **The picture by year** has each year with its usual miles until the visitor moves the car. An old car
  with few miles almost never has a price. Its headline has two prices of the picture: the drop per
  year that the laptop sends often disagrees with them.
- **More than 6 years** don't fit side by side, so they become a road with the price of the picked year
  and of both ends.
- **The list of here vs. the US** has every compared model, from the priciest here to the cheapest. It says
  when a number isn't sure: with fewer than 20 ads here, or when half or more of them don't say 2WD
  or 4WD and that matters. It doesn't say by how much: too few ads can show it. The laptop decides
  which models those are, and sends how many ads don't say it.
- **Its search knows every model of the site.** One that isn't compared shows its reason and the way to its page.
  Only a search that finds a car goes in the address: the address reaches the server, and people paste
  anything, such as a phone number.
- **The Ford Bronco is in that list** and not on Home: the comparison only uses ads that say their
  version, and Home needs its prices by year.
- **The regions on Home** show two numbers on purpose: the middle price of all the cars, which mixes different
  cars, and the same car against the whole island. The laptop decides if a region counts as more or less.
  Both pictures use the same scale, so a small difference looks small. When it counts as neither, the page
  says "no clear difference", not "about the same": with few sellers, a real difference could hide.
- **The database is down:** each page keeps its last good numbers, with their date. If it never had any,
  it says it can't read the prices now.
- **A dollar example that contradicts the percent** of its model isn't shown, only the percent.

### Credit for Auto.dev

[Its rules](https://www.auto.dev/attribution), read on December 30, 2026, cover its prices and
anything we work out from them, such as "28% más aquí."

- Show its badge once on every page with a US number: in the same block, right after the number,
  seen without scrolling to the footer or clicking. A footer alone doesn't count.
- `<a href="https://auto.dev"><img src="https://auto.dev/badge/powered-by-light.svg"
  alt="Powered by Auto.dev" height="20"></a>`. Use `powered-by-dark.svg` on dark backgrounds and the
  photo badge on photos.
- Load it from auto.dev, never from a copy. A plain link, without `nofollow`. At least 20 pixels tall,
  with half its height empty on every side, and smaller than our own name.
- Never beside numbers that come only from our own ads.
- Pictures made for sharing need it too. The helper writes "Source: Auto.dev" right after an answer
  that uses a US number.
- The first page with a US number also gets a browser test for all of this.

## Budget and helper

- A loan should take at most 10% of take-home pay, and all car costs at most 20%. Visitors can
  change both. Plain code does the math. Pay is never saved and never sent to an AI.
- Example loan rates come from PenFed, dated. The site never recommends a lender.
- Cost to own is loan, gas, lost value from our own ads, and the insurance the visitor types. No
  maintenance.
- The helper stops at $5 a month in total and 10 questions a day for each person. The owner picks
  its model in a blind test.

## Privacy

Seller names and phones never leave the laptop. A test must prove it before the first upload.

The database has only the fields of
[the approved list](https://github.com/Sacarianos/pr-car-market/blob/main/docs/public-data.md). It
also has the single ads for the Deals page, but the website has no permission to read them until the
owner says yes to that page.

The website can only read, and the laptop can only replace numbers. A change to the tables is a new
file in `database/`, never an edit to an old one that is already online. The database itself refuses a price from fewer than
8 ads, half of a price, and a name with a phone or an email in it.

## About page

Why it exists: car buyers in Puerto Rico have too little information. Suggestions for
ClasificadosOnline, VIN first: a required VIN that fills in the form, a version menu, required
miles, a separate box for the payment, posting date and price drops, better filters.

## What it runs on

The site is at [pr-car-market.vercel.app](https://pr-car-market.vercel.app). Vercel puts every merge
online by itself.

Next.js and React on Vercel's free plan, Neon Postgres, next-intl for the two languages, Tailwind
for the style. Charts are our own SVG.

## Who merges

The owner merges anything visitors can see, and anything about data, money, privacy, or AI. The
rest merges by itself once every check passes.

## Left out on purpose

| Idea                               | Why not                                                      |
| ---------------------------------- | ------------------------------------------------------------ |
| A paid AI reviewer on GitHub       | Needs a team plan. A fresh AI reviews on the laptop instead. |
| Tests that repair themselves       | They hide real breaks                                        |
| A copy of the database for each PR | They pile up. Checks use a throwaway database.               |
