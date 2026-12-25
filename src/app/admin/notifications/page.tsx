import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isImageType, uploadImage } from "@/server/storage";

// Ukubwa wa juu wa picha: MB 5.
const MAX_IMAGE = 5 * 1024 * 1024;

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";
const inputStyle =
  "w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm text-[var(--brand)] outline-none focus:border-[var(--brand)]";
const label = "flex flex-col gap-1 text-xs font-bold";
const pill = "flex h-9 items-center rounded-full px-4 text-sm font-bold";

async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "ADMIN") redirect("/home");
  return profile;
}

function uuid(formData: FormData, key: string) {
  const id = String(formData.get(key) ?? "");
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

// Chapisha tangazo: kichwa, ujumbe, link ya hiari, na picha ya hiari.
async function postAction(formData: FormData) {
  "use server";
  const admin = await requireAdmin();
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  const body = String(formData.get("body") ?? "").trim().slice(0, 600);
  const linkRaw = String(formData.get("link") ?? "").trim().slice(0, 300);
  if (title.length < 2 || body.length < 2) return;
  const link = /^\/|^https?:\/\//i.test(linkRaw) ? linkRaw : null;

  // Picha ya hiari.
  let mediaUrl: string | null = null;
  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    if (!isImageType(image.type) || image.size > MAX_IMAGE) return;
    mediaUrl = await uploadImage(image);
  }

  const sql = db();
  await sql`
    INSERT INTO announcements (title, body, link, media_url, created_by)
    VALUES (${title}, ${body}, ${link}, ${mediaUrl}, ${admin.id}::uuid)
  `;
  revalidatePath("/admin/notifications");
}

async function deleteAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const sql = db();
  await sql`DELETE FROM announcements WHERE id = ${id}::uuid`;
  revalidatePath("/admin/notifications");
}

type Note = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  media_url: string | null;
  created_at: string;
  by_name: string | null;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

export default async function AdminNotificationsPage() {
  const profile = await requireAdmin();
  const sql = db();
  const notes = (await sql`
    SELECT a.id, a.title, a.body, a.link, a.media_url, a.created_at,
           u.full_name AS by_name
    FROM announcements a
    LEFT JOIN users u ON u.id = a.created_by
    ORDER BY a.created_at DESC
    LIMIT 100
  `) as Note[];

  return (
    <AppShell active="admin" fullName={profile.fullName}>
      {/* Menyu ndogo ya admin (inaonekana hata kwenye simu) */}
      <nav className="mb-4 flex flex-wrap gap-2">
        <Link
          href="/admin"
          className={`${pill} border border-[var(--line)] bg-white text-[var(--brand)]`}
        >
          Students
        </Link>
        <Link
          href="/admin/academics"
          className={`${pill} border border-[var(--line)] bg-white text-[var(--brand)]`}
        >
          Academics content
        </Link>
        <Link href="/admin/notifications" className={`${pill} bg-[var(--brand)] text-white`}>
          Notifications
        </Link>
      </nav>

      <h1 className="text-2xl font-bold lg:text-3xl">Notifications</h1>
      <p className="mt-1.5 text-sm">
        Post an update. Students see it with a bell on their Home.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Chapisha */}
        <section className={`${card} p-5`}>
          <h2 className="text-lg font-bold">New notification</h2>
          <form action={postAction} className="mt-4 flex flex-col gap-3">
            <label className={label}>
              Title
              <input
                name="title"
                placeholder="e.g. New past papers added"
                className={`${inputStyle} font-normal`}
              />
            </label>
            <label className={label}>
              Message
              <textarea
                name="body"
                rows={3}
                placeholder="e.g. Diploma Year 2 past papers are now available. Open Academics to study."
                className={`${inputStyle} font-normal`}
              />
            </label>
            <label className={label}>
              Link (optional)
              <input
                name="link"
                placeholder="/academics  or  https://..."
                className={`${inputStyle} font-normal`}
              />
            </label>
            <label className={label}>
              Image (optional)
              <input
                type="file"
                name="image"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--brand)] file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
              />
              <span className="text-[11px] font-normal text-[var(--brand)]/60">
                JPG, PNG, WEBP or GIF, up to 5 MB.
              </span>
            </label>
            <button
              type="submit"
              className="h-11 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
            >
              Post notification
            </button>
          </form>
        </section>

        {/* Orodha */}
        <section className={`${card} p-5`}>
          <h2 className="text-lg font-bold">Posted ({notes.length})</h2>
          {notes.length === 0 ? (
            <p className="mt-4 text-sm">Nothing posted yet.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="flex items-start gap-3 rounded-xl bg-[var(--soft)] p-3"
                >
                  <span className="min-w-0 flex-1">
                    <strong className="block text-sm">{note.title}</strong>
                    <span className="mt-0.5 block text-xs leading-snug">
                      {note.body}
                    </span>
                    <span className="mt-1 block text-xs">
                      {formatDate(note.created_at)}
                      {note.by_name ? ` · ${note.by_name}` : ""}
                      {note.link ? " · has link" : ""}
                      {note.media_url ? " · has image" : ""}
                    </span>
                  </span>
                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={note.id} />
                    <button
                      type="submit"
                      aria-label="Delete notification"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-white"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}