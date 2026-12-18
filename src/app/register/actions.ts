"use server";

import { redirect } from "next/navigation";
import { saveProfile } from "@/server/session";

export async function registerAction(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\s+/g, "");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const agree = formData.get("agree");

  if (fullName.length < 3) redirect("/register?error=name");
  if (!/^(0|\+255)[67]\d{8}$/.test(phone)) redirect("/register?error=phone");
  if (password.length < 8) redirect("/register?error=password");
  if (!agree) redirect("/register?error=agree");

  await saveProfile({ fullName, phone, email: email || undefined });
  redirect("/setup");
}