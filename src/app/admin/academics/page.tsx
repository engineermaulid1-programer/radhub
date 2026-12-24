import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl, uploadPdf } from "@/server/storage";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";
const inputStyle =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-sm text-[var(--brand)] outline-none focus:border-[var(--brand)]";
const label = "flex flex-col gap-1 text-xs font-bold";

const levels = ["Certificate", "Diploma", "Degree"];
const years = ["Year 1", "Year 2", "Year 3"];
const kinds = [
  { id: "notes", label: "Notes" },
  { id: "past_paper", label: "Past paper" },
  { id: "book", label: "Book" },
];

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

// Ongeza somo: level, year (au "All years"), na jina.
async function addSubjectAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const level = String(formData.get("level") ?? "");
  const yearRaw = String(formData.get("year") ?? "");
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  if (!levels.includes(level) || name.length < 2) return;
  const year = years.includes(yearRaw) ? yearRaw : null;
  const sql = db();
  await sql`
    INSERT INTO subjects (level, year, name)
    VALUES (${level}, ${year}, ${name})
  `;
  revalidatePath("/admin/academics");
}

// Ukubwa wa juu wa faili: MB 15.
const MAX_FILE = 15 * 1024 * 1024;

// Ongeza maudhui kwenye somo. Unaweza ku-upload PDF, au kubandika link.
async function addMaterialAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const subjectId = uuid(formData, "subject_id");
  const kind = String(formData.get("kind") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 160);
  const urlInput = String(formData.get("url") ?? "").trim().slice(0, 500);
  const file = formData.get("file");
  const isPremium = Boolean(formData.get("is_premium"));

  if (!subjectId) return;
  if (!kinds.some((k) => k.id === kind)) return;
  if (title.length < 2) return;

  // Faili likiwepo, tunaliweka Supabase na kuhifadhi NJIA yake.
  // Kama hakuna faili, tunahifadhi link iliyobandikwa.
  let url = "";
  if (file instanceof File && file.size > 0) {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf || file.size > MAX_FILE) return;
    url = await uploadPdf(file);
  } else if (isExternal(urlInput)) {
    url = urlInput;
  } else {
    return;
  }

  const sql = db();
  await sql`
    INSERT INTO materials (subject_id, kind, title, url, is_premium)
    VALUES (${subjectId}::uuid, ${kind}, ${title}, ${url}, ${isPremium})
  `;
  revalidatePath("/admin/academics");
}

async function deleteMaterialAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const sql = db();
  await sql`DELETE FROM materials WHERE id = ${id}::uuid`;
  revalidatePath("/admin/academics");
}

async function deleteSubjectAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const sql = db();
  await sql`DELETE FROM subjects WHERE id = ${id}::uuid`;
  revalidatePath("/admin/academics");
}

type Row = {
  id: string;
  level: string;
  year: string | null;
  name: string;
  material_id: string | null;
  kind: string | null;
  title: string | null;
  url: string | null;
  is_premium: boolean | null;
};

