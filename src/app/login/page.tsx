import Link from "next/link";
import Field from "@/components/ui/Field";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8 pt-5">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex h-11 items-center font-bold">
          ‹ Back
        </Link>
        <span className="font-serif text-xl font-bold">RADHUB</span>
      </header>

      <div className="mt-6">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-1.5">Log in to continue.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4">
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          placeholder="07XX XXX XXX"
          autoComplete="tel"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
        />

        <Link
          href="#"
          className="flex h-11 items-center self-end text-sm font-bold underline"
        >
          Forgot password?
        </Link>

        <button
          type="button"
          className="h-14 rounded-xl bg-[var(--brand)] text-lg font-bold text-white"
        >
          Log in
        </button>
        <p className="text-center text-sm">You stay signed in on this phone.</p>
      </form>

      <p className="mt-auto pt-8 text-center">
        New to RADHUB?{" "}
        <Link href="/register" className="font-bold underline">
          Get started
        </Link>
      </p>
    </main>
  );
}