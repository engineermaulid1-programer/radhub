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
  const totalQuiz = rows.filter((r) => r.kind === "quiz").length;
  const totalMock = rows.filter((r) => r.kind === "mock").length;

  const card = (m: Row, icon: IconName, tag: string) => {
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
          <strong className="line-clamp-2 break-words text-sm leading-snug">
            {m.title}
          </strong>
          <span className="text-xs font-semibold text-[#305d70]">
            {tag} · PDF
          </span>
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
      "flex min-w-0 items-center gap-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-3 transition hover:-translate-y-0.5 hover:border-[var(--brand)]/40";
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
    <AppShell active="academics" fullName={profile.fullName}>
      {/* HERO */}
      <section className="-mx-5 -mt-6 rounded-b-[28px] bg-[var(--brand)] px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] text-white md:-mx-8 md:px-8 md:pb-7 md:pt-7 lg:-mt-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
          <Icon name="quiz" size={24} />
        </span>
        <h1 className="mt-3 text-2xl font-bold lg:text-3xl">Quiz &amp; Mock</h1>
        <p className="mt-1 text-[13px] font-semibold text-[#cfe6ee]">
          Jipime kwa quizzes na mock exams kwa kila somo.
        </p>
        <div className="mt-4 flex gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[13px] font-semibold">
            <Icon name="spark" size={14} />
            {totalQuiz} quizzes
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[13px] font-semibold">
            <Icon name="paper" size={14} />
            {totalMock} mock exams
          </span>
        </div>
      </section>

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
        <div className="mt-6 flex flex-col gap-4">
          {subjects.map((s) => (
            <section
              key={s.name}
              className="rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="min-w-0 truncate text-base font-bold">
                  {s.name}
                </h2>
                <span className="shrink-0 rounded-full bg-[var(--soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--brand)]">
                  {s.quiz.length + s.mock.length}
                </span>
              </div>

              {s.quiz.length > 0 ? (
                <div className="mt-3">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-[0.07em] text-[#305d70]">
                    Quizzes ({s.quiz.length})
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {s.quiz.map((m) => card(m, "quiz", "Quiz"))}
                  </div>
                </div>
              ) : null}

              {s.mock.length > 0 ? (
                <div className="mt-3">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-[0.07em] text-[#305d70]">
                    Mock exams ({s.mock.length})
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {s.mock.map((m) => card(m, "paper", "Mock"))}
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