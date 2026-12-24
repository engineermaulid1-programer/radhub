import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";

export type Tab =
  "home" | "academics" | "opportunities" | "equipment" | "profile" | "admin";

type NavItem = { id: Tab; label: string; href: string; icon: IconName };

const tabs: NavItem[] = [
  { id: "home", label: "Home", href: "/home", icon: "home" },
  {
    id: "academics",
    label: "Academics",
    href: "/academics",
    icon: "book",
  },
  {
    id: "opportunities",
    label: "Opportunities",
    href: "/soon?name=opportunities",
    icon: "briefcase",
  },
  {
    id: "equipment",
    label: "Equipment",
    href: "/soon?name=equipment",
    icon: "scan",
  },
  { id: "profile", label: "Profile", href: "/profile", icon: "user" },
];

const adminItems: NavItem[] = [
  { id: "admin", label: "Admin dashboard", href: "/admin", icon: "paper" },
  { id: "admin", label: "Academics content", href: "/admin/academics", icon: "book" },
];

type AppShellProps = {
  active?: Tab;
  fullName?: string;
  children: React.ReactNode;
};

// Fremu ya app nzima. Simu: kichwa juu, tabs chini.
// Kompyuta: menyu upande wa kushoto.
// Inamsoma aliyeingia yenyewe, ili ijue kama ni admin na ana plan gani.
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

  // Idadi ya notifications zisizosomwa (tangazo jipya baada ya mara ya mwisho kuangalia).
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
      {/* Kompyuta: menyu ya kushoto */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-[var(--brand)] px-3 py-5 text-white lg:flex">
        {/* Kichwa: logo */}
        <Link href="/home" className="shrink-0 px-2 pb-5">
          <Logo large />
          <span className="mt-2 block text-xs text-white/60">
            Radiography, in one place
          </span>
        </Link>

        {/* Menyu inayoweza ku-scroll ikiwa ndefu kuliko skrini */}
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
                <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--brand)]">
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

        {/* Chini: kadi ya mtumiaji */}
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

      {/* Simu: kichwa cha juu */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between bg-[var(--brand)] px-5 text-white lg:hidden">
        <Link href="/home" aria-label="RADHUB home">
          <Logo />
        </Link>
        <span className="flex items-center gap-3">
          {isAdmin ? (
            <Link
              href="/admin"
              className="flex h-9 items-center rounded-full border border-white/40 px-3 text-xs font-bold"
            >
              Admin
            </Link>
          ) : null}
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/40"
          >
            <Icon name="bell" size={18} />
            {unread > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--brand)]">
                {unreadLabel}
              </span>
            ) : null}
          </Link>
          <Link
            href="/profile"
            aria-label="My profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] font-serif font-bold text-[var(--brand)]"
          >
            {initial}
          </Link>
        </span>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 pb-28 pt-6 md:px-8 lg:pb-12 lg:pt-10">
        {children}
      </main>

      {/* Simu: tabs za chini */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-[var(--line)] bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? "page" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[11px] font-bold"
          >
            <span
              className={`flex h-8 w-12 items-center justify-center rounded-full ${
                tab.id === active ? "bg-[var(--accent)]" : ""
              }`}
            >
              <Icon name={tab.icon} />
            </span>
            <span className="max-w-full truncate">{tab.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}