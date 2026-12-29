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

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

// Sehemu za Academics.
const sections: { slug: string; db: string; label: string; icon: IconName }[] = [
  { slug: "notes", db: "notes", label: "Notes", icon: "book" },
  { slug: "past-papers", db: "past_paper", label: "Past papers", icon: "paper" },
];

type SubjectRow = {
  id: string;
  name: string;
  code: string | null;
  notes: number;
  papers: number;
  books: number;
};

export default async function AcademicsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const params = await searchParams;
  const wantedLevel = typeof params.level === "string" ? params.level : "";
  const wantedYear = typeof params.year === "string" ? params.year : "";
  const activeLevel = pickLevel(wantedLevel, profile.level);
  const activeYear = pickYear(activeLevel, wantedYear, profile.year);
  const years = programYears[activeLevel] ?? [];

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
    GROUP BY s.id, s.name, s.code
    ORDER BY s.name
  `) as SubjectRow[];

  const total = (slug: string) => counts[slug] ?? 0;

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Academics</h1>
      <p className="mt-1.5 text-[var(--brand)]">Choose your programme and year.</p>

      {/* Hatua 1: Level */}
      <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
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

      {/* Hatua 2: Mwaka */}
      <div className="mt-5 flex items-center gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
          Year
        </p>
        {ntaLevel(activeLevel, activeYear) ? (
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]">
            {ntaLevel(activeLevel, activeYear)}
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

      {/* Hamasa ya premium kwa wasio na premium */}
      {profile.premium ? null : (
        <Link
          href="/premium"
          className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4"
        >
          <span>
            <strong className="block">Unlock everything with Premium</strong>
            <span className="text-sm">
              One payment opens every note and past paper — across all
              programmes and years.
            </span>
          </span>
          <Icon name="arrow" />
        </Link>
      )}

      {/* Sehemu za Academics */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:gap-4">
        {sections.map((section) => {
          const n = total(section.db);
          return (
            <Link
              key={section.slug}
              href={to(`/academics/${section.slug}`)}
              className="group relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)] transition hover:-translate-y-0.5 hover:border-[var(--brand)]/30 hover:shadow-[0_4px_8px_rgb(11_79_108/0.12),0_16px_36px_rgb(11_79_108/0.12)] md:p-5"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -right-3 text-[var(--brand)] opacity-[0.06] transition group-hover:opacity-[0.1]"
              >
                <Icon name={section.icon} size={104} />
              </span>

              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand)] text-white md:h-12 md:w-12">
                <Icon name={section.icon} size={22} />
              </span>

              <span className="relative min-w-0">
                <strong className="block leading-tight md:text-lg">
                  {section.label}
                </strong>
                <span
                  className={`mt-1.5 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold md:text-xs ${
                    n > 0
                      ? "bg-[var(--accent)] text-[var(--brand)]"
                      : "bg-[var(--soft)] text-[var(--brand)]/70"
                  }`}
                >
                  {n > 0 ? `${n} available` : "None yet"}
                </span>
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
            {ntaLevel(activeLevel, activeYear) ? (
              <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
                {ntaLevel(activeLevel, activeYear)}
              </span>
            ) : null}
          </h2>
          {subjects.length ? (
            <span className="text-sm">
              {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
            </span>
          ) : null}
        </div>

        {subjects.length === 0 ? (
          <p className={`${card} mt-3 p-6 text-center`}>
            No subjects yet for {activeLevel} {activeYear}. New materials are
            added here as they become available.
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {subjects.map((subject, i) => {
              const plural = (n: number, word: string) =>
                `${n} ${word}${n === 1 ? "" : "s"}`;
              const parts = [
                subject.notes ? plural(subject.notes, "note") : null,
                subject.papers ? plural(subject.papers, "past paper") : null,
              ].filter(Boolean);
              return (
                <li key={subject.id}>
                  <Link
                    href={`/academics/module/${subject.id}`}
                    aria-label={`Open ${subject.name}`}
                    className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgb(11_79_108/0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgb(11_79_108/0.12)]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute right-0 top-0 h-8 w-8 bg-[var(--soft)]"
                      style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                    />
                    <span className="flex items-center gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                        <Icon name="book" size={20} />
                      </span>
                      <span className="rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]">
                        Module {i + 1}
                        {subject.code ? ` \u00b7 ${subject.code}` : ""}
                      </span>
                    </span>
                    <strong className="mt-3 line-clamp-3 min-h-[3.75rem] text-sm leading-snug">
                      {subject.name}
                    </strong>
                    <span className="mt-2 block border-t border-dashed border-[var(--line)] pt-2 text-xs">
                      {parts.length ? parts.join(" · ") : "Nothing added yet"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AppShell>
  );
}