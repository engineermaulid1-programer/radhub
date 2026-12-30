import { redirect } from "next/navigation";
import { getProfile } from "@/server/session";

// Ukurasa wa mwanzo: aliye-login anaenda Home, mwingine anaenda Create account.
export default async function RootPage() {
  const profile = await getProfile();
  redirect(profile ? "/home" : "/register");
}