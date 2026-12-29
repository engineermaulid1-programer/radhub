import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { levels } from "@/lib/programs";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";
const inputStyle =
  "h-11 rounded-xl border border-[var(--line)] bg-white px-3 text-sm text-[var(--brand)] outline-none focus:border-[var(--brand)]";
const smallButton = "h-9 whitespace-nowrap rounded-lg px-3 text-xs font-bold";

// Vichujio vyote vya ukurasa huu. Kuongeza chaguo: ongeza mstari mmoja.
const periods = [
  { id: "1", label: "24 hours" },
  { id: "7", label: "7 days" },
  { id: "30", label: "30 days" },
];
const activities = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
];
const plans = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "unpaid", label: "Not paid" },
];

function pick(value: unknown, allowed: readonly string[], fallback: string) {
  return typeof value === "string" && allowed.includes(value)
    ? value
    : fallback;
}

function formatDate(value: unknown) {
  if (!value) return "-";
  return new Date(String(value)).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

// "Online now", "25 min ago", "3 hours ago", "Yesterday", "5 days ago", au tarehe.
// Dakika zinahesabiwa na database, ili saa ya server isilete tofauti.
function lastSeen(minutes: number | null, value: unknown) {
  if (minutes === null) return "Never opened";
  if (minutes < 15) return "Online now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(value);
}

// Kila kitendo cha admin kinakagua upya kwamba aliyeingia ni ADMIN.
async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "ADMIN") redirect("/home");
  return profile;
}

function studentId(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

// Mwanafunzi amelipa: mwongezee siku 30 za Premium.
async function markPaidAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = studentId(formData);
  if (!id) return;
  const sql = db();
  await sql`
    UPDATE users
    SET premium_until =
      GREATEST(COALESCE(premium_until, now()), now()) + interval '30 days'
    WHERE id = ${id}::uuid AND role = 'STUDENT'
  `;
  revalidatePath("/admin");
}

