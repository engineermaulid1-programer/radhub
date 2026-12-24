import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

// Sehemu tatu za Academics.
const sections: { slug: string; db: string; label: string; icon: IconName }[] = [
  { slug: "notes", db: "notes", label: "Notes", icon: "book" },
  { slug: "past-papers", db: "past_paper", label: "Past papers", icon: "paper" },
  { slug: "books", db: "book", label: "Books", icon: "library" },
];

type SubjectRow = {
  id: string;
  name: string;
  notes: number;
  papers: number;
  books: number;
};

export default async function AcademicsPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const studyDone = Boolean(profile.level && profile.year);

  let counts: Record<string, number> = {};
  let subjects: SubjectRow[] = [];
  if (studyDone) {
    const sql = db();
    const kindRows = await sql`
      SELECT m.kind, count(*)::int AS total
      FROM materials m
      JOIN subjects s ON s.id = m.subject_id
      WHERE s.level = ${profile.level}
        AND (s.year = ${profile.year} OR s.year IS NULL)
      GROUP BY m.kind
    `;
    counts = Object.fromEntries(kindRows.map((r) => [r.kind, r.total]));

    subjects = (await sql`
      SELECT s.id, s.name,
        count(*) FILTER (WHERE m.kind = 'notes')::int AS notes,
        count(*) FILTER (WHERE m.kind = 'past_paper')::int AS papers,
        count(*) FILTER (WHERE m.kind = 'book')::int AS books
      FROM subjects s
      LEFT JOIN materials m ON m.subject_id = s.id
      WHERE s.level = ${profile.level}
        AND (s.year = ${profile.year} OR s.year IS NULL)
      GROUP BY s.id, s.name
      ORDER BY s.name
    `) as SubjectRow[];
  }

  const total = (slug: string) => counts[slug] ?? 0;

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Academics</h1>
      <p className="mt-1.5">
        {studyDone
          ? `Materials for ${profile.level}, ${profile.year}.`
          : "Set up your level and year to see your materials."}
      </p>

      {studyDone ? null : (
        <Link
          href="/setup"
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4"
        >
          <span>
            <strong className="block">Finish your profile first</strong>
            <span className="text-sm">
              Add your level and year so we show the right materials.
            </span>
          </span>
          <Icon name="arrow" />
        </Link>
      )}

      {/* Sehemu tatu, sambamba kila mahali */}
      <div className="mt-5 grid grid-cols-3 gap-3 md:gap-4">
        {sections.map((section) => {
          const n = total(section.db);
          return (
            <Link
              key={section.slug}
              href={studyDone ? `/academics/${section.slug}` : "/setup"}
              className="group relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)] transition hover:-translate-y-0.5 hover:border-[var(--brand)]/30 hover:shadow-[0_4px_8px_rgb(11_79_108/0.12),0_16px_36px_rgb(11_79_108/0.12)] md:p-5"
            >
              {/* nakshi: alama kubwa iliyofifia nyuma */}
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
                {studyDone ? (
                  <span
                    className={`mt-1.5 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold md:text-xs ${
                      n > 0
                        ? "bg-[var(--accent)] text-[var(--brand)]"
                        : "bg-[var(--soft)] text-[var(--brand)]/70"
                    }`}
                  >
                    {n > 0 ? `${n} available` : "None yet"}
                  </span>
                ) : (
                  <span className="mt-1.5 inline-block rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--brand)]/70 md:text-xs">
                    Locked
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Masomo yako: muundo wa kadi kama Naps */}
      {studyDone ? (
        <section className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-lg font-bold">Your subjects</h2>
            {subjects.length ? (
              <span className="text-sm">
                {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
              </span>
            ) : null}
          </div>

          {subjects.length === 0 ? (
            <p className={`${card} mt-3 p-6 text-center`}>
              No subjects yet for {profile.level}, {profile.year}. New materials
              are added here as they become available.
            </p>
          ) : (
            <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {subjects.map((subject) => {
                const plural = (n: number, word: string) =>
                  `${n} ${word}${n === 1 ? "" : "s"}`;
                const parts = [
                  subject.notes ? plural(subject.notes, "note") : null,
                  subject.papers ? plural(subject.papers, "past paper") : null,
                  subject.books ? plural(subject.books, "book") : null,
                ].filter(Boolean);
                return (
                  <li key={subject.id}>
                    <Link
                      href="/academics/notes"
                      aria-label={`Open ${subject.name}`}
                      className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgb(11_79_108/0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgb(11_79_108/0.12)]"
                    >
                      {/* nakshi: pembe iliyokunjwa juu kulia */}
                      <span
                        aria-hidden="true"
                        className="absolute right-0 top-0 h-8 w-8 bg-[var(--soft)]"
                        style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                      />
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                        <Icon name="book" size={20} />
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
      ) : null}
    </AppShell>
  );
}