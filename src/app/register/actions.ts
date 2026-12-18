"use server";

import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { hashPassword, normalizePhone, startSession } from "@/server/session";

export async function registerAction(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const agree = formData.get("agree");

  if (fullName.length < 3 || fullName.length > 80) {
    redirect("/register?error=name");
  }
  if (!phone) redirect("/register?error=phone");
  if (email && (email.length > 120 || !/^\S+@\S+\.\S+$/.test(email))) {
    redirect("/register?error=email");
  }
  if (password.length < 8 || password.length > 200) {
    redirect("/register?error=password");
  }
  if (!agree) redirect("/register?error=agree");

  const passwordHash = await hashPassword(password);

  // Simu moja ni account moja. Kama simu tayari ipo, hakuna mstari unaorudi.
  const sql = db();
  const rows = await sql`
    INSERT INTO users (full_name, phone, email, password_hash)
    VALUES (${fullName}, ${phone}, ${email || null}, ${passwordHash})
    ON CONFLICT (phone) DO NOTHING
    RETURNING id
  `;
  if (rows.length === 0) redirect("/register?error=taken");

  await startSession(rows[0].id);
  redirect("/setup");
}