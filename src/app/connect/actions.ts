"use server";

import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { getProfile, normalizePhone } from "@/server/session";
import { instaHandle } from "@/server/connect";
import { konektiFree } from "@/server/settings";

// Jiunge Konekti: WhatsApp (lazima) + Instagram/bio (hiari).
// Gate ya malipo iko hapa: asiye premium (na si free mode) anapelekwa Premium.
export async function joinConnectAction(formData: FormData) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const free = await konektiFree();
  if (!profile.premium && !free) redirect("/premium");

  const phone = normalizePhone(String(formData.get("whatsapp") ?? ""));
  const instagram = instaHandle(String(formData.get("instagram") ?? ""));
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 300);
  if (!phone) redirect("/connect?step=form&error=phone");

  const sql = db();
  await sql`
    INSERT INTO connect_profiles (user_id, whatsapp, instagram, bio, visible)
    VALUES (${profile.id}, ${phone}, ${instagram}, ${bio || null}, true)
    ON CONFLICT (user_id) DO UPDATE
      SET whatsapp = EXCLUDED.whatsapp,
          instagram = EXCLUDED.instagram,
          bio = EXCLUDED.bio,
          visible = true,
          updated_at = now()
  `;
  redirect("/connect");
}

// Jificha: usionekane na wengine (lakini unaendelea kuwaona). Details zinabaki.
export async function hideConnectAction() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const sql = db();
  await sql`UPDATE connect_profiles SET visible = false, updated_at = now() WHERE user_id = ${profile.id}`;
  redirect("/connect");
}

// Rudi kuonekana na wengine.
export async function showConnectAction() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const sql = db();
  await sql`UPDATE connect_profiles SET visible = true, updated_at = now() WHERE user_id = ${profile.id}`;
  redirect("/connect");
}