"use server";

import { redirect } from "next/navigation";
import { normalizeEmail } from "@/server/session";
import { requestReset } from "@/server/reset";

// Omba code: hakikisha email ni sahihi, tuma code, kisha nenda ukurasa wa reset.
export async function forgotAction(formData: FormData) {
  const raw = String(formData.get("email") ?? "");
  const email = normalizeEmail(raw);
  if (!email) redirect("/forgot?error=1");

  const result = await requestReset(email);
  if (result === "mailfail") redirect("/forgot?error=mail");

  redirect(`/reset?email=${encodeURIComponent(email)}&sent=1`);
}