import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Icon from "@/components/ui/Icon";
import { getProfile } from "@/server/session";
import { startPaymentAction } from "./actions";

const PRICE = "TZS 2,000";

const benefits = [
  "All notes, past papers and books",
  "Every programme and year — Diploma and Degree",
  "New materials are included as they are added",
  "Study anything, anytime",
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

export default async function PremiumPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  const { status } = await searchParams;

  // Tayari ni Premium: onyesha hali.
  if (profile.premium) {
    return (
      <AppShell fullName={profile.fullName}>
        <section className="relative overflow-hidden rounded-3xl bg-[var(--brand)] p-6 text-white lg:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Premium active
          </span>
          <h1 className="mt-4 text-3xl font-bold lg:text-4xl">
            You are Premium
          </h1>
          <p className="mt-2 text-white">
            Everything is unlocked — all notes, past papers and books, across
            every programme and year.
          </p>
          {profile.premiumUntil ? (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold">
              <Icon name="clock" size={15} />
              Active until {formatDate(profile.premiumUntil)}
            </p>
          ) : null}
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell fullName={profile.fullName}>
      <h1 className="text-2xl font-bold lg:text-3xl">RADHUB Premium</h1>
      <p className="mt-1.5">One payment unlocks everything for 30 days.</p>

      {status === "soon" ? (
        <p className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold">
          Mobile money payment is being connected — it will be ready very soon.
        </p>
      ) : null}
      {status === "badphone" ? (
        <p className="mt-4 rounded-xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white">
          Enter a valid phone number (07… or 06…).
        </p>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Bei + faida */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--brand)] p-6 text-white lg:p-8">
          <span
            aria-hidden="true"
            className="absolute -right-14 -top-16 h-52 w-52 rounded-full border-[24px] border-white/10"
          />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              Premium
            </p>
            <p className="mt-2 flex items-end gap-2">
              <span className="font-serif text-4xl font-bold lg:text-5xl">
                {PRICE}
              </span>
              <span className="pb-1 text-white/80">/ month</span>
            </p>
            <ul className="mt-5 flex flex-col gap-3">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--brand)]">
                    ✓
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Lipa */}
        <section className="rounded-2xl bg-white p-6 shadow-[0_1px_2px_rgb(11_79_108/0.08),0_8px_24px_rgb(11_79_108/0.06)]">
          <h2 className="text-lg font-bold">Pay with mobile money</h2>
          <p className="mt-1 text-sm text-[var(--brand)]/70">
            M-Pesa, Tigo Pesa, Airtel Money or HaloPesa.
          </p>
          <form action={startPaymentAction} className="mt-4 flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-bold">
              Phone number
              <input
                name="phone"
                inputMode="tel"
                placeholder="07XX XXX XXX"
                defaultValue={profile.phone}
                className="h-12 rounded-xl border border-[var(--line)] bg-white px-3.5 text-base font-normal text-[var(--brand)] outline-none focus:border-[var(--brand)]"
              />
            </label>
            <button
              type="submit"
              className="h-12 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
            >
              Pay {PRICE}
            </button>
          </form>
          <p className="mt-3 text-xs text-[var(--brand)]/60">
            You will get a prompt on your phone. Enter your mobile-money PIN to
            approve, and Premium unlocks automatically.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
