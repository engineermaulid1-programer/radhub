import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { clearProfile, getProfile } from "@/server/session";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

async function logoutAction() {
  "use server";
  await clearProfile();
  redirect("/");
}

export default async function ProfilePage() {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  const initial = profile.fullName.charAt(0).toUpperCase();

  const account = [
    { label: "Full name", value: profile.fullName },
    { label: "Phone number", value: profile.phone },
    { label: "Email", value: profile.email ?? "Not added" },
  ];
  const study = [
    { label: "Institution", value: profile.institution ?? "Not set" },
    { label: "Level", value: profile.level ?? "Not set" },
    { label: "Year of study", value: profile.year ?? "Not set" },
  ];

  return (
    <AppShell active="profile" fullName={profile.fullName}>
      <h1 className="text-3xl font-bold lg:text-4xl">My profile</h1>

      {/* Kichwa: duara la herufi, jina, chuo, plan */}
      <section className="mt-5 flex items-center gap-4 rounded-3xl bg-[var(--brand)] p-6 text-white lg:gap-6 lg:p-8">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-serif text-3xl font-bold text-[var(--brand)] lg:h-20 lg:w-20 lg:text-4xl">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="break-words font-serif text-2xl font-bold leading-tight">
            {profile.fullName}
          </p>
          <p className="mt-1 text-sm text-white/85 lg:text-base">
            {profile.institution ?? "Radiography student"}
          </p>
          <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Free plan
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className={`${card} p-6`}>
          <h2 className="text-lg font-bold">Account</h2>
          <dl className="mt-3 flex flex-col text-sm">
            {account.map((row) => (
              <div
                key={row.label}
                className="flex justify-between gap-4 border-t border-[var(--line)] py-3"
              >
                <dt>{row.label}</dt>
                <dd className="min-w-0 break-words text-right font-bold">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${card} p-6`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Study details</h2>
            <Link href="/setup" className="text-sm font-bold underline">
              Edit
            </Link>
          </div>
          <dl className="mt-3 flex flex-col text-sm">
            {study.map((row) => (
              <div
                key={row.label}
                className="flex justify-between gap-4 border-t border-[var(--line)] py-3"
              >
                <dt>{row.label}</dt>
                <dd className="min-w-0 break-words text-right font-bold">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <form action={logoutAction} className="mt-6">
        <button
          type="submit"
          className="h-12 w-full rounded-xl border border-[var(--brand)] bg-white px-6 font-bold lg:w-auto"
        >
          Log out
        </button>
      </form>
    </AppShell>
  );
}