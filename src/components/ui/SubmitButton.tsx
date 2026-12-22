"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
};

// Kitufe kikuu cha fomu. Fomu ikiwa inatumwa, kinaonyesha kwamba kazi
// inaendelea na hakibonyezeki mara ya pili.
export default function SubmitButton({
  label,
  pendingLabel,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full rounded-xl bg-[var(--accent)] text-lg font-bold text-[var(--brand)] disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
