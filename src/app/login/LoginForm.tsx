"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full rounded-2xl bg-[var(--brand)] text-base font-bold text-white disabled:opacity-60"
    >
      {pending ? "Logging in…" : "Log in"}
    </button>
  );
}

// Fomu ya kuingia: email + password (yenye jicho la kuonyesha/kuficha).
export default function LoginForm() {
  const [show, setShow] = useState(false);

  return (
    <form action={loginAction} className="flex flex-col gap-3.5">
      <div className="flex h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 focus-within:border-[var(--brand)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b4f6c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
        <input
          name="email"
          type="email"
          placeholder="Email or phone number"
          autoComplete="username"
          aria-label="Email or phone number"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
        />
      </div>

      <div className="flex h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 focus-within:border-[var(--brand)]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b4f6c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <input
          name="password"
          type={show ? "text" : "password"}
          placeholder="Password"
          autoComplete="current-password"
          aria-label="Password"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="shrink-0 text-[#6a8696]"
        >
          {show ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4 4M9.9 5.1A9 9 0 0 1 21 12a9.7 9.7 0 0 1-2.3 3M6.1 6.1A9.7 9.7 0 0 0 3 12a9 9 0 0 0 11 7" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>

      <div className="mt-1">
        <SubmitButton />
      </div>
      <p className="text-center text-sm font-semibold text-[var(--brand)]">
        You stay signed in on this device.
      </p>
    </form>
  );
}