import { createHash, randomInt } from "node:crypto";
import { db } from "./db";
import { hashPassword, normalizeEmail } from "./session";
import { sendResetCode } from "./email";

// Code haihifadhiwi wazi; inahifadhiwa hash yake tu.
function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

// Omba code ya kubadili password.
// Hairudishi kama email ipo au haipo (usalama) — "ok" hata kama hakuna account.
// "mailfail" ni pale tu email imeshindikana kutumwa.
export async function requestReset(
  emailInput: string,
): Promise<"ok" | "mailfail"> {
  const email = normalizeEmail(emailInput);
  if (!email) return "ok";

  const sql = db();
  const rows = await sql`SELECT id FROM users WHERE email = ${email}`;
  const user = rows[0];
  if (!user) return "ok"; // kimya kimya, bila kufichua

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const expires = new Date(Date.now() + 15 * 60 * 1000);

  // Batilisha code za zamani zisizotumika za mtu huyu, kisha weka mpya.
  await sql`UPDATE password_resets SET used = true WHERE user_id = ${user.id} AND used = false`;
  await sql`
    INSERT INTO password_resets (user_id, code_hash, expires_at)
    VALUES (${user.id}, ${hashCode(code)}, ${expires.toISOString()})
  `;

  try {
    await sendResetCode(email, code);
  } catch {
    return "mailfail";
  }
  return "ok";
}

export type ResetResult = "ok" | "weak" | "invalid";

// Thibitisha code na weka password mpya.
export async function confirmReset(
  emailInput: string,
  code: string,
  newPassword: string,
): Promise<ResetResult> {
  const email = normalizeEmail(emailInput);
  if (!email) return "invalid";
  if (newPassword.length < 8 || newPassword.length > 200) return "weak";
  const digits = code.replace(/\D/g, "");
  if (digits.length !== 6) return "invalid";

  const sql = db();
  const rows = await sql`
    SELECT pr.id, pr.code_hash, pr.tries, pr.user_id
    FROM password_resets pr
    JOIN users u ON u.id = pr.user_id
    WHERE u.email = ${email}
      AND pr.used = false
      AND pr.expires_at > now()
    ORDER BY pr.created_at DESC
    LIMIT 1
  `;
  const r = rows[0];
  if (!r) return "invalid";

  // Baada ya majaribio 5 yaliyokosea, batilisha code.
  if (r.tries >= 5) {
    await sql`UPDATE password_resets SET used = true WHERE id = ${r.id}`;
    return "invalid";
  }
  if (r.code_hash !== hashCode(digits)) {
    await sql`UPDATE password_resets SET tries = tries + 1 WHERE id = ${r.id}`;
    return "invalid";
  }

  const passwordHash = await hashPassword(newPassword);
  await sql`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${r.user_id}`;
  await sql`UPDATE password_resets SET used = true WHERE id = ${r.id}`;
  // Usalama: toa sessions zote za zamani, alazimike kuingia upya.
  await sql`DELETE FROM sessions WHERE user_id = ${r.user_id}`;
  return "ok";
}