import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

// Sehemu tatu za Academics. Kuongeza mpya: ongeza mstari mmoja.
const sections: { slug: string; db: string; label: string; icon: IconName; blurb: string }[] = [
  { slug: "notes", db: "notes", label: "Notes", icon: "book", blurb: "Lecture notes for your subjects" },
  { slug: "past-papers", db: "past_paper", label: "Past papers", icon: "paper", blurb: "Past exams to practise with" },
  { slug: "books", db: "book", label: "Books", icon: "library", blurb: "Reference books and guides" },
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
    // Idadi ya maudhui ya kila sehemu.
    const kindRows = await sql`
      SELECT m.kind, count(*)::int AS total
      FROM materials m
      JOIN subjects s ON s.id = m.subject_id
      WHERE s.level = ${profile.level}
        AND (s.year = ${profile.year} OR s.year IS NULL)
      GROUP BY m.kind
    `;
    counts = Object.fromEntries(kindRows.map((r) => [r.kind, r.total]));

    // Masomo ya mwanafunzi na hesabu ya kila aina.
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
      ORDER BY s.position, s.name
    `) as SubjectRow[];
  }

  const total = (slug: string) => counts[slug] ?? 0;

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">Academics</h1>
      {studyDone ? (
        <p className="mt-1.5">
          Materials for {profile.level}, {profile.year}.
        </p>
      ) : null}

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

      {/* Sehemu tatu */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.slug}
            href={studyDone ? `/academics/${section.slug}` : "/setup"}
            className={`${card} flex items-center gap-4 p-4 hover:shadow-[0_2px_4px_rgb(11_79_108/0.1),0_12px_28px_rgb(11_79_108/0.1)] sm:flex-col sm:items-start sm:gap-3 sm:p-5`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--brand)]">
              <Icon name={section.icon} size={24} />
            </span>
            <span className="min-w-0">
              <strong className="block text-lg">{section.label}</strong>
              <span className="hidden text-sm sm:block">{section.blurb}</span>
              <span className="text-sm font-bold text-[var(--brand)]">
                {studyDone ? `${total(section.db)} available` : "Set up profile"}
              </span>
            </span>
          </Link>
        ))}
      </div>

      {/* Masomo yako */}
      {studyDone ? (
        <section className="mt-8">
          <h2 className="text-lg font-bold">Your subjects</h2>
          {subjects.length === 0 ? (
            <p className={`${card} mt-3 p-6 text-center`}>
              No subjects yet for {profile.level}, {profile.year}. New materials
              are added here as they become available.
            </p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {subjects.map((subject) => {
                const plural = (n: number, word: string) =>
                  `${n} ${word}${n === 1 ? "" : "s"}`;
                const parts = [
                  subject.notes ? plural(subject.notes, "note") : null,
                  subject.papers ? plural(subject.papers, "past paper") : null,
                  subject.books ? plural(subject.books, "book") : null,
                ].filter(Boolean);
                return (
                  <li
                    key={subject.id}
                    className={`${card} flex items-center gap-4 p-4`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                      <Icon name="book" size={20} />
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate">{subject.name}</strong>
                      <span className="text-sm">
                        {parts.length ? parts.join(" · ") : "Nothing added yet"}
                      </span>
                    </span>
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