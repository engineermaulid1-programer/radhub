import Link from "next/link";
import Logo from "@/components/ui/Logo";
import ForgotForm from "./ForgotForm";

export default async function ForgotPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { error } = await searchParams;
  const message =
    error === "mail"
      ? "We could not send the email right now. Please try again."
      : error === "1"
        ? "Enter a valid email, for example name@gmail.com."
        : undefined;

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="bg-[var(--brand)] px-6 pb-12 pt-6 text-white">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <h1 className="mt-6 text-3xl font-bold">Forgot password</h1>
          <p className="mt-2 text-[15px] text-white">
            Enter your email and we will send you a 6-digit code.
          </p>
        </div>
      </div>

      <div className="flex-1">
        <div className="mx-auto -mt-6 w-full max-w-md rounded-t-3xl bg-white px-6 pb-10 pt-7">
          {message ? (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white"
            >
              {message}
            </p>
          ) : null}

          <ForgotForm />

          <p className="mt-6 text-center text-[15px] font-semibold text-[var(--brand)]">
            Remembered it?{" "}
            <Link href="/login" className="font-bold">
              Back to log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}