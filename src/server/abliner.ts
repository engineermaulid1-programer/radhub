// ✅ RADHUB Abliner client — src/server/abliner.ts
// Huzungumza na Abliner API (malipo ya mobile money).
// Siri zinatoka env: ABLINER_API_KEY (Bearer) na ABLINER_WEBHOOK_SECRET
// (ya ku-sign kila deposit). HAZIANDIKWI kamwe ndani ya code.
import crypto from "crypto";

const BASE = process.env.ABLINER_API_BASE_URL ?? "https://abliner.net";

function creds() {
  const key = process.env.ABLINER_API_KEY;
  const secret = process.env.ABLINER_WEBHOOK_SECRET;
  if (!key || !secret) throw new Error("Abliner secrets missing (.env.local)");
  return { key, secret };
}

// Huhakiki webhook ya Abliner: saini ni HMAC-SHA256 ya `${ts}.${rawBody}`.
// Inakataa timestamp ya zamani kuliko dakika 5.
export function verifyWebhook(
  rawBody: string,
  signature: string | null,
  timestamp: string | null,
): boolean {
  const secret = process.env.ABLINER_WEBHOOK_SECRET;
  if (!secret || !signature || !timestamp) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// normalizePhone hutoa 07XXXXXXXX / 06XXXXXXXX. Abliner inahitaji 255XXXXXXXXX.
export function toAblinerPhone(local: string): string | null {
  if (!/^0[67]\d{8}$/.test(local)) return null;
  return "255" + local.slice(1);
}

type DepositOk = { ok: true; id: string; status: string };
type DepositErr = { ok: false; error: string };

// Huanzisha USSD push kwa mteja. reference = ufunguo wetu wa kipekee
// (pia Idempotency-Key na customer_reference).
export async function createMobileDeposit(opts: {
  amount: number;
  phone255: string;
  reference: string;
  callbackUrl: string;
}): Promise<DepositOk | DepositErr> {
  const { key, secret } = creds();
  const body = JSON.stringify({
    amount: opts.amount,
    method: "mobile",
    currency: "TZS",
    phone: opts.phone255,
    reference: opts.reference,
    callback_url: opts.callbackUrl,
  });
  const ts = Math.floor(Date.now() / 1000).toString();
  const sig = crypto
    .createHmac("sha256", secret)
    .update(ts + "." + body)
    .digest("hex");

  let res: Response;
  try {
    res = await fetch(`${BASE}/api/v1/deposits`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": opts.reference,
        "x-abliner-timestamp": ts,
        "x-abliner-signature": sig,
      },
      body, // lazima iwe string ileile tuliyosaini
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "network" };
  }

  const raw = await res.text();
  let data: {
    status?: string;
    code?: string;
    data?: { id?: string; status?: string };
  };
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, error: "badresponse" };
  }
  if (!res.ok || data.status !== "success" || !data.data?.id) {
    return { ok: false, error: data.code ?? "failed" };
  }
  return { ok: true, id: data.data.id, status: data.data.status ?? "pending" };
}

// Huangalia hali ya malipo kwa customer_reference (reference yetu).
export async function getAblinerStatus(
  reference: string,
): Promise<"pending" | "completed" | "failed" | "unknown"> {
  const { key } = creds();
  try {
    const res = await fetch(
      `${BASE}/api/v1/transactions?customer_reference=${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" },
    );
    const data: { data?: { status?: string }[] } = await res.json();
    const row = Array.isArray(data.data) ? data.data[0] : undefined;
    const s = row?.status;
    if (s === "completed" || s === "failed" || s === "pending") return s;
    return "unknown";
  } catch {
    return "unknown";
  }
}