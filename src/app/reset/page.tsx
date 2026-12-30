import Link from "next/link";
import Logo from "@/components/ui/Logo";
import ResetForm from "./ResetForm";

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { email, sent, error } = await searchParams;
  const emailValue = typeof email === "string" ? email : "";

  const message =
    error === "bad"
      ? "The code is wrong or has expired. Request a new one."
      : error === "weak"
        ? "Your new password must have at least 8 characters."
        : undefined;

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="bg-[var(--brand)] px-6 pb-12 pt-6 text-white">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <h1 className="mt-6 text-3xl font-bold">Reset password</h1>
          <p className="mt-2 text-[15px] text-white">
            Enter the code we sent and your new password.
          </p>
        </div>
      </div>

      <div className="flex-1">
        <div className="mx-auto -mt-6 w-full max-w-md rounded-t-3xl bg-white px-6 pb-10 pt-7">
          {sent === "1" && !message ? (
            <p className="mb-4 rounded-xl bg-[var(--soft)] px-4 py-3 text-sm font-semibold text-[var(--brand)]">
              If that email has an account, a 6-digit code is on its way. It
              expires in 15 minutes.
            </p>
          ) : null}

          {message ? (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-[#C0392B] px-4 py-3 text-sm font-bold text-white"
            >
              {message}
            </p>
          ) : null}

          <ResetForm email={emailValue} />

          <p className="mt-6 text-center text-[15px] font-semibold text-[var(--brand)]">
            Didn&apos;t get it?{" "}
            <Link href="/forgot" className="font-bold">
              Send again
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}