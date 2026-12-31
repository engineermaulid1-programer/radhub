import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { konektiFree } from "@/server/settings";
import { toWaNumber } from "@/server/connect";

type Member = {
  id: string;
  full_name: string;
  institution: string | null;
  level: string | null;
  year: string | null;
  whatsapp: string;
  instagram: string | null;
  linkedin: string | null;
  twitter: string | null;
  bio: string | null;
  visible: boolean;
  created_at: string;
};

async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "ADMIN") redirect("/home");
  return profile;
}

async function toggleKonektiFreeAction() {
  "use server";
  await requireAdmin();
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

async function adminSetVisibilityAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const makeVisible = formData.get("visible") === "true";
  if (!userId) return;
  const sql = db();
  await sql`
    UPDATE connect_profiles SET visible = ${makeVisible}, updated_at = now()
    WHERE user_id = ${userId}
  `;
  revalidatePath("/admin/konekti");
  revalidatePath("/connect");
}

async function adminRemoveAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  if (!userId) return;
  const sql = db();
  await sql`DELETE FROM connect_profiles WHERE user_id = ${userId}`;
  revalidatePath("/admin/konekti");
  revalidatePath("/connect");
}

function meta(m: Member) {
  return [m.institution, [m.level, m.year].filter(Boolean).join(" · ")]
    .filter(Boolean)
    .join("  •  ");
}

export default async function AdminKonektiPage() {
  const profile = await requireAdmin();
  const free = await konektiFree();

  const sql = db();
  const members = (await sql`
    SELECT u.id, u.full_name, u.institution, u.level, u.year,
           c.whatsapp, c.instagram, c.linkedin, c.twitter, c.bio, c.visible, c.created_at
    FROM connect_profiles c
    JOIN users u ON u.id = c.user_id
    ORDER BY c.created_at DESC
    LIMIT 500
  `) as Member[];

  const visibleCount = members.filter((m) => m.visible).length;
  const chip =
    "rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11.5px] font-bold text-[var(--brand)]";

  return (
    <AppShell active="admin" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Konekti control</h1>
      <p className="mt-1 text-sm font-semibold text-[#305d70]">
        Manage access and members.
      </p>

      <section className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-5">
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

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
          <p className="text-2xl font-bold text-[var(--brand)]">{members.length}</p>
          <p className="text-xs font-bold uppercase tracking-wide text-[#305d70]">
            On Konekti
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-white p-4">
          <p className="text-2xl font-bold text-[var(--brand)]">{visibleCount}</p>
          <p className="text-xs font-bold uppercase tracking-wide text-[#305d70]">
            Visible
          </p>
        </div>
      </div>

      <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Members
      </p>

      {members.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-6 text-center text-sm font-semibold text-[#305d70]">
          No students have joined Konekti yet.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {members.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-bold text-[var(--brand)]">
                  {m.full_name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <strong className="truncate text-[15px]">
                      {m.full_name}
                    </strong>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase ${
                        m.visible
                          ? "bg-[var(--soft)] text-[var(--brand)]"
                          : "bg-[#fbe9e7] text-[#C0392B]"
                      }`}
                    >
                      {m.visible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <span className="block text-[12.5px] font-semibold text-[#305d70]">
                    {meta(m) || "Radiography student"}
                  </span>
                </div>
              </div>

              {m.bio ? (
                <p className="mt-2 text-sm text-[var(--brand)]">{m.bio}</p>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/${toWaNumber(m.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={chip}
                >
                  WA: {m.whatsapp}
                </a>
                {m.instagram ? (
                  <a
                    href={`https://instagram.com/${m.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={chip}
                  >
                    @{m.instagram}
                  </a>
                ) : null}
                {m.linkedin ? (
                  <a
                    href={`https://linkedin.com/in/${m.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={chip}
                  >
                    LinkedIn
                  </a>
                ) : null}
                {m.twitter ? (
                  <a
                    href={`https://x.com/${m.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={chip}
                  >
                    @{m.twitter}
                  </a>
                ) : null}
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-[var(--line)] pt-3">
                <form action={adminSetVisibilityAction}>
                  <input type="hidden" name="userId" value={m.id} />
                  <input
                    type="hidden"
                    name="visible"
                    value={m.visible ? "false" : "true"}
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--soft)] px-4 py-2 text-xs font-bold text-[var(--brand)]"
                  >
                    {m.visible ? "Hide" : "Show"}
                  </button>
                </form>
                <form action={adminRemoveAction}>
                  <input type="hidden" name="userId" value={m.id} />
                  <button
                    type="submit"
                    className="rounded-xl border border-[#C0392B] px-4 py-2 text-xs font-bold text-[#C0392B]"
                  >
                    Remove
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}