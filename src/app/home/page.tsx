import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { features } from "@/lib/features";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import HomeSearch from "./HomeSearch";

const TZ = "Africa/Dar_es_Salaam";

// Salamu kulingana na saa ya Tanzania.
function greetingFor(now: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: TZ,
    }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// Tarehe kama "TUESDAY, 30 DECEMBER".
function dateLabel(now: Date) {
  const part = (opt: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { ...opt, timeZone: TZ }).format(now);
  return `${part({ weekday: "long" })}, ${part({ day: "numeric" })} ${part({ month: "long" })}`.toUpperCase();
}

// "Today" / "Yesterday" / "N days ago".
function since(value: string) {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(new Date(value));
}

type NewsRow = { id: string; title: string; created_at: string };

export default async function HomePage() {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  const now = new Date();
  const firstName = profile.fullName.split(" ")[0];
  const initial = profile.fullName.charAt(0).toUpperCase();
  const profileDone = Boolean(
    profile.institution && profile.level && profile.year,
  );

  // Habari mpya (announcements) — tatu za mwisho.
  const sql = db();
  const news = (await sql`
    SELECT id, title, created_at
    FROM announcements
    ORDER BY created_at DESC
    LIMIT 3
  `) as NewsRow[];

  return (
    <AppShell active="home" fullName={profile.fullName}>
      {/* Hero: tarehe + salamu + search */}
      <section className="rounded-3xl bg-[var(--brand)] p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#bcd6df]">
              {dateLabel(now)}
            </p>
            <p className="mt-2 text-[15px] font-semibold text-[#dfeef3]">
              {greetingFor(now)},
            </p>
            <h1 className="text-2xl font-bold leading-tight lg:text-3xl">
              {firstName}
            </h1>
          </div>
          <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold">
            {initial}
          </span>
        </div>
        <HomeSearch />
      </section>

      {/* Maliza profaili (kama haijakamilika) */}
      {profileDone ? null : (
        <Link
          href="/setup"
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4 text-[var(--brand)]"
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

      {/* Go Premium (kwa wasio na premium) */}
      {profile.premium ? null : (
        <Link
          href="/premium"
          className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--accent)] p-4 text-[var(--brand)]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/15">
            <Icon name="star" size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block">Go Premium</strong>
            <span className="text-[13px] font-semibold">
              Unlock every note &amp; past paper — TZS 2,000/mo
            </span>
          </span>
          <span className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-[13px] font-bold">
            Upgrade
          </span>
        </Link>
      )}

      {/* Box nne */}
      <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Explore
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {features.map((feature) => (
          <Link
            key={feature.slug}
            href={feature.href}
            className="relative flex min-h-[118px] flex-col rounded-2xl border border-[var(--line)] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[var(--brand)]/30"
          >
            {feature.comingSoon ? (
              <span className="absolute right-3.5 top-3.5 rounded-full bg-[var(--soft)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--brand)]">
                SOON
              </span>
            ) : null}
            <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[var(--soft)] text-[var(--brand)]">
              <Icon name={feature.icon} size={23} />
            </span>
            <strong className="mt-auto pt-3 text-base">{feature.name}</strong>
            <span className="mt-1 text-[12.5px] font-semibold text-[#305d70]">
              {feature.description}
            </span>
          </Link>
        ))}
      </div>

      {/* What's new (announcements) */}
      {news.length > 0 ? (
        <section className="mt-6">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
              What&apos;s new
            </p>
            <Link href="/notifications" className="text-[13px] font-bold">
              See all
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2.5">
            {news.map((item) => (
              <li key={item.id}>
                <Link
                  href="/notifications"
                  className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--soft)] text-[var(--brand)]">
                    <Icon name="bell" size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="line-clamp-2 text-sm leading-snug">
                      {item.title}
                    </strong>
                    <span className="mt-0.5 block text-[12.5px] font-semibold text-[#305d70]">
                      {since(item.created_at)}
                    </span>
                  </span>
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </AppShell>
  );
}