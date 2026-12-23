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

export default async function AcademicsPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const studyDone = Boolean(profile.level && profile.year);

  // Idadi ya maudhui ya kila sehemu, kwa level na year ya mwanafunzi.
  let counts: Record<string, number> = {};
  if (studyDone) {
    const sql = db();
    const rows = await sql`
      SELECT m.kind, count(*)::int AS total
      FROM materials m
      JOIN subjects s ON s.id = m.subject_id
      WHERE s.level = ${profile.level}
        AND (s.year = ${profile.year} OR s.year IS NULL)
      GROUP BY m.kind
    `;
    counts = Object.fromEntries(rows.map((r) => [r.kind, r.total]));
  }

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

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {sections.map((section) => {
          const total = counts[section.db] ?? 0;
          return (
            <Link
              key={section.slug}
              href={studyDone ? `/academics/${section.slug}` : "/setup"}
              className={`${card} flex flex-col gap-3 p-5 hover:shadow-[0_2px_4px_rgb(11_79_108/0.1),0_12px_28px_rgb(11_79_108/0.1)]`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--brand)]">
                <Icon name={section.icon} size={24} />
              </span>
              <span>
                <strong className="block text-lg">{section.label}</strong>
                <span className="text-sm">{section.blurb}</span>
              </span>
              <span className="mt-1 text-sm font-bold text-[var(--brand)]">
                {studyDone ? `${total} available` : "Set up your profile"}
              </span>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}