// Ondoa Premium (mfano: uliweka kwa makosa).
async function removePaidAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = studentId(formData);
  if (!id) return;
  const sql = db();
  await sql`
    UPDATE users SET premium_until = NULL
    WHERE id = ${id}::uuid AND role = 'STUDENT'
  `;
  revalidatePath("/admin");
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const profile = await requireAdmin();

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const days = pick(
    params.days,
    periods.map((item) => item.id),
    "7",
  );
  const activity = pick(
    params.activity,
    activities.map((item) => item.id),
    "all",
  );
  const plan = pick(
    params.plan,
    plans.map((item) => item.id),
    "all",
  );
  const level = pick(params.level, levels, "");
  const like = `%${q}%`;
  const period = periods.find((item) => item.id === days)?.label ?? "7 days";

  // ACTIVE = amefungua RADHUB ndani ya kipindi kilichochaguliwa.
  // INACTIVE = hajafungua ndani ya kipindi hicho, au hajawahi kufungua.
  const sql = db();
  const [stats] = await sql`
    SELECT
      count(*)::int AS total,
      (count(*) FILTER (
        WHERE last_seen_at >= now() - make_interval(days => ${days}::int)
      ))::int AS active,
      (count(*) FILTER (WHERE premium_until > now()))::int AS paid,
      (count(*) FILTER (
        WHERE created_at >= now() - make_interval(days => ${days}::int)
      ))::int AS fresh
    FROM users
    WHERE role = 'STUDENT'
  `;
  const byLevel = await sql`
    SELECT COALESCE(level, 'Not set') AS name, count(*)::int AS total
    FROM users
    WHERE role = 'STUDENT'
    GROUP BY 1
    ORDER BY 2 DESC
  `;
  const students = await sql`
    SELECT id, full_name, phone, email, institution, level, year,
           created_at, last_seen_at, premium_until,
           floor(extract(epoch FROM (now() - last_seen_at)) / 60)::int AS seen_minutes,
           (premium_until IS NOT NULL AND premium_until > now()) AS paid,
           (last_seen_at IS NOT NULL
            AND last_seen_at >= now() - make_interval(days => ${days}::int)) AS active
    FROM users
    WHERE role = 'STUDENT'
      AND (${q}::text = ''
           OR full_name ILIKE ${like}::text
           OR email ILIKE ${like}::text
           OR phone LIKE ${like}::text
           OR institution ILIKE ${like}::text)
      AND (${level}::text = '' OR level = ${level}::text)
      AND (${activity}::text <> 'active'
           OR last_seen_at >= now() - make_interval(days => ${days}::int))
      AND (${activity}::text <> 'inactive'
           OR last_seen_at IS NULL
           OR last_seen_at < now() - make_interval(days => ${days}::int))
      AND (${plan}::text <> 'paid' OR premium_until > now())
      AND (${plan}::text <> 'unpaid'
           OR premium_until IS NULL OR premium_until <= now())
    ORDER BY last_seen_at DESC NULLS LAST, created_at DESC
    LIMIT 200
  `;

  const numbers = [
    { label: "All students", value: stats.total, dark: true },
    { label: `Active, ${period}`, value: stats.active },
    { label: `Inactive, ${period}`, value: stats.total - stats.active },
    { label: "Paid", value: stats.paid },
    { label: `New, ${period}`, value: stats.fresh },
  ];

  const filtered =
    days !== "7" ||
    activity !== "all" ||
    plan !== "all" ||
    level !== "" ||
    q !== "";

  return (
    <AppShell active="admin" fullName={profile.fullName}>
      {/* Menyu ndogo ya admin (inaonekana hata kwenye simu) */}
      <nav className="mb-4 flex flex-wrap gap-2">
        <Link
          href="/admin"
          className="flex h-9 items-center rounded-full bg-[var(--brand)] px-4 text-sm font-bold text-white"
        >
          Students
        </Link>
        <Link
          href="/admin/academics"
          className="flex h-9 items-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-bold text-[var(--brand)]"
        >
          Academics content
        </Link>
        <Link
          href="/admin/notifications"
          className="flex h-9 items-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-bold text-[var(--brand)]"
        >
          Notifications
        </Link>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider">
            Admin dashboard
          </p>
          <h1 className="text-2xl font-bold lg:text-3xl">Students</h1>
        </div>
        <p className="text-sm">
          Showing <strong>{students.length}</strong> of {stats.total}
          {students.length === 200 ? " (first 200)" : ""}
        </p>
      </div>

      {/* Idadi kuu */}
      <dl className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5 lg:gap-3">
        {numbers.map((item) => (
          <div
            key={item.label}
            className={
              item.dark
                ? "col-span-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-white lg:col-span-1"
                : `${card} px-4 py-3`
            }
          >
            <dt className="text-xs">{item.label}</dt>
            <dd className="font-serif text-2xl font-bold">{item.value}</dd>
          </div>
        ))}
      </dl>

      {/* Mstari mmoja wa kutafuta na kuchuja */}
      <form
        action="/admin"
        className={`${card} mt-3 grid grid-cols-2 gap-2 p-3 lg:flex lg:items-end`}
      >
        <label className="col-span-2 flex flex-col gap-1 text-xs font-bold lg:flex-1">
          Search
          <input
            name="q"
            defaultValue={q}
            placeholder="Name, email, phone or institution"
            className={`${inputStyle} font-normal`}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold">
          Period
          <select name="days" defaultValue={days} className={inputStyle}>
            {periods.map((item) => (
              <option key={item.id} value={item.id}>
                Last {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold">
          Activity
          <select
            name="activity"
            defaultValue={activity}
            className={inputStyle}
          >
            {activities.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id === "all" ? "Active and inactive" : item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold">
          Plan
          <select name="plan" defaultValue={plan} className={inputStyle}>
            {plans.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id === "all" ? "Paid and not paid" : item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-bold">
          Level
          <select name="level" defaultValue={level} className={inputStyle}>
            <option value="">All levels</option>
            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <div className="col-span-2 flex items-center gap-3">
          <button
            type="submit"
            className="h-11 flex-1 rounded-xl bg-[var(--brand)] px-5 text-sm font-bold text-white lg:flex-none"
          >
            Apply
          </button>
          {filtered ? (
            <Link href="/admin" className="text-sm font-bold underline">
              Clear
            </Link>
          ) : null}
        </div>
      </form>
      <p className="mt-2 text-xs">
        Active: opened RADHUB in the last {period}. Inactive: did not, or has
        never opened it.
      </p>

      {students.length === 0 ? (
        <p className={`${card} mt-3 p-6 text-center`}>
          No students match these filters.
        </p>
      ) : (
        <>
          {/* Simu: kadi moja kwa kila mwanafunzi */}
          <ul className="mt-3 flex flex-col gap-3 lg:hidden">
            {students.map((student) => (
              <li key={student.id} className={`${card} p-4`}>
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] font-serif font-bold text-white">
                    {String(student.full_name).charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block break-words">
                      {student.full_name}
                    </strong>
                    <span className="block break-all text-sm">
                      {student.email}
                    </span>
                    <span className="block text-sm">{student.phone}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      student.paid ? "bg-[var(--accent)]" : "bg-[var(--soft)]"
                    }`}
                  >
                    {student.paid ? "Paid" : "Free"}
                  </span>
                </div>
                <p className="mt-3 text-sm">
                  {student.institution ?? "Institution not set"}
                </p>
                <p className="mt-1 text-sm font-bold">
                  {student.level ?? "Level not set"}
                  {student.year ? ` · ${student.year}` : ""}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      student.active
                        ? "bg-[var(--accent)]"
                        : "border border-[var(--brand)]"
                    }`}
                  />
                  <strong>{student.active ? "Active" : "Inactive"}</strong>
                  <span>
                    · {lastSeen(student.seen_minutes, student.last_seen_at)}
                  </span>
                </p>
                <p className="mt-1 text-xs">
                  Joined {formatDate(student.created_at)}
                  {student.paid
                    ? ` · Paid until ${formatDate(student.premium_until)}`
                    : ""}
                </p>
                <div className="mt-3 flex gap-2">
                  <form action={markPaidAction}>
                    <input type="hidden" name="id" value={student.id} />
                    <button
                      type="submit"
                      className={`${smallButton} bg-[var(--brand)] text-white`}
                    >
                      {student.paid ? "Add 30 days" : "Mark paid, 30 days"}
                    </button>
                  </form>
                  {student.paid ? (
                    <form action={removePaidAction}>
                      <input type="hidden" name="id" value={student.id} />
                      <button
                        type="submit"
                        className={`${smallButton} border border-[var(--line)] bg-white`}
                      >
                        Remove
                      </button>
                    </form>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          {/* Kompyuta: jedwali */}
          <div className={`${card} mt-3 hidden overflow-x-auto lg:block`}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs uppercase tracking-wider">
                  <th className="px-3 py-3 font-bold">Student</th>
                  <th className="px-3 py-3 font-bold">Institution</th>
                  <th className="px-3 py-3 font-bold">Level</th>
                  <th className="px-3 py-3 font-bold">Joined</th>
                  <th className="px-3 py-3 font-bold">Last seen</th>
                  <th className="px-3 py-3 font-bold">Plan</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-[var(--line)] last:border-0"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] font-serif font-bold text-white">
                          {String(student.full_name).charAt(0).toUpperCase()}
                        </span>
                        <span>
                          <strong className="block whitespace-nowrap">
                            {student.full_name}
                          </strong>
                          <span
                            className="block max-w-[10.5rem] truncate text-xs"
                            title={student.email}
                          >
                            {student.email}
                          </span>
                          <span className="block text-xs">{student.phone}</span>
                        </span>
                      </div>
                    </td>
                    <td
                      className="max-w-[9.5rem] truncate px-3 py-3"
                      title={student.institution ?? ""}
                    >
                      {student.institution ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {student.level ?? "-"}
                      {student.year ? `, ${student.year}` : ""}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {formatDate(student.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            student.active
                              ? "bg-[var(--accent)]"
                              : "border border-[var(--brand)]"
                          }`}
                        />
                        <strong>
                          {student.active ? "Active" : "Inactive"}
                        </strong>
                      </span>
                      <span className="mt-0.5 block text-xs">
                        {lastSeen(student.seen_minutes, student.last_seen_at)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          student.paid
                            ? "bg-[var(--accent)]"
                            : "bg-[var(--soft)]"
                        }`}
                      >
                        {student.paid ? "Paid" : "Free"}
                      </span>
                      {student.paid ? (
                        <span className="mt-1 block text-xs">
                          until {formatDate(student.premium_until)}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <form action={markPaidAction}>
                          <input type="hidden" name="id" value={student.id} />
                          <button
                            type="submit"
                            className={`${smallButton} bg-[var(--brand)] text-white`}
                          >
                            {student.paid ? "+30 days" : "Mark paid"}
                          </button>
                        </form>
                        {student.paid ? (
                          <form action={removePaidAction}>
                            <input type="hidden" name="id" value={student.id} />
                            <button
                              type="submit"
                              className={`${smallButton} border border-[var(--line)] bg-white`}
                            >
                              Remove
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {/* Mgawanyo kwa level */}
      <section className={`${card} mt-5 p-5`}>
        <h2 className="text-lg font-bold">Students by level</h2>
        {byLevel.length === 0 ? (
          <p className="mt-3 text-sm">No students yet.</p>
        ) : (
          <ul className="mt-3 grid gap-3 lg:grid-cols-3 lg:gap-6">
            {byLevel.map((row) => (
              <li key={row.name}>
                <div className="flex justify-between text-sm">
                  <span>{row.name}</span>
                  <strong>{row.total}</strong>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[var(--soft)]">
                  <div
                    className="h-2 rounded-full bg-[var(--brand)]"
                    style={{
                      width: `${Math.max(4, Math.round((row.total / stats.total) * 100))}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}