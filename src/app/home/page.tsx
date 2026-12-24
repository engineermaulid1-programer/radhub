import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { features } from "@/lib/features";
import { getProfile } from "@/server/session";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

const comingNext = [
  {
    title: "Notes",
    text: "Every radiography subject, written to be easy to revise.",
  },
  {
    title: "Past papers",
    text: "National and college papers, sorted by subject and year.",
  },
  {
    title: "Equipment and opportunities",
    text: "Learn the machines, and find internships and jobs.",
  },
];

export default async function HomePage() {
  const profile = await getProfile();
  if (!profile) redirect("/register");

  const firstName = profile.fullName.split(" ")[0];
  const profileDone = Boolean(
    profile.institution && profile.level && profile.year,
  );

  const facts = [
    { label: "Level", value: profile.level ?? "Not set" },
    { label: "Year of study", value: profile.year ?? "Not set" },
    { label: "Plan", value: "Free" },
  ];

  return (
    <AppShell active="home" fullName={profile.fullName}>
      {/* Salamu, na pill ya chuo */}
      <div>
        <p className="text-sm">Welcome to RADHUB</p>
        <h1 className="mt-0.5 text-3xl font-bold lg:text-4xl">
          Hello, {firstName}
        </h1>
        {profile.institution ? (
          <span className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-[var(--brand)] shadow-[0_1px_2px_rgb(11_79_108/0.12)]">
            <Icon name="library" size={16} />
            <span className="truncate">{profile.institution}</span>
          </span>
        ) : (
          <Link
            href="/setup"
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-sm font-bold text-[var(--brand)]"
          >
            <Icon name="library" size={16} />
            Add your institution
          </Link>
        )}
      </div>

      {/* Bango kuu */}
      <section className="relative mt-5 overflow-hidden rounded-3xl bg-[var(--brand)] p-6 text-white lg:p-10">
        <span
          aria-hidden="true"
          className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[28px] border-white/10"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-24 right-24 h-48 w-48 rounded-full border-[20px] border-[var(--accent)]/30"
        />
        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            <Icon name="clock" size={14} />
            Early access
          </p>
          <h2 className="mt-4 text-2xl font-bold leading-tight lg:text-3xl">
            Your radiography notes and past papers, in one place.
          </h2>
          <p className="mt-3 leading-relaxed text-white/85">
            We are adding materials now. You joined early, so you will see them
            here first.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/academics"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 font-bold text-[var(--brand)]"
            >
              Explore Academics
              <Icon name="arrow" size={18} />
            </Link>
            <Link
              href="/academics/past-papers"
              className="inline-flex h-12 items-center rounded-xl border border-white/40 px-5 font-bold"
            >
              Past papers
            </Link>
          </div>
        </div>
      </section>

      {/* Taarifa fupi za mwanafunzi */}
      <dl
        className={`${card} mt-5 grid grid-cols-3 divide-x divide-[var(--line)]`}
      >
        {facts.map((fact) => (
          <div key={fact.label} className="px-3 py-4 text-center lg:py-5">
            <dt className="text-xs lg:text-sm">{fact.label}</dt>
            <dd className="mt-1 font-serif text-lg font-bold lg:text-xl">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      {profileDone ? null : (
        <Link
          href="/setup"
          className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-[var(--accent)] px-5 py-4"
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

      {/* Huduma */}
      <section className="mt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-bold lg:text-2xl">Services</h2>
          <p className="text-sm">{features.length} services</p>
        </div>
        <ul className="mt-4 grid grid-cols-4 gap-2 lg:gap-5">
          {features.map((feature) => (
            <li key={feature.slug}>
              <Link
                href={feature.href}
                className={`${card} flex h-full flex-col items-center px-1 py-3 text-center transition-transform hover:-translate-y-0.5 lg:items-stretch lg:p-5 lg:text-left`}
              >
                <span className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand)] text-white">
                    <Icon name={feature.icon} size={24} />
                  </span>
                  {feature.comingSoon ? (
                    <span className="hidden rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold lg:inline">
                      Soon
                    </span>
                  ) : null}
                </span>
                <strong className="mt-2 text-[11px] leading-tight lg:mt-4 lg:text-lg">
                  {feature.name}
                </strong>
                <span className="mt-1 hidden text-sm leading-snug lg:block">
                  {feature.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Kinachokuja */}
      <section className="mt-8">
        <h2 className="text-xl font-bold lg:text-2xl">What is coming</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-3 lg:gap-5">
          {comingNext.map((item, index) => (
            <li key={item.title} className={`${card} flex gap-4 p-5`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-serif font-bold">
                {index + 1}
              </span>
              <span>
                <strong className="block">{item.title}</strong>
                <span className="mt-1 block text-sm leading-snug">
                  {item.text}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </AppShell>
  );
}