import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl, uploadPdf } from "@/server/storage";
import { levels, allYears, isLevel } from "@/lib/programs";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";
const inputStyle =
  "h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-sm text-[var(--brand)] outline-none focus:border-[var(--brand)]";
const label = "flex flex-col gap-1 text-xs font-bold";
const pill = "flex h-9 items-center rounded-full px-4 text-sm font-bold";

const kinds = [
  { id: "notes", label: "Notes" },
  { id: "past_paper", label: "Past papers" },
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

// Ongeza somo: level, year (au "All years"), jina na code.
async function addSubjectAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const level = String(formData.get("level") ?? "");
  const yearRaw = String(formData.get("year") ?? "");
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  if (!isLevel(level) || name.length < 2) return;
  const year = allYears.includes(yearRaw) ? yearRaw : null;
  const code = String(formData.get("code") ?? "").trim().slice(0, 20) || null;
  const sql = db();
  await sql`
    INSERT INTO subjects (level, year, name, code)
    VALUES (${level}, ${year}, ${name}, ${code})
  `;
  revalidatePath("/admin/academics");
}

// Ukubwa wa juu wa faili: MB 15.
const MAX_FILE = 15 * 1024 * 1024;

// Ongeza maudhui kwenye somo lililochaguliwa. Upload PDF au bandika link.
async function addMaterialAction(formData: FormData) {
  "use server";
  const admin = await requireAdmin();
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
    INSERT INTO materials (subject_id, kind, title, url, is_premium, uploaded_by)
    VALUES (${subjectId}::uuid, ${kind}, ${title}, ${url}, ${isPremium}, ${admin.id}::uuid)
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

// Geuza material kati ya Free na Premium (hata baada ya kupakia).
async function togglePremiumAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const sql = db();
  await sql`
    UPDATE materials SET is_premium = NOT COALESCE(is_premium, false)
    WHERE id = ${id}::uuid
  `;
  revalidatePath("/admin/academics");
}

async function deleteSubjectAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const sql = db();
  await sql`DELETE FROM materials WHERE subject_id = ${id}::uuid`;
  await sql`DELETE FROM subjects WHERE id = ${id}::uuid`;
  revalidatePath("/admin/academics");
}

// Weka/badilisha course code ya somo.
async function setCodeAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = uuid(formData, "id");
  if (!id) return;
  const code = String(formData.get("code") ?? "").trim().slice(0, 20) || null;
  const sql = db();
  await sql`UPDATE subjects SET code = ${code} WHERE id = ${id}::uuid`;
  revalidatePath("/admin/academics");
}

type Row = {
  id: string;
  level: string;
  year: string | null;
  name: string;
  code: string | null;
  material_id: string | null;
  kind: string | null;
  title: string | null;
  url: string | null;
  is_premium: boolean | null;
  uploaded_by_name: string | null;
};

type Subject = {
  id: string;
  level: string;
  year: string | null;
  name: string;
  code: string | null;
  items: Row[];
};

