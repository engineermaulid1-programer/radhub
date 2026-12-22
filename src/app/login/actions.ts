"use server";

import { redirect } from "next/navigation";
import { db } from "@/server/db";
import {
  hashPassword,
  normalizeEmail,
  startSession,
  verifyPassword,
} from "@/server/session";

export async function loginAction(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");

  // Ujumbe ni mmoja kwa kosa lolote, ili mtu asijue kama email ipo au haipo.
  if (!email || password.length === 0 || password.length > 200) {
    redirect("/login?error=1");
  }

  const sql = db();
  const rows = await sql`
    SELECT id, password_hash FROM users WHERE email = ${email}
  `;
  const user = rows[0];

  if (!user) {
    // Fanya kazi ile ile ya hash hata kama email haipo, ili muda wa
    // kujibu usifichue kama account ipo.
    await hashPassword(password);
    redirect("/login?error=1");
  }
  if (!(await verifyPassword(password, user.password_hash))) {
    redirect("/login?error=1");
  }

  await startSession(user.id);
  redirect("/home");
}