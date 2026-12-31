// ✅ RADHUB quiz page — src/app/quiz/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";

type Row = {
  id: string;
  kind: string;
  title: string;
  is_premium: boolean | null;
  subject_id: string;
  subject_name: string;
};

export default async function QuizPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const sql = db();
  // Quizzes na mock exams za subjects zote.
  const rows = (await sql`
    SELECT m.id, m.kind, m.title, m.is_premium,
           s.id AS subject_id, s.name AS subject_name
    FROM materials m
    JOIN subjects s ON s.id = m.subject_id
    WHERE m.kind IN ('quiz', 'mock')
    ORDER BY s.name, m.kind, m.title
  `) as Row[];

  // Panga kwa subject: kila subject na quizzes zake + mocks zake.
  const groups = new Map<
    string,
    { name: string; quiz: Row[]; mock: Row[] }
  >();
  for (const r of rows) {
    if (!groups.has(r.subject_id))
      groups.set(r.subject_id, { name: r.subject_name, quiz: [], mock: [] });
    const g = groups.get(r.subject_id)!;
    (r.kind === "mock" ? g.mock : g.quiz).push(r);
  }
  const subjects = [...groups.values()];

  const card = (m: Row, icon: IconName) => {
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
          <Icon name={icon} size={19} />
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
        href={`/m/${m.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
      >
        {inner}
      </a>
    );
  };

  return (
    <AppShell active="home" fullName={profile.fullName}>
      <Link
        href="/home"
        className="flex h-9 items-center text-sm font-bold text-[var(--brand)]"
      >
        &lsaquo; Home
      </Link>
      <h1 className="mt-1 text-2xl font-bold lg:text-3xl">Quiz &amp; Mock</h1>
      <p className="mt-1.5 font-semibold text-[#305d70]">
        Jipime kwa quizzes na mock exams kwa kila somo.
      </p>

      {subjects.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[var(--line)] bg-white p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--soft)] text-[var(--brand)]">
            <Icon name="quiz" size={26} />
          </span>
          <strong className="mt-4 block">No quizzes yet</strong>
          <span className="mt-1 text-sm font-semibold text-[#305d70]">
            Quizzes and mock exams will appear here soon.
          </span>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-7">
          {subjects.map((s) => (
            <section key={s.name}>
              <h2 className="px-1 text-base font-bold">{s.name}</h2>

              {s.quiz.length > 0 ? (
                <div className="mt-2">
                  <p className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
                    Quizzes
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {s.quiz.map((m) => card(m, "spark"))}
                  </div>
                </div>
              ) : null}

              {s.mock.length > 0 ? (
                <div className="mt-3">
                  <p className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
                    Mock exams
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {s.mock.map((m) => card(m, "paper"))}
                  </div>
                </div>
              ) : null}
            </section>
          ))}
        </div>
      )}
    </AppShell>
  );
}