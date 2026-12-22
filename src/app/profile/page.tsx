import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { clearProfile, getProfile } from "@/server/session";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

async function logoutAction() {
  "use server";
  await clearProfile();
  redirect("/");
}

// Kichwa cha kila sehemu: duara dogo la icon, na jina la sehemu.
function SectionTitle({ icon, title }: { icon: IconName; title: string }) {
  return (
    <h2 className="flex items-center gap-3 text-lg font-bold">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--soft)]">
        <Icon name={icon} size={18} />
      </span>
      {title}
    </h2>
  );
}

// Taarifa moja: jina dogo juu, thamani nzito chini.
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-[var(--soft)] px-4 py-3">
      <dt className="text-xs">{label}</dt>
      <dd className="mt-0.5 break-words font-bold">{value}</dd>
    </div>
  );
}

export default async function ProfilePage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const initial = profile.fullName.charAt(0).toUpperCase();
  const isAdmin = profile.role === "ADMIN";
  const badge = isAdmin ? "Admin" : profile.premium ? "Premium" : "Free plan";
  const studyDone = Boolean(
    profile.institution && profile.level && profile.year,
  );

  return (
    <AppShell active="profile" fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">My profile</h1>

      <div className="mt-4 grid gap-5 lg:grid-cols-3 lg:items-start">
        <div className="flex flex-col gap-5">
          {/* Kadi ya utambulisho */}
          <section className={`${card} overflow-hidden`}>
            <div className="h-20 bg-[var(--brand)]" />
            <div className="px-6 pb-6">
              <span className="-mt-10 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-[var(--accent)] font-serif text-4xl font-bold">
                {initial}
              </span>
              <p className="mt-3 break-words font-serif text-2xl font-bold leading-tight">
                {profile.fullName}
              </p>
              <p className="mt-1 break-all text-sm">{profile.email}</p>
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  {badge}
                </span>
                <span className="text-xs">
                  Joined {formatDate(profile.createdAt)}
                </span>
              </p>

              {isAdmin ? (
                <Link
                  href="/admin"
                  className="mt-5 flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
                >
                  Admin dashboard
                  <Icon name="arrow" size={16} />
                </Link>
              ) : null}
            </div>
          </section>

          {/* Plan */}
          <section className={`${card} p-5 lg:p-6`}>
            <SectionTitle icon="star" title="Plan" />
            <div className="mt-4 rounded-xl bg-[var(--soft)] px-4 py-3">
              <p className="font-bold">
                {profile.premium ? "Premium" : "Free plan"}
              </p>
              <p className="mt-0.5 text-sm">
                {profile.premium && profile.premiumUntil
                  ? `Active until ${formatDate(profile.premiumUntil)}.`
                  : "Notes and past papers open here as they are added. Premium materials are coming soon."}
              </p>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-2">
          {studyDone ? null : (
            <Link
              href="/setup"
              className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4"
            >
              <span>
                <strong className="block">Finish your profile</strong>
                <span className="text-sm">
                  Add your institution, level and year of study.
                </span>
              </span>
              <Icon name="arrow" />
            </Link>
          )}

          {/* Masomo */}
          <section className={`${card} p-5 lg:p-6`}>
            <div className="flex items-center justify-between gap-3">
              <SectionTitle icon="book" title="Study details" />
              <Link
                href="/setup"
                className="flex h-9 items-center rounded-lg border border-[var(--line)] px-3 text-sm font-bold"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Detail
                  label="Institution"
                  value={profile.institution ?? "Not set"}
                />
              </div>
              <Detail label="Level" value={profile.level ?? "Not set"} />
              <Detail label="Year of study" value={profile.year ?? "Not set"} />
            </dl>
          </section>

          {/* Mawasiliano */}
          <section className={`${card} p-5 lg:p-6`}>
            <SectionTitle icon="user" title="Contact details" />
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Detail label="Email" value={profile.email} />
              <Detail label="Phone number" value={profile.phone} />
            </dl>
            <p className="mt-3 text-xs">
              You log in with your email. Your phone number is used to reach you
              about your account.
            </p>
          </section>

          {/* Kutoka */}
          <section
            className={`${card} flex flex-wrap items-center justify-between gap-3 p-5 lg:p-6`}
          >
            <div>
              <p className="font-bold">Log out</p>
              <p className="text-sm">
                Your account stays safe. Log in again any time.
              </p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="h-11 rounded-xl border border-[var(--brand)] bg-white px-6 text-sm font-bold"
              >
                Log out
              </button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  );
}