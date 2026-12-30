import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon, { type IconName } from "@/components/ui/Icon";
import { clearProfile, getProfile } from "@/server/session";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

// Log out: futa session, kisha peleka kwenye Welcome back.
async function logoutAction() {
  "use server";
  await clearProfile();
  redirect("/login");
}

// Safu moja ya menyu: aikoni kwenye duara, kichwa + maelezo, mshale.
function Row({
  href,
  icon,
  title,
  subtitle,
}: {
  href: string;
  icon: IconName;
  title: string;
  subtitle: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--soft)] text-[var(--brand)]">
        <Icon name={icon} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-[15px]">{title}</strong>
        <span className="text-[12.5px] font-semibold text-[#305d70]">
          {subtitle}
        </span>
      </span>
      <span className="shrink-0 text-[#9fb3bd]">
        <Icon name="arrow" size={18} />
      </span>
    </Link>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-[var(--soft)] px-4 py-3">
      <dt className="text-xs font-semibold text-[#305d70]">{label}</dt>
      <dd className="mt-0.5 break-words font-bold text-[var(--brand)]">
        {value}
      </dd>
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
      <h1 className="text-2xl font-bold lg:text-3xl">Profile</h1>

      <div className="mt-4 flex flex-col gap-4">
        {/* Kadi ya mtumiaji */}
        <section className="flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-2xl font-bold text-[var(--brand)]">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block truncate text-lg">
              {profile.fullName}
            </strong>
            <span className="block truncate text-sm font-semibold text-[#305d70]">
              {profile.email}
            </span>
            <span className="mt-1.5 inline-block rounded-full bg-[var(--soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--brand)]">
              {badge}
            </span>
          </div>
        </section>

        {/* Go Premium (kwa wasio na premium) */}
        {profile.premium ? null : (
          <Link
            href="/premium"
            className="flex items-center gap-3 rounded-2xl bg-[var(--brand)] p-4 text-white"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Icon name="star" size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block">Go Premium</strong>
              <span className="text-[13px] font-semibold text-white">
                Unlock every note &amp; past paper
              </span>
            </span>
            <span className="shrink-0 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-bold text-[var(--brand)]">
              Upgrade
            </span>
          </Link>
        )}

        {/* Maliza profaili */}
        {studyDone ? null : (
          <Link
            href="/setup"
            className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4 text-[var(--brand)]"
          >
            <span>
              <strong className="block">Finish your profile</strong>
              <span className="text-sm font-semibold">
                Add your institution, level and year of study.
              </span>
            </span>
            <Icon name="arrow" />
          </Link>
        )}

        {/* Account */}
        <p className="mt-2 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
          Account
        </p>
        <div className="flex flex-col gap-2.5">
          <Row
            href="/setup"
            icon="book"
            title="Study details"
            subtitle="Institution, level and year"
          />
          <Row
            href="/premium"
            icon="star"
            title="Subscription"
            subtitle={profile.premium ? "Premium" : "Free plan"}
          />
          <Row
            href="/notifications"
            icon="bell"
            title="Notifications"
            subtitle="Updates and new materials"
          />
          {isAdmin ? (
            <Row
              href="/admin"
              icon="paper"
              title="Admin dashboard"
              subtitle="Manage students and content"
            />
          ) : null}
        </div>

        {/* Your details */}
        <p className="mt-2 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
          Your details
        </p>
        <section className="rounded-2xl border border-[var(--line)] bg-white p-4">
          <dl className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Detail
                label="Institution"
                value={profile.institution ?? "Not set"}
              />
            </div>
            <Detail label="Level" value={profile.level ?? "Not set"} />
            <Detail label="Year" value={profile.year ?? "Not set"} />
            <div className="col-span-2">
              <Detail label="Phone number" value={profile.phone} />
            </div>
          </dl>
          <p className="mt-3 text-xs font-semibold text-[#305d70]">
            Joined {formatDate(profile.createdAt)}. You log in with your email.
          </p>
        </section>

        {/* Log out */}
        <form action={logoutAction} className="mt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5 text-left"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[#fbe9e7] text-[#C0392B]">
              <Icon name="arrow" size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[15px] text-[#C0392B]">
                Log out
              </strong>
              <span className="text-[12.5px] font-semibold text-[#305d70]">
                Your account stays safe. Log in again any time.
              </span>
            </span>
          </button>
        </form>
      </div>
    </AppShell>
  );
}