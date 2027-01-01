import { towns } from "./towns";
import type { Market } from "./types";

/**
 * The whole page in one question, so every number comes from the same upload. It only picks and
 * sorts. Left out: an example that goes the other way than its model, a price of $0 or less, and a
 * model without years, like the plain Bronco. Its ads can't be told from the Bronco Sport's.
 */
const QUESTION = `
select json_strip_nulls(json_build_object(
  'ads', ads,
  'updated', json_build_object('here', ads_on, 'us', us_on),
  'models', (
    select json_agg(
      json_build_object('make', make, 'model', model, 'body', body, 'ads', ads, 'years', years)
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
      json_build_object(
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
      )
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
  )
)) as market
from market`;

/** Asks the database, and refuses an answer that would leave the page half empty. */
export async function readMarket(
  ask: (question: string) => Promise<Record<string, unknown>[]>,
): Promise<Market> {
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
