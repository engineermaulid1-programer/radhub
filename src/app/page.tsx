import Link from "next/link";

// Mambo matatu ambayo mwanafunzi anapata. Badilisha maneno hapa tu.
const benefits = [
  "Notes for every radiography subject",
  "National and college past papers",
  "Built for Certificate, Diploma and Degree",
];

export default function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col bg-[var(--brand)] px-6 pb-8 pt-7 text-white">
      <p className="font-serif text-xl font-bold">RADHUB</p>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 py-8">
        <span
          aria-hidden="true"
          className="h-1.5 w-14 rounded-full bg-[var(--accent)]"
        />
        <h1 className="text-4xl font-bold leading-tight">Welcome to RADHUB</h1>
        <p className="text-lg leading-relaxed">
          Notes, past papers and more for radiography students in Tanzania.
        </p>

        <ul className="mt-2 flex flex-col gap-3">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-3 text-base">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]"
              />
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col gap-2">
        <p className="text-center text-sm">
          Free to join . No payment needed to start.
        </p>
        <Link
          href="/register"
          className="flex h-14 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-[var(--brand)]"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="flex h-12 items-center justify-center font-bold underline"
        >
          I already have an account
        </Link>
      </div>
    </main>
  );
}