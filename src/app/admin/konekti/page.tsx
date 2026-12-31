import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { konektiFree } from "@/server/settings";

// Geuza hali ya Konekti: free kwa wote (testing)  <->  premium only.
async function toggleKonektiFreeAction() {
  "use server";
  const profile = await getProfile();
  if (!profile || profile.role !== "ADMIN") redirect("/home");

  const now = await konektiFree();
  const sql = db();
  await sql`
    INSERT INTO settings (key, value)
    VALUES ('konekti_free', ${now ? "false" : "true"})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
  revalidatePath("/admin/konekti");
  revalidatePath("/connect");
}

export default async function AdminKonektiPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "ADMIN") redirect("/home");

  const free = await konektiFree();

  return (
    <AppShell active="admin" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Konekti</h1>
      <p className="mt-1 text-sm font-semibold text-[#305d70]">
        Control who can use Konekti.
      </p>

      <section className="mx-auto mt-5 max-w-lg rounded-2xl border border-[var(--line)] bg-white p-5">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              free
                ? "bg-[var(--accent)] text-[var(--brand)]"
                : "bg-[var(--soft)] text-[var(--brand)]"
            }`}
          >
            <Icon name={free ? "connect" : "lock"} size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block">
              {free ? "Free for everyone (testing)" : "Premium only"}
            </strong>
            <span className="text-[13px] font-semibold text-[#305d70]">
              {free
                ? "Any logged-in student can use Konekti right now."
                : "Only Premium students can use Konekti."}
            </span>
          </div>
        </div>

        <form action={toggleKonektiFreeAction} className="mt-5">
          <button
            type="submit"
            className={`flex h-12 w-full items-center justify-center rounded-2xl text-base font-bold ${
              free
                ? "border border-[var(--line)] bg-white text-[var(--brand)]"
                : "bg-[var(--brand)] text-white"
            }`}
          >
            {free ? "Switch to Premium only" : "Make free for everyone (testing)"}
          </button>
        </form>
      </section>

      <p className="mx-auto mt-4 max-w-lg text-center text-xs font-semibold text-[#305d70]">
        Use free mode to test Konekti with a few students, then switch back to
        Premium only.
      </p>
    </AppShell>
  );
}