import Link from "next/link";
import Field from "@/components/ui/Field";
import Logo from "@/components/ui/Logo";
import { registerAction } from "./actions";

const errors: Record<string, string> = {
  name: "Please enter your full name.",
  phone: "Enter a valid phone number, for example 0712 345 678.",
  email: "That email address does not look right.",
  password: "Your password must have at least 8 characters.",
  agree: "Please agree to the terms to continue.",
  taken: "This phone number already has an account. Please log in.",
};

export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8 pt-5">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex h-11 items-center font-bold">
          &lsaquo; Back
        </Link>
        <Logo />
      </header>

      <div className="mt-6">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-1.5">It takes less than a minute.</p>
      </div>

      {message ? (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold"
        >
          {message}
        </p>
      ) : null}

      <form action={registerAction} className="mt-6 flex flex-col gap-4">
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
          type="submit"
          className="h-14 rounded-xl bg-[var(--accent)] text-lg font-bold text-[var(--brand)]"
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