export default async function AdminAcademicsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await requireAdmin();
  const params = await searchParams;
  const wanted = typeof params.s === "string" ? params.s : "";
  const mtab = params.mtab === "past_paper" ? "past_paper" : "notes";

  const sql = db();
  const rows = (await sql`
    SELECT s.id, s.level, s.year, s.name, s.code,
           m.id AS material_id, m.kind, m.title, m.url, m.is_premium,
           u.full_name AS uploaded_by_name
    FROM subjects s
    LEFT JOIN materials m ON m.subject_id = s.id
    LEFT JOIN users u ON u.id = m.uploaded_by
    ORDER BY s.level, s.year NULLS FIRST, s.name, m.created_at
  `) as Row[];

  // Panga: kila somo na orodha ya maudhui yake.
  const subjects = new Map<string, Subject>();
  for (const row of rows) {
    if (!subjects.has(row.id)) {
      subjects.set(row.id, {
        id: row.id,
        level: row.level,
        year: row.year,
        name: row.name,
        code: row.code,
        items: [],
      });
    }
    if (row.material_id) subjects.get(row.id)!.items.push(row);
  }
  const subjectList = [...subjects.values()];

  // Panga masomo kwa level: Diploma, Degree, kisha nyingine.
  const levelOrder = [
    ...levels.filter((l) => subjectList.some((s) => s.level === l)),
    ...[...new Set(subjectList.map((s) => s.level))].filter(
      (l) => !isLevel(l),
    ),
  ];
  const yearOrder = [...allYears, "All years"];

  // Somo lililochaguliwa (kutoka kwenye anwani ?s=...).
  const selected = subjectList.find((s) => s.id === wanted) ?? null;
  const activeMaterials = selected
    ? selected.items.filter((m) => m.kind === mtab)
    : [];

  // Link za kufungua materials za somo lililochaguliwa pekee.
  const openLinks: Record<string, string> = {};
  if (selected) {
    await Promise.all(
      selected.items
        .filter((m) => m.url)
        .map(async (m) => {
          openLinks[m.material_id as string] = isExternal(m.url as string)
            ? (m.url as string)
            : ((await signedUrl(m.url as string)) ?? "#");
        }),
    );
  }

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
          className={`${pill} bg-[var(--brand)] text-white`}
        >
          Academics content
        </Link>
        <Link
          href="/admin/notifications"
          className={`${pill} border border-[var(--line)] bg-white text-[var(--brand)]`}
        >
          Notifications
        </Link>
      </nav>

      <h1 className="text-2xl font-bold lg:text-3xl">Academics content</h1>
      <p className="mt-1.5 text-sm">
        Chagua somo upande wa kushoto, kisha ongeza au ondoa materials zake.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* KUSHOTO: ongeza somo + orodha ya masomo */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Ongeza somo */}
          <section className={`${card} p-5`}>
            <h2 className="text-lg font-bold">Add a subject</h2>
            <form action={addSubjectAction} className="mt-4 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>
                  Level
                  <select
                    name="level"
                    className={inputStyle}
                    defaultValue="Diploma"
                  >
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
                    {allYears.map((y) => (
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
              <label className={label}>
                Course code (optional)
                <input
                  name="code"
                  placeholder="e.g. CRT04101"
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

          {/* Orodha ya masomo: Level -> Year, inayoweza ku-scroll */}
          <section className={`${card} p-5`}>
            <h2 className="text-lg font-bold">
              Subjects ({subjectList.length})
            </h2>
            {subjectList.length === 0 ? (
              <p className="mt-3 text-sm">No subjects yet. Add one above.</p>
            ) : (
              <div className="mt-3 flex max-h-[26rem] flex-col gap-5 overflow-y-auto pr-1">
                {levelOrder.map((lv) => {
                  const inLevel = subjectList.filter((s) => s.level === lv);
                  const yrs = yearOrder.filter((y) =>
                    inLevel.some((s) => (s.year ?? "All years") === y),
                  );
                  return (
                    <div key={lv}>
                      <p className="pb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand)]">
                        {lv}
                      </p>
                      <div className="flex flex-col gap-3">
                        {yrs.map((yr) => (
                          <div key={yr}>
                            <p className="pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brand)]">
                              {yr}
                            </p>
                            <ul className="flex flex-col gap-2">
                              {inLevel
                                .filter((s) => (s.year ?? "All years") === yr)
                                .map((s) => {
                                  const on = s.id === selected?.id;
                                  return (
                                    <li key={s.id}>
                                      <Link
                                        href={`/admin/academics?s=${s.id}`}
                                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                                          on
                                            ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                                            : "border-[var(--line)] bg-white text-[var(--brand)] hover:border-[var(--brand)]/30"
                                        }`}
                                      >
                                        <span className="min-w-0">
                                          <strong className="block truncate">
                                            {s.name}
                                          </strong>
                                          {s.code ? (
                                            <span
                                              className={`text-xs ${on ? "text-white" : "text-[var(--brand)]"}`}
                                            >
                                              {s.code}
                                            </span>
                                          ) : null}
                                        </span>
                                        <span
                                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                            on
                                              ? "bg-white/20 text-white"
                                              : "bg-[var(--soft)] text-[var(--brand)]"
                                          }`}
                                        >
                                          {s.items.length}
                                        </span>
                                      </Link>
                                    </li>
                                  );
                                })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* KULIA: somo lililochaguliwa — ongeza na ona materials */}
        <div className="lg:col-span-7">
          {selected === null ? (
            <section
              className={`${card} flex min-h-[16rem] flex-col items-center justify-center p-8 text-center`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--soft)] text-[var(--brand)]">
                <Icon name="book" size={26} />
              </span>
              <strong className="mt-4 block">
                {subjectList.length === 0
                  ? "Add a subject to begin"
                  : "Select a subject"}
              </strong>
              <span className="mt-1 text-sm text-[var(--brand)]/60">
                {subjectList.length === 0
                  ? "Create your first subject on the left."
                  : "Tap a subject on the left to add and view its materials."}
              </span>
            </section>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Kichwa cha somo */}
              <section className={`${card} p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold">
                      {selected.name}
                    </h2>
                    <p className="text-sm text-[var(--brand)]/60">
                      {selected.level} · {selected.year ?? "All years"} ·{" "}
                      {selected.items.length}{" "}
                      {selected.items.length === 1 ? "material" : "materials"}
                    </p>
                  </div>
                  <form action={deleteSubjectAction}>
                    <input type="hidden" name="id" value={selected.id} />
                    <button
                      type="submit"
                      className="h-9 shrink-0 rounded-lg border border-[var(--line)] px-3 text-xs font-bold"
                    >
                      Delete subject
                    </button>
                  </form>
                </div>
                <form action={setCodeAction} className="mt-3 flex items-end gap-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <label className="flex flex-1 flex-col gap-1 text-xs font-bold">
                    Course code
                    <input
                      name="code"
                      defaultValue={selected.code ?? ""}
                      placeholder="e.g. CRT04101"
                      className={`${inputStyle} font-normal`}
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-11 shrink-0 rounded-xl border border-[var(--line)] px-4 text-sm font-bold"
                  >
                    Save
                  </button>
                </form>
              </section>

              {/* Ongeza material kwenye somo hili */}
              <section className={`${card} p-5`}>
                <h3 className="font-bold">Add material</h3>
                <form
                  action={addMaterialAction}
                  className="mt-4 flex flex-col gap-3"
                >
                  <input type="hidden" name="subject_id" value={selected.id} />
                  <div className="grid grid-cols-2 gap-3">
                    <label className={label}>
                      Type
                      <select
                        name="kind"
                        className={inputStyle}
                        defaultValue="notes"
                      >
                        {kinds.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={label}>
                      Access
                      <select
                        name="is_premium"
                        className={inputStyle}
                        defaultValue=""
                      >
                        <option value="">Free</option>
                        <option value="1">Premium</option>
                      </select>
                    </label>
                  </div>
                  <label className={label}>
                    Title
                    <input
                      name="title"
                      placeholder="e.g. Pathology CAT 2 (2019)"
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
              </section>

              {/* Materials: Notes na Past papers kila kimoja na tabu yake */}
              <section className={`${card} p-5`}>
                <h3 className="font-bold">
                  Materials ({selected.items.length})
                </h3>
                {/* Tabu: Notes / Past papers */}
                <div className="mt-3 flex gap-2">
                  {kinds.map((k) => {
                    const n = selected.items.filter(
                      (m) => m.kind === k.id,
                    ).length;
                    const on = k.id === mtab;
                    return (
                      <Link
                        key={k.id}
                        href={`/admin/academics?s=${selected.id}&mtab=${k.id}`}
                        className={`flex h-9 items-center gap-2 rounded-full px-4 text-sm font-bold ${
                          on
                            ? "bg-[var(--brand)] text-white"
                            : "border border-[var(--line)] bg-white text-[var(--brand)]"
                        }`}
                      >
                        {k.label}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] ${
                            on ? "bg-white/20" : "bg-[var(--soft)]"
                          }`}
                        >
                          {n}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                {activeMaterials.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--brand)]/60">
                    No {mtab === "notes" ? "notes" : "past papers"} yet for this
                    subject.
                  </p>
                ) : (
                  <ul className="mt-3 flex max-h-[24rem] flex-col gap-2 overflow-y-auto pr-1">
                    {activeMaterials.map((m) => (
                      <li
                        key={m.material_id}
                        className="flex items-center gap-3 rounded-xl bg-[var(--soft)] px-3 py-2"
                      >
                        <span className="min-w-0 flex-1">
                          <strong className="block truncate text-sm">
                            {m.title}
                          </strong>
                          <span className="text-xs text-[var(--brand)]/70">
                            {m.is_premium ? "Premium" : "Free"}
                            {m.uploaded_by_name
                              ? ` · Added by ${m.uploaded_by_name}`
                              : ""}
                          </span>
                        </span>
                        <form action={togglePremiumAction}>
                          <input
                            type="hidden"
                            name="id"
                            value={m.material_id ?? ""}
                          />
                          <button
                            type="submit"
                            className="whitespace-nowrap rounded-lg border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]"
                          >
                            {m.is_premium ? "Make Free" : "Make Premium"}
                          </button>
                        </form>
                        <a
                          href={openLinks[m.material_id ?? ""] ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold underline"
                        >
                          Open
                        </a>
                        <form action={deleteMaterialAction}>
                          <input
                            type="hidden"
                            name="id"
                            value={m.material_id ?? ""}
                          />
                          <button
                            type="submit"
                            aria-label="Delete material"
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
          )}
        </div>
      </div>
    </AppShell>
  );
}