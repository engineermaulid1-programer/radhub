// ✅ RADHUB premium page — src/app/premium/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getProfile } from "@/server/session";
import PaymentForm from "./PaymentForm";
import PaymentPending from "./PaymentPending";

const PRICE = "TZS 2,000";

const benefits: { icon: IconName; text: string }[] = [
  { icon: "book", text: "All notes and past papers" },
  { icon: "spark", text: "Every programme and year — Diploma & Degree" },
  { icon: "star", text: "New materials are included as they are added" },
  { icon: "clock", text: "Study anything, anytime" },
];

function formatDate(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

// Kichwa chepesi chenye kitufe cha kurudi.
function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 bg-white px-5">
      <Link
        href="/home"
        aria-label="Back"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--brand)]"
      >
        <span className="rotate-180">
          <Icon name="arrow" size={18} />
        </span>
      </Link>
      <h1 className="text-lg font-bold">RADHUB Premium</h1>
    </header>
  );
}

export default async function PremiumPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : undefined;
  const ref = typeof sp.ref === "string" ? sp.ref : undefined;

  // Tayari ni Premium.
  if (profile.premium) {
    return (
      <main className="flex min-h-dvh flex-col bg-[var(--soft)]">
        <Header />
        <div className="mx-auto w-full max-w-2xl px-5 pt-3">
          <section className="rounded-3xl bg-[var(--brand)] p-6 text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Premium active
            </span>
            <h2 className="mt-4 text-3xl font-bold">You are Premium</h2>
            <p className="mt-2 text-white">
              Everything is unlocked — all notes and past papers, across every
              programme and year.
            </p>
            {profile.premiumUntil ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold">
                <Icon name="clock" size={15} />
                Active until {formatDate(profile.premiumUntil)}
              </p>
            ) : null}
          </section>
          <Link
            href="/home"
            className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-[var(--brand)] font-bold text-white"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col bg-[var(--soft)]">
      <Header />

      <div className="mx-auto w-full max-w-2xl flex-1 px-5 pb-44 pt-2">
        {status === "pending" && ref ? (
          <PaymentPending reference={ref} />
        ) : null}
        {status === "failed" ? (
          <p className="mb-4 rounded-2xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white">
            We could not start the payment. Check your number and try again.
          </p>
        ) : null}
        {status === "badphone" ? (
          <p className="mb-4 rounded-2xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white">
            Enter a valid phone number (07… or 06…).
          </p>
        ) : null}

        {/* Hali ya sasa */}
        <section className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--soft)] text-[var(--brand)]">
            <Icon name="lock" size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block">You are on the Free plan</strong>
            <span className="text-[13px] font-semibold text-[#305d70]">
              Choose a payment method below to unlock everything.
            </span>
          </div>
        </section>

        {/* What you get */}
        <p className="mt-6 px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
          What you get
        </p>
        <div className="mt-3 flex flex-col gap-2.5">
          {benefits.map((b) => (
            <div
              key={b.text}
              className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--soft)] text-[var(--brand)]">
                <Icon name={b.icon} size={19} />
              </span>
              <span className="text-sm font-semibold">{b.text}</span>
            </div>
          ))}
        </div>

        {/* Kifurushi */}
        <div className="mt-6 flex items-center justify-between px-1">
          <p className="text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
            Your plan
          </p>
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[var(--brand)]">
            This month
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-[var(--brand)] bg-white p-4">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--brand)]">
            <span className="h-3 w-3 rounded-full bg-[var(--brand)]" />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block">1 month</strong>
            <span className="text-[13px] font-semibold text-[#305d70]">
              Everything included · 30 days
            </span>
          </div>
          <span className="text-lg font-bold text-[var(--brand)]">{PRICE}</span>
        </div>

        {/* Njia za malipo + namba (pay bar iko ndani ya fomu) */}
        <div className="mt-6">
          <PaymentForm defaultPhone={profile.phone} />
        </div>

        <p className="mt-4 text-center text-xs font-semibold text-[#305d70]">
          You will get a prompt on your phone. Enter your mobile-money PIN to
          approve, and Premium unlocks automatically.
        </p>
      </div>
    </main>
  );
}