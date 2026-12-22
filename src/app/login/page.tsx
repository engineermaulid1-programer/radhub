import Link from "next/link";
import Field from "@/components/ui/Field";
import Logo from "@/components/ui/Logo";
import SubmitButton from "@/components/ui/SubmitButton";
import { loginAction } from "./actions";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-8 pt-5">
      <header className="flex items-center justify-between">
        <Link href="/" className="flex h-11 items-center font-bold">
          &lsaquo; Back
        </Link>
        <Logo />
      </header>

      <div className="mt-6">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-1.5">Log in with your email and password.</p>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold"
        >
          The email or password is not correct.
        </p>
      ) : null}

      <form action={loginAction} className="mt-6 flex flex-col gap-4">
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="name@gmail.com"
          autoComplete="email"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
        />

        <div className="mt-2">
          <SubmitButton label="Log in" pendingLabel="Logging in..." />
        </div>
        <p className="text-center text-sm">
          You stay signed in on this device.
        </p>
      </form>

      <p className="mt-auto pt-8 text-center">
        New to RADHUB?{" "}
        <Link href="/register" className="font-bold underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}