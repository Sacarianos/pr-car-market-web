-- The finished numbers, as `pr-car-market` uploads them. Only the fields of its list may be here:
-- https://github.com/Sacarianos/pr-car-market/blob/main/docs/public-data.md
-- `tests/database.test.ts` has the line of each column, and fails for a column without one.

-- Names only. A phone or an email can't get in, even by mistake.
create domain name_text as text check (
  length(value) between 1 and 80
  and value !~ '@'
  and value !~ '\d{3}\D{0,3}\d{3}\D{0,2}\d{4}'
);
create domain ads_count as integer check (value >= 0);
create domain dollars as integer check (value > 0);
create domain verdict as text check (value in ('more', 'less', 'same'));

-- One row: the whole market.
create table market (
  only_one boolean primary key default true check (only_one),
  ads ads_count not null,
  ads_on date not null,
  us_on date
);

create table regions (
  region name_text primary key
);

create table towns (
  town name_text primary key,
  region name_text not null references regions,
  ads ads_count not null
);

create table models (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug !~ '\d{7}'),
  make name_text not null,
  model name_text not null,
  body text not null check (body in ('car', 'suv', 'pickup', 'van')),
  ads ads_count not null,
  unique (make, model)
);

-- "ads" are for that year. "similar_ads" are up to a year older or newer, and say their miles.
create table model_years (
  slug text references models on delete cascade,
  year smallint check (year between 1900 and 2100),
  ads ads_count not null,
  low dollars,
  high dollars,
  lot_under dollars,
  lot_over dollars,
  lot integer[] check (array_length(lot, 1) = 12 and 0 <= all (lot)),
  dealer_ads ads_count not null,
  dealer_price dollars check (dealer_price is null or dealer_ads >= 8),
  owner_ads ads_count not null,
  owner_price dollars check (owner_price is null or owner_ads >= 8),
  similar_ads ads_count not null,
  fewest_miles integer check (fewest_miles >= 0),
  most_miles integer check (most_miles >= fewest_miles),
  miles_drop integer check (miles_drop >= 0),
  year_drop integer check (year_drop >= 0),
  primary key (slug, year),
  unique (slug, year, similar_ads),
  check (dealer_ads + owner_ads = ads),
  -- All of the price or nothing of it, and never from fewer than 8 ads.
  check (num_nonnulls(low, high, lot_under, lot_over, lot) in (0, 5)),
  check (low is null or ads >= 8),
  check (lot_under <= low and low <= high and high <= lot_over),
  check (num_nonnulls(fewest_miles, most_miles, miles_drop) in (0, 3)),
  check (num_nonnulls(miles_drop, year_drop) = 0 or similar_ads >= 8)
);

-- The price of each year at each 10,000 miles. Every price carries its number of ads.
create table model_prices (
  slug text,
  year smallint,
  miles integer check (miles between 10000 and 150000 and miles % 10000 = 0),
  low dollars not null,
  middle dollars not null,
  high dollars not null,
  similar_ads ads_count not null check (similar_ads >= 8),
  primary key (slug, year, miles),
  foreign key (slug, year, similar_ads) references model_years (slug, year, similar_ads)
    on delete cascade,
  check (low <= middle and middle <= high)
);

-- A model has a gap, or the reason why it has none.
create table versus_us (
  slug text primary key references models on delete cascade,
  gap smallint,
  versions text[] check (
    array_to_string(versions, ', ', '') <> ''
    and array_to_string(versions, ', ', '') !~ '@|\d{3}\D{0,3}\d{3}\D{0,2}\d{4}'
  ),
  example_year smallint,
  example_version name_text,
  example_miles integer check (example_miles >= 0),
  example_here dollars,
  example_us dollars,
  example_apart integer generated always as (abs(example_here - example_us)) stored,
  example_here_ads ads_count,
  example_us_ads ads_count check (example_us_ads > 0),
  no_gap_reason name_text,
  check (num_nonnulls(gap, no_gap_reason) = 1),
  check (
    num_nonnulls(
      versions, example_year, example_version, example_miles, example_here, example_us,
      example_here_ads, example_us_ads
    ) = case when gap is null then 0 else 8 end
  ),
  check (example_here_ads >= 8)
);

-- What the same car asks in each region, after each update.
create table region_results (
  region name_text references regions,
  ads_on date,
  ads ads_count not null,
  middle dollars,
  difference numeric(4, 1),
  margin_low numeric(4, 1),
  margin_high numeric(4, 1),
  counts_as verdict,
  primary key (region, ads_on),
  check (num_nonnulls(middle, difference, margin_low, margin_high, counts_as) in (0, 5)),
  check (middle is null or ads >= 8),
  check (margin_low <= difference and difference <= margin_high)
);

-- How prices moved in a month: of the whole market without a "slug", or of one model.
create table month_results (
  slug text references models on delete cascade,
  month date not null check (extract(day from month) = 1),
  ads ads_count not null,
  middle dollars,
  change numeric(4, 1),
  margin_low numeric(4, 1),
  margin_high numeric(4, 1),
  counts_as verdict,
  unique nulls not distinct (slug, month),
  check (num_nonnulls(change, margin_low, margin_high, counts_as) in (0, 4)),
  check (num_nonnulls(middle, change) = 0 or ads >= 8),
  check (margin_low <= change and change <= margin_high)
);

create table safety (
  slug text references models on delete cascade,
  year smallint,
  recalls smallint check (recalls >= 0),
  stars smallint check (stars between 1 and 5),
  miles_per_gallon smallint check (miles_per_gallon > 0),
  source name_text not null,
  source_on date not null,
  primary key (slug, year)
);

-- One ad each. The website can't read this one until the owner says yes to the Deals page.
create table deals (
  link text primary key check (
    link ~ '^https://www\.clasificadosonline\.com/UDTransDetail\.asp\?AutoNumAnuncio=[1-9]\d{0,11}$'
  ),
  slug text not null references models on delete cascade,
  year smallint not null,
  miles integer not null check (miles >= 0),
  price dollars not null,
  percent_under smallint not null check (percent_under between 1 and 99),
  similar_ads ads_count not null check (similar_ads >= 8),
  town name_text not null references towns,
  seller text not null check (seller in ('dealer', 'owner')),
  checked_on date not null
);

-- The website reads, and the laptop writes. Neither can change the tables. Each gets its password
-- when the database is set up, never here. A new table is closed to both until it is added here.
create role website nologin;
create role uploader nologin;
revoke all on schema public from public;
grant usage on schema public to website, uploader;
grant select on
  market, regions, towns, models, model_years, model_prices, versus_us, region_results,
  month_results, safety
  to website;
grant select, insert, update, delete on
  market, regions, towns, models, model_years, model_prices, versus_us, region_results,
  month_results, safety, deals
  to uploader;
