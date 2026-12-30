import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { toWaNumber } from "@/server/connect";
import { hideConnectAction } from "./actions";
import JoinForm from "./JoinForm";

type Mine = {
  whatsapp: string;
  instagram: string | null;
  bio: string | null;
  visible: boolean;
};
type Peer = {
  full_name: string;
  institution: string | null;
  level: string | null;
  year: string | null;
  whatsapp: string;
  instagram: string | null;
  bio: string | null;
};

function meta(p: { institution: string | null; level: string | null; year: string | null }) {
  return [p.institution, [p.level, p.year].filter(Boolean).join(" · ")]
    .filter(Boolean)
    .join("  •  ");
}

const steps = [
  "Choose to be visible — your name, college and WhatsApp.",
  "See radiography students from every college.",
  "Message them on WhatsApp to share ideas.",
];

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const { edit, error } = await searchParams;

  // Hali 1: si Premium — eleza wazi jinsi inavyofanya kazi, kisha Go Premium.
  if (!profile.premium) {
    return (
      <AppShell active="connect" fullName={profile.fullName}>
        <h1 className="text-2xl font-bold lg:text-3xl">Connect</h1>

        <section className="mt-4 rounded-3xl bg-[var(--brand)] p-6 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Icon name="connect" size={24} />
          </span>
          <h2 className="mt-4 text-2xl font-bold">
            Meet students from other colleges
          </h2>
          <p className="mt-2 text-white">
            Connect lets radiography students across Tanzania find each other and
            share ideas.
          </p>
        </section>

        <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
          How it works
        </p>
        <ol className="mt-3 flex flex-col gap-2.5">
          {steps.map((text, i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-bold text-[var(--brand)]">
                {i + 1}
              </span>
              <span className="text-sm font-semibold text-[var(--brand)]">
                {text}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 text-center">
          <p className="text-sm font-semibold text-[#305d70]">
            Connect is part of Premium.
          </p>
          <Link
            href="/premium"
            className="mt-3 flex h-13 items-center justify-center rounded-2xl bg-[var(--brand)] text-base font-bold text-white"
          >
            Go Premium
          </Link>
        </div>
      </AppShell>
    );
  }

  const sql = db();
  const mineRows = (await sql`
    SELECT whatsapp, instagram, bio, visible
    FROM connect_profiles WHERE user_id = ${profile.id}
  `) as Mine[];
  const mine = mineRows[0];
  const joined = Boolean(mine && mine.visible);

  // Hali 2: hajajiunga (au kajificha), au anahariri — onyesha fomu.
  if (!joined || edit === "1") {
    return (
      <AppShell active="connect" fullName={profile.fullName}>
        <h1 className="text-2xl font-bold lg:text-3xl">
          {joined ? "Edit your Connect profile" : "Join Connect"}
        </h1>
        <div className="mx-auto mt-4 flex max-w-lg flex-col gap-4">
          <section className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-white p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--soft)] text-[var(--brand)]">
              <Icon name="connect" size={20} />
            </span>
            <p className="text-sm font-semibold text-[#305d70]">
              Allow yourself to be seen, and you&apos;ll be able to see other
              students too. Share your WhatsApp so peers can reach you.
            </p>
          </section>

          {error === "phone" ? (
            <p
              role="alert"
              className="rounded-2xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white"
            >
              Enter a valid phone number (07… or 06…).
            </p>
          ) : null}

          <section className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
            <JoinForm
              whatsapp={mine?.whatsapp}
              instagram={mine?.instagram ?? undefined}
              bio={mine?.bio ?? undefined}
              editing={joined}
            />
          </section>

          {joined ? (
            <Link
              href="/connect"
              className="text-center text-sm font-bold text-[#305d70]"
            >
              Cancel
            </Link>
          ) : null}
        </div>
      </AppShell>
    );
  }

  // Hali 3: amejiunga — onyesha orodha ya wengine.
  const peers = (await sql`
    SELECT u.full_name, u.institution, u.level, u.year, c.whatsapp, c.instagram, c.bio
    FROM connect_profiles c
    JOIN users u ON u.id = c.user_id
    WHERE c.visible = true AND c.user_id <> ${profile.id}
    ORDER BY c.updated_at DESC
    LIMIT 200
  `) as Peer[];

  return (
    <AppShell active="connect" fullName={profile.fullName}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold lg:text-3xl">Connect</h1>
        <Link
          href="/connect?edit=1"
          className="shrink-0 rounded-full bg-[var(--soft)] px-4 py-2 text-sm font-bold text-[var(--brand)]"
        >
          Edit my info
        </Link>
      </div>

      <section className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--brand)] p-4 text-white">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
          <Icon name="connect" size={20} />
        </span>
        <p className="min-w-0 flex-1 text-sm font-semibold">
          You&apos;re visible on Connect. Other students can reach you.
        </p>
        <form action={hideConnectAction}>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white"
          >
            Hide me
          </button>
        </form>
      </section>

      <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Students {peers.length > 0 ? `(${peers.length})` : ""}
      </p>

      {peers.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-6 text-center text-sm font-semibold text-[#305d70]">
          No other students yet. Check back soon — you&apos;re one of the first!
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-2.5">
          {peers.map((peer, i) => (
            <article
              key={i}
              className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-bold text-[var(--brand)]">
                {peer.full_name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-[15px]">
                  {peer.full_name}
                </strong>
                <span className="block text-[12.5px] font-semibold text-[#305d70]">
                  {meta(peer) || "Radiography student"}
                </span>
                {peer.bio ? (
                  <p className="mt-1.5 text-sm text-[var(--brand)]">{peer.bio}</p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/${toWaNumber(peer.whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-bold text-white"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2z" />
                    </svg>
                    WhatsApp
                  </a>
                  {peer.instagram ? (
                    <a
                      href={`https://instagram.com/${peer.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-4 text-sm font-bold text-[var(--brand)]"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
                      </svg>
                      @{peer.instagram}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}