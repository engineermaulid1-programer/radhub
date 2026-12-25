import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { db } from "@/server/db";
import { getProfile } from "@/server/session";
import { signedUrl } from "@/server/storage";

const card =
  "rounded-2xl bg-white shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]";

type Note = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  media_url: string | null;
  created_at: string;
};

function timeAgo(value: string) {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

export default async function NotificationsPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const sql = db();
  // Mtumiaji amefungua: alama zote kuwa "zimesomwa" (namba inafutika).
  await sql`
    UPDATE users SET notifications_seen_at = now() WHERE id = ${profile.id}::uuid
  `;

  const notes = (await sql`
    SELECT id, title, body, link, media_url, created_at
    FROM announcements
    ORDER BY created_at DESC
    LIMIT 50
  `) as Note[];

  // Tengeneza link ya muda mfupi ya kila picha.
  const images: Record<string, string> = {};
  await Promise.all(
    notes
      .filter((note) => note.media_url)
      .map(async (note) => {
        const url = await signedUrl(note.media_url as string);
        if (url) images[note.id] = url;
      }),
  );

  return (
    <AppShell fullName={profile.fullName}>
      <h1 className="flex items-center gap-3 text-2xl font-bold lg:text-3xl">
        <Icon name="bell" size={26} />
        Notifications
      </h1>
      <p className="mt-1.5">Updates and new materials from RADHUB.</p>

      {notes.length === 0 ? (
        <p className={`${card} mt-5 p-6 text-center`}>
          No notifications yet. New updates will appear here.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {notes.map((note) => {
            const image = images[note.id];
            const content = (
              <>
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-white">
                    <Icon name="bell" size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block">{note.title}</strong>
                    <span className="mt-0.5 block text-sm leading-snug">
                      {note.body}
                    </span>
                    <span className="mt-1 block text-xs">
                      {timeAgo(note.created_at)}
                      {note.link ? " · Tap to open" : ""}
                    </span>
                  </span>
                  {note.link ? <Icon name="arrow" size={18} /> : null}
                </div>
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt={note.title}
                    className="mt-3 w-full rounded-xl border border-[var(--line)]"
                  />
                ) : null}
              </>
            );
            return (
              <li key={note.id}>
                {note.link ? (
                  <a href={note.link} className={`${card} block p-4`}>
                    {content}
                  </a>
                ) : (
                  <div className={`${card} block p-4`}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}