export default async function AdminAcademicsPage() {
  const profile = await requireAdmin();
  const sql = db();
  const rows = (await sql`
    SELECT s.id, s.level, s.year, s.name,
           m.id AS material_id, m.kind, m.title, m.url, m.is_premium
    FROM subjects s
    LEFT JOIN materials m ON m.subject_id = s.id
    ORDER BY s.level, s.year NULLS FIRST, s.name, m.created_at
  `) as Row[];

  // Panga: kila somo na orodha ya maudhui yake.
  const subjects = new Map<
    string,
    { id: string; level: string; year: string | null; name: string; items: Row[] }
  >();
  for (const row of rows) {
    if (!subjects.has(row.id)) {
      subjects.set(row.id, {
        id: row.id,
        level: row.level,
        year: row.year,
        name: row.name,
        items: [],
      });
    }
    if (row.material_id) subjects.get(row.id)!.items.push(row);
  }
  const subjectList = [...subjects.values()];

  // Link za kufungua: faili la ndani linapata signed URL ya muda; link ya nje inabaki.
  const openLinks: Record<string, string> = {};
  await Promise.all(
    rows
      .filter((row) => row.material_id && row.url)
      .map(async (row) => {
        openLinks[row.material_id as string] = isExternal(row.url as string)
          ? (row.url as string)
          : ((await signedUrl(row.url as string)) ?? "#");
      }),
  );

  return (
    <AppShell active="admin" fullName={profile.fullName}>
      <Link href="/admin" className="flex h-9 items-center text-sm font-bold">
        &lsaquo; Admin dashboard
      </Link>
      <h1 className="mt-1 text-2xl font-bold lg:text-3xl">Academics content</h1>
      <p className="mt-1.5 text-sm">
        Add subjects, then add notes, past papers and books to each subject.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Ongeza somo */}
        <section className={`${card} p-5`}>
          <h2 className="text-lg font-bold">Add a subject</h2>
          <form action={addSubjectAction} className="mt-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <label className={label}>
                Level
                <select name="level" className={inputStyle} defaultValue="Certificate">
                  {levels.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className={label}>
                Year
                <select name="year" className={inputStyle} defaultValue="Year 1">
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                  <option value="all">All years</option>
                </select>
              </label>
            </div>
            <label className={label}>
              Subject name
              <input
                name="name"
                placeholder="e.g. Radiographic Technique I"
                className={`${inputStyle} font-normal`}
              />
            </label>
            <button
              type="submit"
              className="h-11 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
            >
              Add subject
            </button>
          </form>
        </section>

        {/* Ongeza maudhui */}
        <section className={`${card} p-5`}>
          <h2 className="text-lg font-bold">Add material</h2>
          {subjectList.length === 0 ? (
            <p className="mt-4 text-sm">Add a subject first.</p>
          ) : (
            <form
              action={addMaterialAction}
              encType="multipart/form-data"
              className="mt-4 flex flex-col gap-3"
            >
              <label className={label}>
                Subject
                <select name="subject_id" className={inputStyle}>
                  {subjectList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.level}, {s.year ?? "All years"} — {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>
                  Type
                  <select name="kind" className={inputStyle} defaultValue="notes">
                    {kinds.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Access
                  <select name="is_premium" className={inputStyle} defaultValue="">
                    <option value="">Free</option>
                    <option value="1">Premium</option>
                  </select>
                </label>
              </div>
              <label className={label}>
                Title
                <input
                  name="title"
                  placeholder="e.g. Chapter 1 notes"
                  className={`${inputStyle} font-normal`}
                />
              </label>
              <label className={label}>
                Upload PDF
                <input
                  type="file"
                  name="file"
                  accept="application/pdf"
                  className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--brand)] file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
                />
              </label>
              <label className={label}>
                Or paste a link (optional)
                <input
                  name="url"
                  placeholder="https://..."
                  className={`${inputStyle} font-normal`}
                />
              </label>
              <button
                type="submit"
                className="h-11 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
              >
                Add material
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Orodha ya masomo */}
      <h2 className="mt-8 text-lg font-bold">
        Subjects ({subjectList.length})
      </h2>
      {subjectList.length === 0 ? (
        <p className={`${card} mt-3 p-6 text-center`}>No subjects yet.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-4">
          {subjectList.map((s) => (
            <section key={s.id} className={`${card} p-5`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <strong className="block">{s.name}</strong>
                  <span className="text-sm">
                    {s.level}, {s.year ?? "All years"}
                  </span>
                </div>
                <form action={deleteSubjectAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button
                    type="submit"
                    className="h-9 rounded-lg border border-[var(--line)] px-3 text-xs font-bold"
                  >
                    Delete subject
                  </button>
                </form>
              </div>
              {s.items.length === 0 ? (
                <p className="mt-3 text-sm">No materials yet.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {s.items.map((m) => (
                    <li
                      key={m.material_id}
                      className="flex items-center gap-3 rounded-xl bg-[var(--soft)] px-3 py-2"
                    >
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-sm">
                          {m.title}
                        </strong>
                        <span className="text-xs">
                          {kinds.find((k) => k.id === m.kind)?.label}
                          {m.is_premium ? " · Premium" : " · Free"}
                        </span>
                      </span>
                      <a
                        href={openLinks[m.material_id ?? ""] ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold underline"
                      >
                        Open
                      </a>
                      <form action={deleteMaterialAction}>
                        <input type="hidden" name="id" value={m.material_id ?? ""} />
                        <button
                          type="submit"
                          aria-label="Delete material"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)]"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}