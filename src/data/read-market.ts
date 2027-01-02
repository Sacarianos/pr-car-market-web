import { towns } from "./towns";
import type { Cars, Market, Versus } from "./types";

/** One model here and in the US, without an example that goes the other way than its model. */
const COMPARISON = `json_build_object(
        'make', make,
        'model', model,
        'body', body,
        'gap', gap,
        'ads', json_build_object('here', here_ads, 'us', us_ads),
        'example', case when sign(example_here - example_us) = sign(gap) then json_build_object(
          'year', example_year,
          'version', example_version,
          'miles', example_miles,
          'here', example_here,
          'us', example_us,
          'apart', example_apart,
          'ads', json_build_object('here', example_here_ads, 'us', example_us_ads)
        ) end
      )`;

/**
 * All of Home in one question, so every number comes from the same upload. It only picks and
 * sorts. Left out: an example that goes the other way than its model, a price of $0 or less, and a
 * model without years, like the plain Bronco. Its ads can't be told from the Bronco Sport's.
 */
const QUESTION = `
select json_strip_nulls(json_build_object(
  'ads', ads,
  'updated', json_build_object('here', ads_on, 'us', us_on),
  'models', (
    select json_agg(
      json_build_object(
        'make', make, 'model', model, 'body', body, 'ads', ads, 'years', years,
        'page', case when exists (select from model_prices where slug = models.slug) then true end
      )
      order by ads desc, slug
    )
    from models
    join (
      select slug, json_agg(
        json_build_object(
          'year', year,
          'ads', ads,
          'price', case when low is not null then json_build_object(
            'low', low,
            'high', high,
            'under', case when lot_under > 0 then lot_under end,
            'over', lot_over,
            'dealers', json_build_object('price', dealer_price, 'ads', dealer_ads),
            'owners', json_build_object('price', owner_price, 'ads', owner_ads)
          ) end,
          'lot', lot
        )
        order by year desc
      ) as years
      from model_years
      group by slug
    ) as each_year using (slug)
  ),
  'comparisons', (
    select json_agg(
      ${COMPARISON}
      order by gap desc, slug
    )
    from versus_us
    join models using (slug)
    where gap is not null and exists (select from model_years where slug = models.slug)
  ),
  'adsByTown', (select json_object_agg(town, ads) from towns),
  'placeByTown', (
    select json_object_agg(town, place)
    from (select town, rank() over (order by ads desc) as place from towns) as places
  ),
  'regionByTown', (select json_object_agg(town, region) from towns),
  'regions', (
    select json_build_object(
      'on', ads_on,
      'all', json_agg(
        json_build_object(
          'name', region,
          'ads', json_build_object('all', all_ads, 'compared', ads),
          'result', case when counts_as is not null then json_build_object(
            'middle', middle,
            'difference', difference,
            'countsAs', counts_as
          ) end
        )
        order by region
      )
    )
    from region_results
    join (select region, sum(ads) as all_ads from towns group by region) as of_towns using (region)
    where ads_on = (select max(ads_on) from region_results)
    group by ads_on
    having count(counts_as) > 0
  )
)) as market
from market`;

/**
 * All the pages of the cars in one question. Only a model with a price has its years. A price is at
 * every 10,000 miles: a year where one is missing in between has none, so no price moves to other miles.
 */
const CARS = `
select json_strip_nulls(json_build_object(
  'updated', json_build_object('here', ads_on, 'us', us_on),
  'cars', (
    select json_agg(
      json_build_object(
        'make', make,
        'model', model,
        'body', body,
        'ads', ads,
        'main', main,
        'similar', case when years is null then closest end,
        'years', coalesce(years, '[]'),
        'comparison', (
          select ${COMPARISON}
          from versus_us
          where versus_us.slug = models.slug and gap is not null and us_on is not null
        )
      )
      order by ads desc, slug
    )
    from models
    left join (
      select
        slug,
        (array_agg(year order by ads desc, year desc))[1] as main,
        max(similar_ads) as closest,
        case when count(first) > 0 then json_agg(
          json_build_object(
            'year', year,
            'similar', similar_ads,
            'prices', case when first is not null then json_build_object(
              'fewest', fewest_miles,
              'most', most_miles,
              'usual', usual_miles,
              'from', first,
              'middle', middle,
              'low', lows,
              'high', highs,
              'drop', miles_drop
            ) end
          )
          order by year desc
        ) end as years
      from model_years
      left join (
        select
          slug,
          year,
          min(miles) as first,
          json_agg(middle order by miles) as middle,
          json_agg(low order by miles) as lows,
          json_agg(high order by miles) as highs
        from model_prices
        group by slug, year
        having max(miles) - min(miles) = 10000 * (count(*) - 1)
      ) as by_miles using (slug, year)
      group by slug
    ) as each_model using (slug)
  )
)) as cars
from market`;

/**
 * The full list of here and the US in one question. "to_jsonb" gives nothing for a column that isn't
 * there yet: a new version of the site goes online a moment before its change to the tables.
 */
const VERSUS = `
select json_strip_nulls(json_build_object(
  'updated', json_build_object('here', ads_on, 'us', us_on),
  'compared', (
    select json_agg(
      json_build_object(
        'make', make,
        'model', model,
        'body', body,
        'gap', gap,
        'ads', json_build_object('here', here_ads, 'us', us_ads),
        'versions', versions,
        'noDriveAds', to_jsonb(versus_us) -> 'no_drive_ads'
      )
      order by gap desc, slug
    )
    from versus_us
    join models using (slug)
    where gap is not null
  ),
  'pricier', (select count(*) from versus_us where gap > 0),
  'uncompared', (
    select coalesce(
      json_agg(
        json_build_object('make', make, 'model', model, 'body', body, 'reason', no_gap_reason)
        order by slug
      ),
      '[]'
    )
    from versus_us
    join models using (slug)
    where gap is null
  ),
  'others', (
    select coalesce(
      json_agg(json_build_object('make', make, 'model', model) order by ads desc, slug),
      '[]'
    )
    from models
    where slug not in (select slug from versus_us)
  )
)) as versus
from market`;

type Ask = (question: string) => Promise<Record<string, unknown>[]>;

/** Asks the database, and refuses an answer that would leave the page half empty. */
export async function readMarket(ask: Ask): Promise<Market> {
  const [row] = await ask(QUESTION);
  const market = row?.market as Partial<Market> | undefined;
  if (!market?.models?.length || !market.adsByTown || !market.placeByTown)
    throw new Error("The database has no numbers yet");
  for (const { name } of towns)
    if (market.adsByTown[name] === undefined) throw new Error(`The database has no ${name}`);
  // Every number says its date. US prices without one aren't shown.
  const comparisons = (market.updated?.us && market.comparisons) || [];
  return { ...(market as Market), comparisons };
}

/** The same for the pages of the cars. */
export async function readCars(ask: Ask): Promise<Cars> {
  const [row] = await ask(CARS);
  const found = row?.cars as Partial<Cars> | undefined;
  if (!found?.cars?.some(({ years }) => years.length > 0))
    throw new Error("The database has no prices by miles yet");
  return found as Cars;
}

/** The same for the page of here and the US. */
export async function readVersus(ask: Ask): Promise<Versus> {
  const [row] = await ask(VERSUS);
  const versus = row?.versus as Partial<Versus> | undefined;
  // Every number says its date, so US prices without one aren't shown.
  if (!versus?.compared?.length || !versus.updated?.us)
    throw new Error("The database has no comparison with the US yet");
  return versus as Versus;
}
