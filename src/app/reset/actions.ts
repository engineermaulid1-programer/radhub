"use server";

import { redirect } from "next/navigation";
import { confirmReset } from "@/server/reset";

// Thibitisha code + password mpya.
export async function resetAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const code = String(formData.get("code") ?? "");
  const password = String(formData.get("password") ?? "");
  const q = `email=${encodeURIComponent(email)}`;

  const result = await confirmReset(email, code, password);
  if (result === "weak") redirect(`/reset?${q}&error=weak`);
  if (result === "invalid") redirect(`/reset?${q}&error=bad`);

  redirect("/login?reset=1");
}