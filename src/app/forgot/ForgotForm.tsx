"use client";

import { useFormStatus } from "react-dom";
import { forgotAction } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full rounded-2xl bg-[var(--brand)] text-base font-bold text-white disabled:opacity-60"
    >
      {pending ? "Sending…" : "Send code"}
    </button>
  );
}

// Fomu ya kuomba code: email tu.
export default function ForgotForm() {
  return (
    <form action={forgotAction} className="flex flex-col gap-3.5">
      <div className="flex h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 focus-within:border-[var(--brand)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b4f6c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
        <input
          name="email"
          type="email"
          placeholder="Your email"
          autoComplete="email"
          aria-label="Your email"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
        />
      </div>
      <div className="mt-1">
        <SubmitButton />
      </div>
    </form>
  );
}