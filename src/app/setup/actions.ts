"use server";

import { redirect } from "next/navigation";
import { getProfile, saveProfile } from "@/server/session";

const levels = ["Certificate", "Diploma", "Degree"];
const years = ["Year 1", "Year 2", "Year 3", "Year 4"];

export async function setupAction(formData: FormData) {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  // Chuo alichoandika mwenyewe kinashinda kile cha kwenye orodha.
  const typed = String(formData.get("institutionOther") ?? "").trim();
  const picked = String(formData.get("institution") ?? "").trim();
  const institution = (typed || picked).slice(0, 120);
  const level = String(formData.get("level") ?? "");
  const year = String(formData.get("year") ?? "");

  if (institution.length < 2) redirect("/setup?error=institution");
  if (!levels.includes(level)) redirect("/setup?error=level");
  if (!years.includes(year)) redirect("/setup?error=year");

  await saveProfile({ ...profile, institution, level, year });
  redirect("/home");
}