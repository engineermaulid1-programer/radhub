import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import {
  levels,
  programYears,
  pickLevel,
  pickYear,
  ntaLevel,
} from "@/lib/programs";

// Sehemu za Academics.
const sections: { slug: string; db: string; label: string; icon: IconName }[] = [
  { slug: "notes", db: "notes", label: "Notes", icon: "book" },
  { slug: "past-papers", db: "past_paper", label: "Past papers", icon: "paper" },
];

// Rangi za tile (teal / amber) — rangi zetu tatu tu.
const tints = [
  { card: "bg-[var(--soft)]", chip: "bg-[var(--brand)] text-white" },
  {
    card: "bg-[rgb(244_163_64_/_0.14)]",
    chip: "bg-[var(--accent)] text-[var(--brand)]",
  },
];

type SubjectRow = {
  id: string;
  name: string;
  code: string | null;
  notes: number;
  papers: number;
  books: number;
};

// Kadi ya somo moja (inatumika kwenye search na kwenye orodha).
function SubjectCard({
  subject,
  moduleNo,
}: {
  subject: SubjectRow;
  moduleNo?: number;
}) {
  const plural = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? "" : "s"}`;
  const parts = [
    subject.notes ? plural(subject.notes, "note") : null,
    subject.papers ? plural(subject.papers, "past paper") : null,
  ].filter(Boolean);

  return (
    <Link
      href={`/academics/module/${subject.id}`}
      aria-label={`Open ${subject.name}`}
      className="flex h-full flex-col rounded-2xl border border-[var(--line)] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[var(--brand)]/40"
    >
      <span className="flex items-center gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[var(--brand)] text-white">
          <Icon name="book" size={20} />
        </span>
        <span className="rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]">
          {moduleNo ? `Module ${moduleNo}` : "Subject"}
          {subject.code ? ` \u00b7 ${subject.code}` : ""}
        </span>
      </span>
      <strong className="mt-3 line-clamp-3 min-h-[3.75rem] text-sm leading-snug">
        {subject.name}
      </strong>
      <span className="mt-2 block border-t border-dashed border-[var(--line)] pt-2 text-xs font-semibold text-[#305d70]">
        {parts.length ? parts.join(" · ") : "Nothing added yet"}
      </span>
    </Link>
  );
}

export default async function AcademicsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";

  // Utafutaji kutoka Home: onyesha masomo yanayolingana na neno.
  if (q) {
    const sqlq = db();
    const results = (await sqlq`
      SELECT s.id, s.name, s.code,
        count(*) FILTER (WHERE m.kind = 'notes')::int AS notes,
        count(*) FILTER (WHERE m.kind = 'past_paper')::int AS papers,
        0::int AS books
      FROM subjects s
      LEFT JOIN materials m ON m.subject_id = s.id
      WHERE s.name ILIKE ${"%" + q + "%"} OR s.code ILIKE ${"%" + q + "%"}
      GROUP BY s.id, s.name, s.code
      ORDER BY s.name
    `) as SubjectRow[];

    return (
      <AppShell active="academics" fullName={profile.fullName}>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold lg:text-3xl">Search</h1>
          <Link
            href="/academics"
            className="flex h-10 items-center rounded-full border border-[var(--line)] bg-white px-4 text-sm font-bold text-[var(--brand)]"
          >
            Clear
          </Link>
        </div>
        <p className="mt-1.5 font-semibold text-[#305d70]">
          Results for &ldquo;{q}&rdquo; — {results.length}{" "}
          {results.length === 1 ? "subject" : "subjects"}
        </p>

        {results.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-6 text-center font-semibold text-[#305d70]">
            No subjects match &ldquo;{q}&rdquo;. Try another word, or browse by
            programme.
          </p>
        ) : (
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {results.map((subject) => (
              <li key={subject.id}>
                <SubjectCard subject={subject} />
              </li>
            ))}
          </ul>
        )}
      </AppShell>
    );
  }

  const wantedLevel = typeof params.level === "string" ? params.level : "";
  const wantedYear = typeof params.year === "string" ? params.year : "";
  const activeLevel = pickLevel(wantedLevel, profile.level);
  const activeYear = pickYear(activeLevel, wantedYear, profile.year);
  const years = programYears[activeLevel] ?? [];
  const nta = ntaLevel(activeLevel, activeYear);

  // Link ya kuhifadhi level + mwaka.
  const to = (path: string) =>
    `${path}?level=${encodeURIComponent(activeLevel)}&year=${encodeURIComponent(activeYear)}`;

  const sql = db();
  const kindRows = await sql`
    SELECT m.kind, count(*)::int AS total
    FROM materials m
    JOIN subjects s ON s.id = m.subject_id
    WHERE s.level = ${activeLevel}
      AND (s.year = ${activeYear} OR s.year IS NULL)
    GROUP BY m.kind
  `;
  const counts: Record<string, number> = Object.fromEntries(
    kindRows.map((r) => [r.kind, r.total]),
  );

  const subjects = (await sql`
    SELECT s.id, s.name, s.code,
      count(*) FILTER (WHERE m.kind = 'notes')::int AS notes,
      count(*) FILTER (WHERE m.kind = 'past_paper')::int AS papers,
      count(*) FILTER (WHERE m.kind = 'book')::int AS books
    FROM subjects s
    LEFT JOIN materials m ON m.subject_id = s.id
    WHERE s.level = ${activeLevel}
      AND (s.year = ${activeYear} OR s.year IS NULL)
    GROUP BY s.id, s.name
    ORDER BY s.name
  `) as SubjectRow[];

  const total = (slug: string) => counts[slug] ?? 0;

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Academics</h1>
      <p className="mt-1.5 font-semibold text-[#305d70]">
        Choose your programme and year.
      </p>

      {/* Programme (level) */}
      <p className="mt-5 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Programme
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {levels.map((lv) => {
          const on = lv === activeLevel;
          return (
            <Link
              key={lv}
              href={`/academics?level=${encodeURIComponent(lv)}`}
              className={`flex h-11 items-center rounded-xl px-5 text-sm font-bold ${
                on
                  ? "bg-[var(--brand)] text-white"
                  : "border border-[var(--line)] bg-white text-[var(--brand)]"
              }`}
            >
              {lv}
            </Link>
          );
        })}
      </div>

      {/* Mwaka */}
      <div className="mt-5 flex items-center gap-2">
        <p className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
          Year
        </p>
        {nta ? (
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]">
            {nta}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {years.map((yr) => {
          const on = yr === activeYear;
          return (
            <Link
              key={yr}
              href={`/academics?level=${encodeURIComponent(activeLevel)}&year=${encodeURIComponent(yr)}`}
              className={`flex h-10 items-center rounded-full px-4 text-sm font-bold ${
                on
                  ? "bg-[var(--accent)] text-[var(--brand)]"
                  : "border border-[var(--line)] bg-white text-[var(--brand)]"
              }`}
            >
              {yr}
            </Link>
          );
        })}
      </div>

      {/* Premium kwa wasio na premium */}
      {profile.premium ? null : (
        <Link
          href="/premium"
          className="mt-5 flex items-center gap-3 rounded-2xl bg-[var(--accent)] p-4 text-[var(--brand)]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/15">
            <Icon name="star" size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block">Unlock everything with Premium</strong>
            <span className="text-[13px] font-semibold">
              One payment opens every note and past paper.
            </span>
          </span>
          <Icon name="arrow" />
        </Link>
      )}

      {/* Notes / Past papers */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        {sections.map((section, i) => {
          const n = total(section.db);
          const tint = tints[i % 2];
          return (
            <Link
              key={section.slug}
              href={to(`/academics/${section.slug}`)}
              className={`flex min-h-[120px] flex-col rounded-2xl p-4 ${tint.card}`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${tint.chip}`}
                >
                  <Icon name={section.icon} size={22} />
                </span>
                <span className="text-[#305d70]">
                  <Icon name="arrow" size={18} />
                </span>
              </div>
              <strong className="mt-auto pt-3 text-base">
                {section.label}
              </strong>
              <span className="mt-0.5 text-[12.5px] font-semibold text-[#305d70]">
                {n > 0 ? `${n} available` : "None yet"}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Masomo ya level + mwaka */}
      <section className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
            {activeLevel} · {activeYear}
            {nta ? (
              <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
                {nta}
              </span>
            ) : null}
          </h2>
          {subjects.length ? (
            <span className="text-sm font-semibold text-[#305d70]">
              {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
            </span>
          ) : null}
        </div>

        {subjects.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-[var(--line)] bg-white p-6 text-center font-semibold text-[#305d70]">
            No subjects yet for {activeLevel} {activeYear}. New materials are
            added here as they become available.
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {subjects.map((subject, i) => (
              <li key={subject.id}>
                <SubjectCard subject={subject} moduleNo={i + 1} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}