import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { toWaNumber } from "@/server/connect";
import { hideConnectAction, showConnectAction } from "./actions";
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

const steps = [
  "Choose to be visible — your name, college and WhatsApp.",
  "See radiography students from every college and university.",
  "Message them on WhatsApp to share ideas.",
];

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const { step, edit, error } = await searchParams;
  const editing = edit === "1";

  const sql = db();
  const mineRows = (await sql`
    SELECT whatsapp, instagram, bio, visible
    FROM connect_profiles WHERE user_id = ${profile.id}
  `) as Mine[];
  const mine = mineRows[0];
  const hasProfile = Boolean(mine);

  // -------- Hali A: Intro --------
  if (!hasProfile && !editing && step !== "form") {
    return (
      <AppShell active="connect" fullName={profile.fullName}>
        <h1 className="text-2xl font-bold lg:text-3xl">Konekti</h1>

        <section className="mt-4 rounded-3xl bg-[var(--brand)] p-6 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Icon name="connect" size={24} />
          </span>
          <h2 className="mt-4 text-2xl font-bold">
            Meet students from other colleges and universities
          </h2>
          <p className="mt-2 text-white">
            Konekti is where radiography students across Tanzania connect, see
            each other&apos;s profiles, and share ideas.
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

        <Link
          href="/connect?step=form"
          className="mt-6 flex h-14 items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] text-base font-bold text-white"
        >
          Proceed
          <Icon name="arrow" size={18} />
        </Link>
      </AppShell>
    );
  }

  // -------- Hali B: Fomu (Proceed au Edit) --------
  if (!hasProfile || editing) {
    return (
      <AppShell active="connect" fullName={profile.fullName}>
        <h1 className="text-2xl font-bold lg:text-3xl">
          {editing ? "Edit your Konekti profile" : "Join Konekti"}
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
              editing={hasProfile}
            />
          </section>

          <Link
            href="/connect"
            className="text-center text-sm font-bold text-[#305d70]"
          >
            Cancel
          </Link>
        </div>
      </AppShell>
    );
  }

  // -------- Hali C: Directory (amejiunga) --------
  const peers = (await sql`
    SELECT u.full_name, u.institution, u.level, u.year, c.whatsapp, c.instagram, c.bio
    FROM connect_profiles c
    JOIN users u ON u.id = c.user_id
    WHERE c.visible = true AND c.user_id <> ${profile.id}
    ORDER BY c.updated_at DESC
    LIMIT 200
  `) as Peer[];

  const chip =
    "rounded-full bg-[var(--soft)] px-2.5 py-1 text-[11.5px] font-bold text-[var(--brand)]";

  return (
    <AppShell active="connect" fullName={profile.fullName}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold lg:text-3xl">Konekti</h1>
        <Link
          href="/connect?edit=1"
          className="shrink-0 rounded-full bg-[var(--soft)] px-4 py-2 text-sm font-bold text-[var(--brand)]"
        >
          Edit my info
        </Link>
      </div>

      {mine.visible ? (
        <section className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--brand)] p-4 text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <Icon name="connect" size={20} />
          </span>
          <p className="min-w-0 flex-1 text-sm font-semibold">
            You&apos;re visible on Konekti. Other students can reach you.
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
      ) : (
        <section className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--brand)]">
            <Icon name="lock" size={20} />
          </span>
          <p className="min-w-0 flex-1 text-sm font-semibold text-[#305d70]">
            You&apos;re hidden. Others can&apos;t see you, but you can still see
            them.
          </p>
          <form action={showConnectAction}>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-[var(--brand)] px-3 py-2 text-xs font-bold text-white"
            >
              Show me
            </button>
          </form>
        </section>
      )}

      <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Students {peers.length > 0 ? `(${peers.length})` : ""}
      </p>

      {peers.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-6 text-center text-sm font-semibold text-[#305d70]">
          No students have joined yet. Check back soon — you&apos;re one of the
          first!
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {peers.map((peer, i) => (
            <article
              key={i}
              className="rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xl font-bold text-[var(--brand)]">
                  {peer.full_name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-base">
                    {peer.full_name}
                  </strong>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {peer.institution ? (
                      <span className={chip}>{peer.institution}</span>
                    ) : null}
                    {peer.level || peer.year ? (
                      <span className={chip}>
                        {[peer.level, peer.year].filter(Boolean).join(" · ")}
                      </span>
                    ) : null}
                    {!peer.institution && !peer.level && !peer.year ? (
                      <span className={chip}>Radiography student</span>
                    ) : null}
                  </div>
                </div>
              </div>

              {peer.bio ? (
                <p className="mt-3 text-sm text-[var(--brand)]">{peer.bio}</p>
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
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}