import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl } from "@/server/storage";
import { ntaLevel } from "@/lib/programs";

type M = {
  id: string;
  kind: string;
  title: string;
  url: string | null;
  is_premium: boolean | null;
};

const tabs: { id: string; db: string; label: string; icon: IconName }[] = [
  { id: "notes", db: "notes", label: "Notes", icon: "book" },
  { id: "past-papers", db: "past_paper", label: "Past papers", icon: "paper" },
];

// Kundi la past paper kutoka kwenye Title.
function paperGroup(title: string) {
  const t = title.toLowerCase();
  if (/final|semester|\bse\b/.test(t)) return "Final / Semester exams";
  if (/cat|continuous/.test(t)) return "Continuous Assessment (CATs)";
  return "Other papers";
}

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const { id } = await params;
  const sp = await searchParams;

  const sql = db();
  const [subject] = await sql`
    SELECT id, name, level, year FROM subjects WHERE id = ${id}::uuid
  `;
  if (!subject) redirect("/academics");

  const rows = (await sql`
    SELECT id, kind, title, url, is_premium
    FROM materials WHERE subject_id = ${id}::uuid
    ORDER BY title DESC
  `) as M[];

  const count = (k: string) => rows.filter((r) => r.kind === k).length;
  const wanted = typeof sp.tab === "string" ? sp.tab : "";
  const activeTab = tabs.find((t) => t.id === wanted) ?? tabs[1];
  const items = rows.filter((r) => r.kind === activeTab.db);

  // Signed URLs kwa zisizofungwa.
  const open: Record<string, string> = {};
  await Promise.all(
    items
      .filter((m) => m.url && !(m.is_premium && !profile.premium))
      .map(async (m) => {
        open[m.id] = isExternal(m.url as string)
          ? (m.url as string)
          : ((await signedUrl(m.url as string)) ?? "#");
      }),
  );

  // Panga past papers katika makundi.
  const groups: Record<string, M[]> = {};
  if (activeTab.id === "past-papers") {
    for (const m of items) {
      const g = paperGroup(m.title);
      (groups[g] ??= []).push(m);
    }
  }
  const groupOrder = [
    "Continuous Assessment (CATs)",
    "Final / Semester exams",
    "Other papers",
  ].filter((g) => groups[g]?.length);

  const nta = ntaLevel(subject.level, subject.year ?? "");
  const backHref = `/academics?level=${encodeURIComponent(subject.level)}&year=${encodeURIComponent(subject.year ?? "")}`;

  const card = (m: M) => {
    const locked = Boolean(m.is_premium) && !profile.premium;
    const inner = (
      <>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] ${
            locked
              ? "bg-[var(--soft)] text-[var(--brand)]"
              : "bg-[var(--brand)] text-white"
          }`}
        >
          <Icon name={activeTab.icon} size={19} />
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block truncate text-sm">{m.title}</strong>
          <span className="text-xs font-semibold text-[#305d70]">PDF</span>
        </span>
        {locked ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-bold text-[var(--brand)]">
            <Icon name="lock" size={13} />
            Premium
          </span>
        ) : (
          <span className="shrink-0 rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-bold text-white">
            Open
          </span>
        )}
      </>
    );
    const cls =
      "flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3 transition hover:-translate-y-0.5 hover:border-[var(--brand)]/40";
    return locked ? (
      <Link key={m.id} href="/premium" className={cls}>
        {inner}
      </Link>
    ) : (
      <a
        key={m.id}
        href={open[m.id] ?? "#"}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
      >
        {inner}
      </a>
    );
  };

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <Link
        href={backHref}
        className="flex h-9 items-center text-sm font-bold text-[var(--brand)]"
      >
        &lsaquo; Academics
      </Link>
      <h1 className="mt-1 flex flex-wrap items-center gap-2 text-2xl font-bold lg:text-3xl">
        {subject.name}
        {nta ? (
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--brand)]">
            {nta}
          </span>
        ) : null}
      </h1>
      <p className="mt-1.5 font-semibold text-[#305d70]">
        {subject.level} · {subject.year ?? "All years"}
      </p>

      {/* Tabu */}
      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const on = t.id === activeTab.id;
          const n = count(t.db);
          return (
            <Link
              key={t.id}
              href={`/academics/module/${id}?tab=${t.id}`}
              className={`flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold ${
                on
                  ? "bg-[var(--brand)] text-white"
                  : "border border-[var(--line)] bg-white text-[var(--brand)]"
              }`}
            >
              <Icon name={t.icon} size={17} />
              {t.label}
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

      {/* Maudhui ya tabu */}
      <div className="mt-5">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-[var(--line)] bg-white p-6 text-center font-semibold text-[#305d70]">
            No {activeTab.label.toLowerCase()} yet for this module.
          </p>
        ) : activeTab.id === "past-papers" ? (
          <div className="flex flex-col gap-6">
            {groupOrder.map((g) => (
              <section key={g}>
                <h2 className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
                  {g}
                </h2>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {groups[g].map(card)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">{items.map(card)}</div>
        )}
      </div>
    </AppShell>
  );
}