"use client";

import { useState } from "react";

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
};

const inputStyle =
  "h-12 w-full rounded-xl border border-[var(--line)] bg-white px-3.5 text-base text-[var(--brand)] outline-none focus:border-[var(--brand)]";

// Kisanduku kimoja cha fomu: jina lake juu, sehemu ya kuandika, na maelezo madogo chini.
// Kikiwa cha password, kinapata kitufe cha jicho cha kuonyesha au kuficha.
export default function Field({
  label,
  name,
  type = "text",
  placeholder,
  hint,
  autoComplete,
}: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={isPassword ? `${inputStyle} pr-12` : inputStyle}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {visible ? null : <path d="M4 4l16 16" />}
            </svg>
          </button>
        ) : null}
      </div>
      {hint ? <p className="text-sm">{hint}</p> : null}
    </div>
  );
}