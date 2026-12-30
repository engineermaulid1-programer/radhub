import Link from "next/link";
import Logo from "@/components/ui/Logo";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { error, reset } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="bg-[var(--brand)] px-6 pb-12 pt-6 text-white">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <h1 className="mt-6 text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-[15px] text-white">
            Sign in to continue to your account
          </p>
        </div>
      </div>

      <div className="flex-1">
        <div className="mx-auto -mt-6 w-full max-w-md rounded-t-3xl bg-white px-6 pb-10 pt-7">
          {reset === "1" ? (
            <p className="mb-4 rounded-xl bg-[var(--soft)] px-4 py-3 text-sm font-semibold text-[var(--brand)]">
              Your password has been changed. Log in with your new password.
            </p>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white"
            >
              The email or password is not correct.
            </p>
          ) : null}

          <LoginForm />

          <p className="mt-4 text-center text-[15px] font-semibold text-[var(--brand)]">
            <Link href="/forgot" className="font-bold">
              Forgot password?
            </Link>
          </p>

          <p className="mt-4 text-center text-[15px] font-semibold text-[var(--brand)]">
            New to RADHUB?{" "}
            <Link href="/register" className="font-bold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}