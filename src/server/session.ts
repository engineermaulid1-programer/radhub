import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "./db";

const COOKIE = "radhub_session";
const DAYS = 30;

export type Profile = {
  id: string;
  role: "STUDENT" | "ADMIN";
  fullName: string;
  phone: string;
  email?: string;
  institution?: string;
  level?: string;
  year?: string;
};

// ---------- Simu ----------

// Namba ya simu inahifadhiwa kwa umbo moja: 07XXXXXXXX au 06XXXXXXXX.
// Inarudisha null kama namba si sahihi.
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "").replace(/^\+?255/, "0");
  return /^0[67]\d{8}$/.test(digits) ? digits : null;
}

// ---------- Password ----------
// Password haihifadhiwi kamwe. Kinachohifadhiwa ni "hash" yake,
// ambayo haiwezi kurudishwa kuwa password.

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  length: number,
) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [scheme, saltHex, keyHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const key = await scryptAsync(
    password,
    Buffer.from(saltHex, "hex"),
    expected.length,
  );
  return timingSafeEqual(key, expected);
}

// ---------- Session (kubaki umeingia) ----------
// Browser inapewa namba ya siri ndefu (token) ndani ya cookie.
// Database inahifadhi hash ya token hiyo tu, si token yenyewe.

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Mwanafunzi aliyeingia, au null kama hakuna.
export async function getProfile(): Promise<Profile | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;

  const sql = db();
  const rows = await sql`
    SELECT u.id, u.role, u.full_name, u.phone, u.email,
           u.institution, u.level, u.year
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${hashToken(token)}
      AND s.expires_at > now()
  `;
  const user = rows[0];
  if (!user) return null;

  return {
    id: user.id,
    role: user.role,
    fullName: user.full_name,
    phone: user.phone,
    email: user.email ?? undefined,
    institution: user.institution ?? undefined,
    level: user.level ?? undefined,
    year: user.year ?? undefined,
  };
}

// Mwingize mtumiaji: tengeneza session mpya ya siku 30.
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + DAYS * 24 * 60 * 60 * 1000);

  const sql = db();
  await sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, ${expires.toISOString()})
  `;

  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

// Log out: futa session kwenye database na kwenye browser.
// Account ya mwanafunzi inabaki.
export async function clearProfile() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    const sql = db();
    await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
  }
  store.delete(COOKIE);
}