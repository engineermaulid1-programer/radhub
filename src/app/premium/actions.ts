// ✅ RADHUB premium actions — src/app/premium/actions.ts
"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { randomUUID } from "crypto";
import { getProfile, normalizePhone } from "@/server/session";
import { db } from "@/server/db";
import {
  createMobileDeposit,
  getAblinerStatus,
  toAblinerPhone,
} from "@/server/abliner";

const PRICE_TZS = 2000;

// Huongeza premium mwezi mmoja (siku 30). Ikiwa tayari premium, inaongeza
// juu ya muda uliopo.
async function grantPremium(userId: string) {
  const sql = db();
  await sql`
    UPDATE users
    SET premium_until = GREATEST(COALESCE(premium_until, now()), now())
      + interval '30 days'
    WHERE id = ${userId}::uuid
  `;
}

// Anza malipo: tengeneza reference, hifadhi order, sukuma USSD kwa Abliner.
export async function startPaymentAction(formData: FormData) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.premium) redirect("/premium");

  const local = normalizePhone(String(formData.get("phone") ?? ""));
  const phone255 = local ? toAblinerPhone(local) : null;
  if (!phone255) redirect("/premium?status=badphone");

  const reference = `RAD-${randomUUID()}`;
  const sql = db();
  await sql`
    INSERT INTO payments (user_id, reference, amount, status)
    VALUES (${profile.id}::uuid, ${reference}, ${PRICE_TZS}, 'pending')
  `;

  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const callbackUrl = `${proto}://${host}/api/abliner`;

  const r = await createMobileDeposit({
    amount: PRICE_TZS,
    phone255,
    reference,
    callbackUrl,
  });

  if (!r.ok) {
    await sql`UPDATE payments SET status='failed' WHERE reference=${reference}`;
    redirect("/premium?status=failed");
  }

  await sql`UPDATE payments SET abliner_id=${r.id} WHERE reference=${reference}`;
  redirect(`/premium?status=pending&ref=${reference}`);
}

// Hukagua hali ya malipo (poller wa ukurasa). Ikiwa Abliner inasema
// imekamilika lakini DB bado pending, inafungua premium hapa pia (kinga
// endapo webhook imechelewa).
export async function checkPaymentAction(
  reference: string,
): Promise<"pending" | "completed" | "failed"> {
  const profile = await getProfile();
  if (!profile) return "failed";
  const sql = db();
  const rows = (await sql`
    SELECT status FROM payments
    WHERE reference = ${reference} AND user_id = ${profile.id}::uuid
  `) as { status: string }[];
  const row = rows[0];
  if (!row) return "failed";
  if (row.status === "completed") return "completed";
  if (row.status === "failed") return "failed";

  const s = await getAblinerStatus(reference);
  if (s === "completed") {
    const upd = (await sql`
      UPDATE payments SET status='completed', completed_at=now()
      WHERE reference=${reference} AND status <> 'completed'
      RETURNING user_id
    `) as { user_id: string }[];
    if (upd.length) await grantPremium(upd[0].user_id);
    return "completed";
  }
  if (s === "failed") {
    await sql`UPDATE payments SET status='failed' WHERE reference=${reference} AND status='pending'`;
    return "failed";
  }
  return "pending";
}