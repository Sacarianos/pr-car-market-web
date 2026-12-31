/** Vercel sets this name on every deployment. Elsewhere the site runs on this computer. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(host ? `https://${host}` : "http://localhost:3000");
