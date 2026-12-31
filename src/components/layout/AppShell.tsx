import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";

export type Tab =
  | "home"
  | "academics"
  | "connect"
  | "opportunities"
  | "equipment"
  | "profile"
  | "admin";

type NavItem = { id: Tab; label: string; href: string; icon: IconName };

const tabs: NavItem[] = [
  { id: "home", label: "Home", href: "/home", icon: "home" },
  { id: "academics", label: "Academics", href: "/academics", icon: "book" },
  { id: "connect", label: "Konekti", href: "/connect", icon: "connect" },
  { id: "profile", label: "Profile", href: "/profile", icon: "user" },
];

const adminItems: NavItem[] = [
  { id: "admin", label: "Admin dashboard", href: "/admin", icon: "paper" },
  { id: "admin", label: "Academics content", href: "/admin/academics", icon: "book" },
  { id: "admin", label: "Konekti", href: "/admin/konekti", icon: "connect" },
];

type AppShellProps = {
  active?: Tab;
  fullName?: string;
  children: React.ReactNode;
};

// Fremu ya app nzima. Simu: nav ya chini kwenye Home tu. Kompyuta: menyu ya kushoto.
export default async function AppShell({
  active,
  fullName,
  children,
}: AppShellProps) {
  const profile = await getProfile();
  const name = profile?.fullName ?? fullName ?? "";
  const initial = name.charAt(0).toUpperCase();
  const isAdmin = profile?.role === "ADMIN";
  const badge = isAdmin ? "Admin" : profile?.premium ? "Premium" : "Free plan";

  let unread = 0;
  if (profile) {
    const sql = db();
    const [n] = await sql`
      SELECT count(*)::int AS unread
      FROM announcements
      WHERE created_at > COALESCE(
        (SELECT notifications_seen_at FROM users WHERE id = ${profile.id}::uuid),
        to_timestamp(0)
      )
    `;
    unread = Number(n?.unread ?? 0);
  }
  const unreadLabel = unread > 9 ? "9+" : String(unread);

  const navLink = (tab: NavItem) => (
    <Link
      key={tab.id}
      href={tab.href}
      aria-current={tab.id === active ? "page" : undefined}
      className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold ${
        tab.id === active
          ? "bg-[var(--accent)] text-[var(--brand)]"
          : "text-white/85 hover:bg-white/10"
      }`}
    >
      <Icon name={tab.icon} />
      {tab.label}
    </Link>
  );

  return (
    <div className="min-h-dvh bg-[var(--soft)] lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-[var(--brand)] px-3 py-5 text-white lg:flex">
        <Link href="/home" className="shrink-0 px-2 pb-5">
          <Logo large />
          <span className="mt-2 block text-xs text-white/60">
            Radiography, in one place
          </span>
        </Link>

        <div className="-mr-2 min-h-0 flex-1 space-y-6 overflow-y-auto border-t border-white/15 pr-2 pt-5">
          <nav className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-white/45">
              Menu
            </p>
            {tabs.map(navLink)}
            <Link
              href="/notifications"
              className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/85 hover:bg-white/10"
            >
              <Icon name="bell" />
              <span className="flex-1">Notifications</span>
              {unread > 0 ? (
                <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#C0392B] px-1 text-[10px] font-bold text-white">
                  {unreadLabel}
                </span>
              ) : null}
            </Link>
          </nav>

          {isAdmin ? (
            <nav className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-white/45">
                Management
              </p>
              {adminItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/85 hover:bg-white/10"
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>

        <Link
          href="/profile"
          className="mt-4 flex shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-3 hover:bg-white/15"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-serif text-lg font-bold text-[var(--brand)]">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">{name}</span>
            <span className="block text-xs text-white/60">{badge}</span>
          </span>
        </Link>
      </aside>

      <main
        className={`mx-auto w-full max-w-5xl px-5 pt-6 md:px-8 lg:pb-12 lg:pt-10 ${
          active === "home" ? "pb-28" : "pb-10"
        }`}
      >
        {/* Simu: mshale wa kurudi Home kwenye page zisizo Home */}
        {active !== "home" ? (
          <Link
            href="/home"
            aria-label="Home"
            className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--brand)] lg:hidden"
          >
            <span className="rotate-180">
              <Icon name="arrow" size={18} />
            </span>
          </Link>
        ) : null}

        {children}
      </main>

      {/* Simu: floating nav ya chini — kwenye Home tu */}
      {active === "home" ? (
        <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] lg:hidden">
          <div className="flex w-full max-w-md items-center justify-between gap-1 rounded-[22px] border border-[var(--line)] bg-white px-2.5 py-2.5 shadow-[0_10px_30px_rgba(11,79,108,0.12)]">
            {tabs.map((tab) =>
              tab.id === active ? (
                <Link
                  key={tab.id}
                  href={tab.href}
                  aria-current="page"
                  className="flex items-center gap-2 rounded-[15px] bg-[var(--brand)] px-4 py-2.5 text-[13px] font-bold text-white"
                >
                  <Icon name={tab.icon} />
                  {tab.label}
                </Link>
              ) : (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className="flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-[#305d70]"
                >
                  <Icon name={tab.icon} />
                  <span>{tab.label}</span>
                </Link>
              ),
            )}
          </div>
        </nav>
      ) : null}
    </div>
  );
}