"use server";

import { redirect } from "next/navigation";
import { db } from "@/server/db";
import {
  hashPassword,
  normalizeEmail,
  normalizePhone,
  startSession,
} from "@/server/session";

export type RegisterState = {
  errors: {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    agree?: string;
  };
  values: { fullName: string; email: string; phone: string };
};

export async function registerAction(
  _previous: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const emailInput = String(formData.get("email") ?? "").trim();
  const phoneInput = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Tunarudisha alichoandika (isipokuwa password), ili asiandike upya.
  const values = { fullName, email: emailInput, phone: phoneInput };
  const errors: RegisterState["errors"] = {};

  const email = normalizeEmail(emailInput);
  const phone = normalizePhone(phoneInput);

  if (fullName.length < 3 || fullName.length > 80) {
    errors.fullName = "Enter your full name.";
  }
  if (!email) {
    errors.email = "Enter a valid email, for example name@gmail.com.";
  }
  if (!phone) {
    errors.phone = "Enter a valid phone number, for example 0712 345 678.";
  }
  if (password.length < 8 || password.length > 200) {
    errors.password = "Your password must have at least 8 characters.";
  }
  if (!formData.get("agree")) {
    errors.agree = "Please agree to the terms to continue.";
  }
  if (!email || !phone || Object.keys(errors).length > 0) {
    return { errors, values };
  }

  const passwordHash = await hashPassword(password);

  // Email moja ni account moja, na simu moja ni account moja.
  // Database yenyewe ndiyo inayokataa nakala; hakuna mstari unaorudi.
  const sql = db();
  const rows = await sql`
    INSERT INTO users (full_name, email, phone, password_hash)
    VALUES (${fullName}, ${email}, ${phone}, ${passwordHash})
    ON CONFLICT DO NOTHING
    RETURNING id
  `;

  if (rows.length === 0) {
    const taken = await sql`
      SELECT email, phone FROM users
      WHERE email = ${email} OR phone = ${phone}
    `;
    if (taken.some((row) => row.email === email)) {
      errors.email = "This email already has an account. Log in instead.";
    }
    if (taken.some((row) => row.phone === phone)) {
      errors.phone = "This phone number is already used by another account.";
    }
    return { errors, values };
  }

  await startSession(rows[0].id);
  redirect("/setup");
}