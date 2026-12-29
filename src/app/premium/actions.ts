"use server";

import { redirect } from "next/navigation";
import { getProfile, normalizePhone } from "@/server/session";

// Anza malipo ya mobile money.
// HATUA HII: inathibitisha namba; muunganisho wa Abliner (kusukuma malipo
// kwenye simu + webhook ya kufungua premium) utaongezwa baada ya API key.
export async function startPaymentAction(formData: FormData) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (!phone) redirect("/premium?status=badphone");
  // TODO(abliner): initiate deposit + store pending order; webhook unlocks.
  redirect("/premium?status=soon");
}