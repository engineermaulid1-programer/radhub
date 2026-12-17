import Link from "next/link";
import Field from "@/components/ui/Field";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8 pt-5">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex h-11 items-center font-bold">
          ‹ Back
        </Link>
        <span className="font-serif text-xl font-bold">RADHUB</span>
      </header>

      <div className="mt-6">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-1.5">It takes less than a minute.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4">
        <Field
          label="Full name"
          name="fullName"
          placeholder="Your full name"
          autoComplete="name"
        />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          placeholder="07XX XXX XXX"
          autoComplete="tel"
        />
        <Field
          label="Email (optional)"
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          hint="At least 8 characters"
          autoComplete="new-password"
        />

        <label className="flex items-start gap-3 text-sm leading-snug">
          <input type="checkbox" name="agree" className="mt-0.5 h-5 w-5" />
          I agree to the terms and the privacy notice.
        </label>

        <button
          type="button"
          className="h-14 rounded-xl bg-[var(--brand)] text-lg font-bold text-white"
        >
          Create account
        </button>
      </form>

      <p className="mt-auto pt-8 text-center">
        Already have an account?{" "}
        <Link href="/login" className="font-bold underline">
          Log in
        </Link>
      </p>
    </main>
  );
}