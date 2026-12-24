import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { isExternal, signedUrl } from "@/server/storage";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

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
};

type Item = Row & { locked: boolean; href: string };

export default async function KindPage({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const { kind } = await params;
  const section = kinds[kind];
  if (!section) redirect("/academics");

  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!profile.level || !profile.year) redirect("/academics");

  const sql = db();
  const rows = (await sql`
    SELECT m.id, m.title, m.url, m.is_premium, s.name AS subject
    FROM materials m
    JOIN subjects s ON s.id = m.subject_id
    WHERE m.kind = ${section.db}
      AND s.level = ${profile.level}
      AND (s.year = ${profile.year} OR s.year IS NULL)
    ORDER BY s.position, s.name, m.created_at
  `) as Row[];

  // Tengeneza link ya kufungua kila kipande.
  // Premium na mtu si premium: imefungwa. Vinginevyo: link ya muda (au link ya nje).
  const items: Item[] = await Promise.all(
    rows.map(async (row) => {
      const locked = row.is_premium && !profile.premium;
      let href = "/soon?name=premium";
      if (!locked) {
        href = isExternal(row.url)
          ? row.url
          : ((await signedUrl(row.url)) ?? "#");
      }
      return { ...row, locked, href };
    }),
  );

  // Panga kwa somo.
  const bySubject = new Map<string, Item[]>();
  for (const item of items) {
    const list = bySubject.get(item.subject) ?? [];
    list.push(item);
    bySubject.set(item.subject, list);
  }
  const subjects = [...bySubject.entries()];

  return (
    <AppShell active="academics" fullName={profile.fullName}>
      <Link href="/academics" className="flex h-9 items-center text-sm font-bold">
        &lsaquo; Academics
      </Link>
      <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold lg:text-3xl">
        <Icon name={section.icon} size={26} />
        {section.label}
      </h1>
      <p className="mt-1.5">
        {profile.level}, {profile.year}
      </p>

      {subjects.length === 0 ? (
        <p className={`${card} mt-5 p-6 text-center`}>
          Nothing here yet. New {section.label.toLowerCase()} will appear as they
          are added.
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-6">
          {subjects.map(([subject, list]) => (
            <section key={subject}>
              <h2 className="text-lg font-bold">{subject}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {list.map((item) => {
                  const inner = (
                    <>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--soft)]">
                        <Icon
                          name={item.locked ? "lock" : section.icon}
                          size={18}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate">{item.title}</strong>
                        <span className="text-xs">
                          {item.is_premium ? "Premium" : "Free"}
                        </span>
                      </span>
                      <Icon name={item.locked ? "lock" : "arrow"} size={18} />
                    </>
                  );
                  return (
                    <li key={item.id}>
                      {item.locked ? (
                        <Link
                          href={item.href}
                          className={`${card} flex items-center gap-3 p-3 opacity-70`}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${card} flex items-center gap-3 p-3`}
                        >
                          {inner}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}