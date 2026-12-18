"use server";

import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { normalizePhone, startSession, verifyPassword } from "@/server/session";

export async function loginAction(formData: FormData) {
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const password = String(formData.get("password") ?? "");

  // Ujumbe ni mmoja kwa kosa lolote, ili mtu asijue kama simu ipo au haipo.
  if (!phone || password.length === 0 || password.length > 200) {
    redirect("/login?error=1");
  }

  const sql = db();
  const rows = await sql`
    SELECT id, password_hash FROM users WHERE phone = ${phone}
  `;
  const user = rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    redirect("/login?error=1");
  }

  await startSession(user.id);
  redirect("/home");
}