import { cookies } from "next/headers";

const COOKIE = "radhub_profile";

export type Profile = {
  fullName: string;
  phone: string;
  email?: string;
  institution?: string;
  level?: string;
  year?: string;
};

// Soma taarifa za mwanafunzi aliyeingia. Inarudisha null kama hakuna.
export async function getProfile(): Promise<Profile | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

// Hifadhi taarifa za mwanafunzi kwa siku 30.
export async function saveProfile(profile: Profile) {
  const store = await cookies();
  store.set(COOKIE, JSON.stringify(profile), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

// Mtoe mwanafunzi (Log out): futa taarifa zake kwenye browser hii.
export async function clearProfile() {
  const store = await cookies();
  store.delete(COOKIE);
}