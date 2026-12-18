import Link from "next/link";
import Icon, { type IconName } from "@/components/ui/Icon";

export type Tab =
  | "home"
  | "academics"
  | "opportunities"
  | "equipment"
  | "profile";

const tabs: { id: Tab; label: string; href: string; icon: IconName }[] = [
  { id: "home", label: "Home", href: "/home", icon: "home" },
  {
    id: "academics",
    label: "Academics",
    href: "/soon?name=academics",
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
  { id: "profile", label: "Profile", href: "/soon?name=profile", icon: "user" },
];

type AppShellProps = {
  active?: Tab;
  fullName: string;
  children: React.ReactNode;
};

// Fremu ya app nzima. Simu: kichwa juu, tabs chini.
// Kompyuta: menyu upande wa kushoto.
export default function AppShell({ active, fullName, children }: AppShellProps) {
  const initial = fullName.charAt(0).toUpperCase();

  return (
    <div className="min-h-dvh bg-[var(--soft)] lg:pl-64">
      {/* Kompyuta: menyu ya kushoto */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-[var(--brand)] px-4 py-6 text-white lg:flex">
        <Link href="/home" className="px-3">
          <span className="font-serif text-2xl font-bold">RADHUB</span>
          <span className="mt-0.5 block text-xs text-white/70">
            Radiography, in one place
          </span>
        </Link>

        <nav className="mt-8 flex flex-col gap-1">
          {tabs.map((tab) => (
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
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/10 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-serif text-lg font-bold text-[var(--brand)]">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">{fullName}</span>
            <span className="block text-xs text-white/70">Free plan</span>
          </span>
        </div>
      </aside>

      {/* Simu: kichwa cha juu */}
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between bg-[var(--brand)] px-5 text-white lg:hidden">
        <Link href="/home" className="font-serif text-xl font-bold">
          RADHUB
        </Link>
        <Link
          href="/soon?name=profile"
          aria-label="My profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] font-serif font-bold text-[var(--brand)]"
        >
          {initial}
        </Link>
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