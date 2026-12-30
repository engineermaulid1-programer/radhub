"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { registerAction, type RegisterState } from "./actions";

const empty: RegisterState = {
  errors: {},
  values: { fullName: "", email: "", phone: "" },
};

const stroke = {
  fill: "none" as const,
  stroke: "#0b4f6c",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const icons = {
  user: (
    <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  ),
  mail: (
    <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  ),
  phone: (
    <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  ),
  lock: (
    <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  ),
};

function PillField({
  icon,
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  defaultValue,
  error,
}: {
  icon: ReactNode;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div
        className={`flex h-14 items-center gap-3 rounded-2xl border bg-[var(--soft)] px-4 focus-within:border-[var(--brand)] ${
          error ? "border-2 border-[#C0392B]" : "border-[var(--line)]"
        }`}
      >
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
        <input
          name={name}
          type={isPassword && show ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          aria-label={label}
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
        />
        {isPassword ? (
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
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 px-1 text-sm font-bold text-[#C0392B]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full rounded-2xl bg-[var(--brand)] text-base font-bold text-white disabled:opacity-60"
    >
      {pending ? "Creating account…" : "Create account"}
    </button>
  );
}

// Fomu ya kujisajili. Kosa linaonekana chini ya kisanduku chake,
// na alichokwisha andika mtumiaji kinabaki.
export default function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, empty);
  const { errors, values } = state;

  return (
    <form action={formAction} className="flex flex-col gap-3.5" noValidate>
      <p className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Your details
      </p>
      <PillField
        icon={icons.user}
        name="fullName"
        label="Full name"
        placeholder="Your full name"
        autoComplete="name"
        defaultValue={values.fullName}
        error={errors.fullName}
      />
      <PillField
        icon={icons.mail}
        name="email"
        label="Email"
        type="email"
        placeholder="name@gmail.com"
        autoComplete="email"
        defaultValue={values.email}
        error={errors.email}
      />
      <PillField
        icon={icons.phone}
        name="phone"
        label="Phone number"
        type="tel"
        placeholder="07XX XXX XXX"
        autoComplete="tel"
        defaultValue={values.phone}
        error={errors.phone}
      />
      <PillField
        icon={icons.lock}
        name="password"
        label="Password"
        type="password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        error={errors.password}
      />

      <div className="mt-1">
        <label className="flex items-start gap-3 text-sm font-semibold leading-snug text-[var(--brand)]">
          <input type="checkbox" name="agree" className="mt-0.5 h-5 w-5" />I agree
          to the terms and the privacy notice.
        </label>
        {errors.agree ? (
          <p role="alert" className="mt-1.5 text-sm font-bold text-[#C0392B]">
            {errors.agree}
          </p>
        ) : null}
      </div>

      <div className="mt-1">
        <SubmitButton />
      </div>
    </form>
  );
}