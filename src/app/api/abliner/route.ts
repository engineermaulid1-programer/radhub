// ✅ RADHUB Abliner webhook — src/app/api/abliner/route.ts
import { db } from "@/server/db";
import { verifyWebhook } from "@/server/abliner";

type AblinerEvent = {
  event?: string;
  data?: {
    reference?: string;
    customer_reference?: string;
    status?: string;
    amount?: number | string;
  };
};

// Abliner inatuma taarifa hapa malipo yakikamilika au kushindwa.
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature");
  const timestamp = req.headers.get("x-webhook-timestamp");

  // Thibitisha ni Abliner kweli; vinginevyo kataa.
  if (!verifyWebhook(rawBody, signature, timestamp)) {
    return new Response("invalid signature", { status: 401 });
  }

  let event: AblinerEvent;
  try {
    event = JSON.parse(rawBody) as AblinerEvent;
  } catch {
    return new Response("bad json", { status: 400 });
  }

  // "customer_reference" ni reference tuliyotuma sisi (kuoanisha na malipo yetu).
  const customerRef = event.data?.customer_reference;
  const sql = db();

  if (event.event === "transaction.completed" && customerRef) {
    // Kiasi kilicholipwa (kama Abliner wameituma). Tunafungua Premium tu
    // kama kiasi kinatosha kile tulichotarajia (amount kwenye jedwali).
    // Tusipojua kiasi, tunaacha guard ipite (app yetu tayari inafunga 2,000).
    const paid = Number(event.data?.amount);
    const minPaid = Number.isFinite(paid) ? paid : 999_999_999;

    // Weka malipo kuwa "completed" mara MOJA tu — hata kama webhook ikija
    // mara mbili, premium haiongezwi mara mbili (idempotent).
    const rows = (await sql`
      UPDATE payments
      SET status = 'completed',
          completed_at = now(),
          abliner_reference = ${event.data?.reference ?? null}
      WHERE reference = ${customerRef}
        AND status <> 'completed'
        AND amount <= ${minPaid}
      RETURNING user_id
    `) as { user_id: string }[];

    const row = rows[0];
    if (row) {
      // Ongeza premium siku 30 (au ongezea juu ya iliyopo kama bado hai).
      await sql`
        UPDATE users
        SET premium_until =
          GREATEST(COALESCE(premium_until, now()), now()) + interval '30 days'
        WHERE id = ${row.user_id}::uuid
      `;
    }
  } else if (event.event === "transaction.failed" && customerRef) {
    await sql`
      UPDATE payments SET status = 'failed'
      WHERE reference = ${customerRef} AND status = 'pending'
    `;
  }

  // Jibu 2xx haraka ili Abliner isirudie kutuma.
  return new Response("ok", { status: 200 });
}