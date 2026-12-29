import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { pickLevel, pickYear, ntaLevel } from "@/lib/programs";

// Sehemu zinazoruhusiwa (/academics/notes n.k.) + neno la kuhesabu.
const kinds: Record<
  string,
  { db: string; label: string; icon: IconName; word: string }
> = {
  notes: { db: "notes", label: "Notes", icon: "book", word: "note" },
  "past-papers": {
    db: "past_paper",
    label: "Past papers",
    icon: "paper",
    word: "past paper",
  },
  books: { db: "book", label: "Books", icon: "library", word: "book" },
};

type Row = { id: string; name: string; n: number };

export default async function KindPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { kind } = await params;
  const section = kinds[kind];
  if (!section) redirect("/academics");

  const profile = await getProfile();
  if (!profile) redirect("/login");

  const sp = await searchParams;
  const wantedLevel = typeof sp.level === "string" ? sp.level : "";
  const wantedYear = typeof sp.year === "string" ? sp.year : "";
  const activeLevel = pickLevel(wantedLevel, profile.level);
  const activeYear = pickYear(activeLevel, wantedYear, profile.year);

  const sql = db();
  const rows = (await sql`
    SELECT s.id, s.name,
      count(*) FILTER (WHERE m.kind = ${section.db})::int AS n
    FROM subjects s
    LEFT JOIN materials m ON m.subject_id = s.id
    WHERE s.level = ${activeLevel}
      AND (s.year = ${activeYear} OR s.year IS NULL)
    GROUP BY s.id, s.name
    ORDER BY s.name
  `) as Row[];
  const modules = rows.filter((r) => r.n > 0);

  const nta = ntaLevel(activeLevel, activeYear);
  const backHref = `/academics?level=${encodeURIComponent(activeLevel)}&year=${encodeURIComponent(activeYear)}`;
  const shadow =
    "shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <Link href={backHref} className="flex h-9 items-center text-sm font-bold">
        &lsaquo; Academics
      </Link>
      <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold lg:text-3xl">
        <Icon name={section.icon} size={26} />
        {section.label}
      </h1>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[var(--brand)]">
        {activeLevel} · {activeYear}
        {nta ? (
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
            {nta}
          </span>
        ) : null}
      </p>
      <p className="mt-4 text-sm">
        Choose a subject to see its {section.label.toLowerCase()}.
      </p>

      {modules.length === 0 ? (
        <p className={`mt-3 rounded-2xl bg-white p-6 text-center ${shadow}`}>
          No {section.label.toLowerCase()} yet for {activeLevel} {activeYear}.
          New ones appear here as they are added.
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {modules.map((m) => (
            <li key={m.id}>
              <Link
                href={`/academics/module/${m.id}?tab=${kind}`}
                aria-label={`Open ${section.label} for ${m.name}`}
                className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 ${shadow} transition hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgb(11_79_108/0.12)]`}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 h-8 w-8 bg-[var(--soft)]"
                  style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                />
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                  <Icon name={section.icon} size={20} />
                </span>
                <strong className="mt-3 line-clamp-3 min-h-[3.75rem] text-sm leading-snug">
                  {m.name}
                </strong>
                <span className="mt-2 block border-t border-dashed border-[var(--line)] pt-2 text-xs">
                  {m.n} {section.word}
                  {m.n === 1 ? "" : "s"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}