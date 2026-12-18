import { neon } from "@neondatabase/serverless";

// Muunganisho wa database. Anwani inatoka kwenye DATABASE_URL
// (file la .env.local); haiandikwi kamwe ndani ya code.
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local");
  }
  return neon(url);
}