import { neon } from "@neondatabase/serverless";

// Muunganisho wa database. Anwani inatoka kwenye DATABASE_URL
// (file la .env.local); haiandikwi kamwe ndani ya code.
export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local");
  }
  // cache: "no-store" huzima caching ya Next.js kwenye queries,
  // ili data iwe fresh kila mara (mfano hesabu ya notifications zisizosomwa).
  return neon(url, { fetchOptions: { cache: "no-store" } });
}