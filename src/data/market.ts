import { neon } from "@neondatabase/serverless";
import { cacheLife } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { readCars, readMarket, readVersus } from "./read-market";
import { sampleCars, sampleMarket, sampleVersus } from "./sample";
import type { Cars, Market, Versus } from "./types";

/** Without the address of the database, the page shows made-up cars and says so. */
const address = process.env.DATABASE_URL;

export const isSample = !address;

// Online, made-up cars would pass for the real ones. Without this build, the last good site stays.
if (isSample && process.env.VERCEL)
  throw new Error(`DATABASE_URL is missing in Vercel, for ${process.env.VERCEL_ENV}`);

const ask = (question: string) => neon(address as string).query(question);

/**
 * Reads the real numbers again every hour. Nothing when the database doesn't answer while the site is
 * being built: then the page says so, and tries again a minute later.
 */
async function keep<T>(read: () => Promise<T>): Promise<T | undefined> {
  try {
    const found = await read();
    cacheLife({ revalidate: 3600 });
    return found;
  } catch (error) {
    // Once the site is online, an error leaves the last good numbers there, with their date.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error("The database didn't answer:", error instanceof Error ? error.message : error);
    cacheLife({ revalidate: 60 });
  }
}

async function marketNow(): Promise<Market | undefined> {
  "use cache";
  return keep(() => readMarket(ask));
}

async function carsNow(): Promise<Cars | undefined> {
  "use cache";
  return keep(() => readCars(ask));
}

async function versusNow(): Promise<Versus | undefined> {
  "use cache";
  return keep(() => readVersus(ask));
}

/** The numbers of Home. */
export const getMarket = async () => (isSample ? sampleMarket : marketNow());

/** The numbers of the pages of the cars. */
export const getCars = async () => (isSample ? sampleCars : carsNow());

/** The numbers of the page of here and the US. */
export const getVersus = async () => (isSample ? sampleVersus : versusNow());
