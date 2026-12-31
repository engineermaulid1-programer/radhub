import { db } from "./db";

// Soma thamani ya setting moja (key/value) kutoka database.
export async function getSetting(key: string): Promise<string | null> {
  const sql = db();
  const rows = (await sql`
    SELECT value FROM settings WHERE key = ${key}
  `) as { value: string }[];
  return rows[0]?.value ?? null;
}

// Je, Konekti iko "free kwa wote" (testing mode)? Default: hapana (premium).
export async function konektiFree(): Promise<boolean> {
  return (await getSetting("konekti_free")) === "true";
}