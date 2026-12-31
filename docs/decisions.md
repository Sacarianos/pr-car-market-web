# What was decided

The owner decided these in December 2026. Change one only when the owner says so.

## What it is

A public portfolio website, not a business. Name: **Puerto Rico Car Market**. Tagline: **¿Cuánto
vale de verdad?** Spanish first, with an English button.

| Page          | What a visitor gets                                                        |
| ------------- | -------------------------------------------------------------------------- |
| Home          | One surprising finding from the ads, told big, with a chart                |
| Car           | What one model is worth by year and miles, and its safety record and costs |
| Here vs. US   | Which cars cost more here than in the United States, and which cost less   |
| Deals         | Ads priced well under similar cars, with a link to the ad                  |
| Check a price | Type a car and a price, get a verdict                                      |
| Budget        | What you can spend, from your pay                                          |
| Helper        | An AI that helps you choose a car                                          |
| How it works  | Where the numbers come from and what they can't tell you                   |
| About         | Why it was built, and friendly suggestions for ClasificadosOnline          |

## How it looks

The owner wants it to look amazing, so design gets the most effort.

- **"Data story"** everywhere: Archivo, dark blue `#101c3a` on `#eef1f4`. A big headline says the
  finding, such as "Un Civic usado pide 28% más aquí." Red `#e2341d` means more expensive, blue
  `#1467d8` means cheaper. Never use those two for anything else, and never color alone.
- **"Windshield"** once per car page: the price painted on dark glass like at a car lot. Knewave
  in yellow `#ffe838` on `#123842`, with sky `#a9dcee` and Figtree for the text around it.

## How the numbers work

- The laptop collects ads twice a week, does all the math, and uploads only finished numbers. The
  website never collects and never calculates a market number.
- **Fair price:** the middle half of similar ads, adjusted for year and miles. Fewer than 8 similar
  ads means no verdict.
- **Used, here vs. US:** the asking price here against the US asking price for the same version,
  year, and miles. Nothing added. No score without a matching version and 8 local ads.
- **New, here vs. US:** the asking price here against the US sticker price plus Puerto Rico's tax.
  No shipping.
- **Deals** show year, make, model, miles, price, town, dealer or private, the link, and the day it
  was last checked. An ad 40% or more under the middle says "check it carefully". An ad not checked
  for 10 days is hidden.
- US prices come from Auto.dev once a month. Its free plan needs a "Powered by Auto.dev" badge.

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

## About page

Why it exists: car buyers in Puerto Rico have too little information. Suggestions for
ClasificadosOnline, VIN first: a required VIN that fills in the form, a version menu, required
miles, a separate box for the payment, posting date and price drops, better filters.

## What it runs on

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
