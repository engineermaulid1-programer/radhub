import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl } from "@/server/storage";
import { pickLevel, pickYear } from "@/lib/programs";

// Sehemu zinazoruhusiwa kwenye anwani (/academics/notes n.k.).
const kinds: Record<string, { db: string; label: string; icon: IconName }> = {
  notes: { db: "notes", label: "Notes", icon: "book" },
  "past-papers": { db: "past_paper", label: "Past papers", icon: "paper" },
  books: { db: "book", label: "Books", icon: "library" },
};

type Row = {
  id: string;
  title: string;
  url: string;
  is_premium: boolean;
  subject: string;
  uploaded_by: string | null;
};

type Item = Row & { locked: boolean; href: string };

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
    SELECT m.id, m.title, m.url, m.is_premium, s.name AS subject,
           u.full_name AS uploaded_by
    FROM materials m
    JOIN subjects s ON s.id = m.subject_id
    LEFT JOIN users u ON u.id = m.uploaded_by
    WHERE m.kind = ${section.db}
      AND s.level = ${activeLevel}
      AND (s.year = ${activeYear} OR s.year IS NULL)
    ORDER BY s.name, m.created_at DESC
  `) as Row[];

  // Premium inafungua vyote.
  const items: Item[] = await Promise.all(
    rows.map(async (row) => {
      const locked = row.is_premium && !profile.premium;
      let href = "/premium";
      if (!locked) {
        href = isExternal(row.url)
          ? row.url
          : ((await signedUrl(row.url)) ?? "#");
      }
      return { ...row, locked, href };
    }),
  );

  const bySubject = new Map<string, Item[]>();
  for (const item of items) {
    const list = bySubject.get(item.subject) ?? [];
    list.push(item);
    bySubject.set(item.subject, list);
  }
  const subjects = [...bySubject.entries()];

  const backHref = `/academics?level=${encodeURIComponent(activeLevel)}&year=${encodeURIComponent(activeYear)}`;

  const materialCard = (item: Item) => {
    const inner = (
      <>
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 h-8 w-8 bg-[var(--soft)]"
          style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
        />
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            item.locked
              ? "bg-[var(--soft)] text-[var(--brand)]"
              : "bg-[var(--brand)] text-white"
          }`}
        >
          <Icon name={item.locked ? "lock" : section.icon} size={20} />
        </span>
        <strong className="mt-3 line-clamp-3 min-h-[3.75rem] text-sm leading-snug">
          {item.title}
        </strong>
        <span className="mt-2 block border-t border-dashed border-[var(--line)] pt-2 text-xs">
          {item.locked ? "Premium" : (item.uploaded_by ?? "RADHUB")}
        </span>
      </>
    );
    const cls =
      "relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-[0_1px_2px_rgb(11_79_108/0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgb(11_79_108/0.12)]";
    return (
      <li key={item.id}>
        {item.locked ? (
          <Link href={item.href} className={`${cls} opacity-80`}>
            {inner}
          </Link>
        ) : (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cls}
          >
            {inner}
          </a>
        )}
      </li>
    );
  };

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <Link href={backHref} className="flex h-9 items-center text-sm font-bold">
        &lsaquo; Academics
      </Link>
      <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold lg:text-3xl">
        <Icon name={section.icon} size={26} />
        {section.label}
      </h1>
      <p className="mt-1.5 text-[var(--brand)]">
        {activeLevel} · {activeYear}
      </p>

      {subjects.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-white p-6 text-center shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]">
          Nothing here yet. New {section.label.toLowerCase()} will appear as they
          are added.
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-7">
          {subjects.map(([subject, list]) => (
            <section key={subject}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-bold">{subject}</h2>
                <span className="text-sm">
                  {list.length} {list.length === 1 ? "item" : "items"}
                </span>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {list.map(materialCard)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}