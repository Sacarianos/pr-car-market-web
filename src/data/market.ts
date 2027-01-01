import { neon } from "@neondatabase/serverless";
import { cacheLife } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { readMarket } from "./read-market";
import { sampleMarket } from "./sample";
import type { Market } from "./types";

/** Without the address of the database, the page shows made-up cars and says so. */
const address = process.env.DATABASE_URL;

export const isSample = !address;

// Online, made-up cars would pass for the real ones. Without this build, the last good site stays.
if (isSample && process.env.VERCEL)
  throw new Error(`DATABASE_URL is missing in Vercel, for ${process.env.VERCEL_ENV}`);

/**
 * The real numbers, read again every hour. Nothing when the database doesn't answer while the site is
 * being built: then the page says so, and tries again a minute later.
 */
async function readNow(): Promise<Market | undefined> {
  "use cache";
  try {
    const market = await readMarket((question) => neon(address as string).query(question));
    cacheLife({ revalidate: 3600 });
    return market;
  } catch (error) {
    // Once the site is online, an error leaves the last good numbers there, with their date.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error("The database didn't answer:", error instanceof Error ? error.message : error);
    cacheLife({ revalidate: 60 });
  }
}

/** The numbers of Home. */
export const getMarket = async () => (isSample ? sampleMarket : readNow());
