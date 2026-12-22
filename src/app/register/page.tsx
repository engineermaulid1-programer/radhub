import Link from "next/link";
import Logo from "@/components/ui/Logo";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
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

      <RegisterForm />

      <p className="mt-auto pt-8 text-center">
        Already have an account?{" "}
        <Link href="/login" className="font-bold underline">
          Log in
        </Link>
      </p>
    </main>
  );
}