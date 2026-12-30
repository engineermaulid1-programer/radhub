import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { features } from "@/lib/features";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import HomeSearch from "./HomeSearch";

const TZ = "Africa/Dar_es_Salaam";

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

// Tarehe fupi kama "Wed, 30 Dec".
function shortDate(now: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(now);
}

function since(value: string) {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(new Date(value));
}

// Rangi ya tile ya Explore (teal / amber kwa zamu) — rangi zetu tatu tu.
const tints = [
  { card: "bg-[var(--soft)]", chip: "bg-[var(--brand)] text-white" },
  {
    card: "bg-[rgb(244_163_64_/_0.14)]",
    chip: "bg-[var(--accent)] text-[var(--brand)]",
  },
];

type NewsRow = {
  id: string;
  title: string;
  created_at: string;
  media_url: string | null;
  link: string | null;
};

export default async function HomePage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const now = new Date();
  const firstName = profile.fullName.split(" ")[0];
  const initial = profile.fullName.charAt(0).toUpperCase();

  const sql = db();

  const [u] = await sql`
    SELECT count(*)::int AS unread
    FROM announcements
    WHERE created_at > COALESCE(
      (SELECT notifications_seen_at FROM users WHERE id = ${profile.id}::uuid),
      to_timestamp(0)
    )
  `;
  const unread = Number(u?.unread ?? 0);
  const unreadLabel = unread > 9 ? "9+" : String(unread);

  const news = (await sql`
    SELECT id, title, created_at, media_url, link
    FROM announcements
    ORDER BY created_at DESC
    LIMIT 6
  `) as NewsRow[];

  return (
    <AppShell active="home" fullName={profile.fullName}>
      {/* HERO: avatar + salamu + bell + tarehe + search */}
      <section className="-mx-5 -mt-6 rounded-b-[28px] bg-[var(--brand)] px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] text-white md:-mx-8 md:px-8 md:pb-7 md:pt-7 lg:-mt-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg font-bold">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#cfe6ee]">
                {greetingFor(now)}
              </p>
              <p className="truncate text-xl font-bold leading-tight">
                {firstName}
              </p>
            </div>
          </div>
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"
          >
            <Icon name="bell" size={19} />
            {unread > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#C0392B] px-1 text-[10px] font-bold text-white">
                {unreadLabel}
              </span>
            ) : null}
          </Link>
        </div>

        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[13px] font-semibold">
          <Icon name="clock" size={14} />
          {shortDate(now)}
        </span>

        <HomeSearch />
      </section>

      {/* EXPLORE */}
      <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Explore
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {features.map((feature, i) => {
          const tint = tints[i % 2];
          return (
            <Link
              key={feature.slug}
              href={feature.href}
              className={`relative flex min-h-[132px] flex-col rounded-2xl p-4 ${tint.card}`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${tint.chip}`}
                >
                  <Icon name={feature.icon} size={23} />
                </span>
                <span className="text-[#305d70]">
                  <Icon name="arrow" size={18} />
                </span>
              </div>
              <strong className="mt-auto pt-3 text-base">{feature.name}</strong>
              <span className="mt-0.5 text-[12.5px] font-semibold text-[#305d70]">
                {feature.comingSoon ? "Coming soon" : feature.description}
              </span>
            </Link>
          );
        })}
      </div>

      {/* LATEST NEWS (announcements) */}
      {news.length > 0 ? (
        <section className="mt-7">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold">Latest news</h2>
            <Link href="/notifications" className="text-[13px] font-bold">
              See all
            </Link>
          </div>
          <div className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
            {news.map((item) => (
              <Link
                key={item.id}
                href="/notifications"
                className="flex w-[280px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white"
              >
                <div className="relative h-[150px] bg-[var(--brand)]">
                  {item.media_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.media_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[var(--brand)]">
                    New
                  </span>
                </div>
                <div className="p-3.5">
                  <strong className="line-clamp-2 text-sm leading-snug">
                    {item.title}
                  </strong>
                  <span className="mt-1.5 block text-[12px] font-semibold text-[#305d70]">
                    {since(item.created_at)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}