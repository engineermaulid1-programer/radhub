"use client";

import { useState } from "react";

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
};

const inputStyle =
  "h-12 w-full rounded-xl border bg-white px-3.5 text-base text-[var(--brand)] outline-none focus:border-[var(--brand)]";

// Kisanduku kimoja cha fomu: jina lake juu, sehemu ya kuandika, na maelezo chini.
// Kikiwa cha password, kinapata kitufe cha jicho cha kuonyesha au kuficha.
// Kikiwa na kosa (error), mpaka unakuwa mwekundu na ujumbe unaonekana chini.
export default function Field({
  label,
  name,
  type = "text",
  placeholder,
  hint,
  autoComplete,
  defaultValue,
  error,
}: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const border = error
    ? "border-2 border-[#C0392B]"
    : "border-[var(--line)]";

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
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`${inputStyle} ${border} ${isPassword ? "pr-12" : ""}`}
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
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-sm font-bold text-[#C0392B]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm">{hint}</p>
      ) : null}
    </div>
  );
}