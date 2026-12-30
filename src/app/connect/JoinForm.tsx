"use client";

import { useFormStatus } from "react-dom";
import { joinConnectAction } from "./actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full rounded-2xl bg-[var(--brand)] text-base font-bold text-white disabled:opacity-60"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

// Fomu ya kujiunga / kuhariri Connect: WhatsApp (lazima) + Instagram + bio (hiari).
export default function JoinForm({
  whatsapp,
  instagram,
  bio,
  editing,
}: {
  whatsapp?: string;
  instagram?: string;
  bio?: string;
  editing?: boolean;
}) {
  return (
    <form action={joinConnectAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="px-1 text-sm font-bold text-[var(--brand)]">
          WhatsApp number
        </span>
        <div className="flex h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 focus-within:border-[var(--brand)]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2z" />
          </svg>
          <input
            name="whatsapp"
            inputMode="tel"
            defaultValue={whatsapp ?? ""}
            placeholder="07XX XXX XXX"
            aria-label="WhatsApp number"
            className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
          />
        </div>
      </label>

      <label className="flex flex-col gap-2">
        <span className="px-1 text-sm font-bold text-[var(--brand)]">
          Instagram <span className="font-semibold text-[#305d70]">(optional)</span>
        </span>
        <div className="flex h-14 items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 focus-within:border-[var(--brand)]">
          <span className="text-base font-bold text-[#6a8696]">@</span>
          <input
            name="instagram"
            defaultValue={instagram ?? ""}
            placeholder="username"
            aria-label="Instagram username"
            className="min-w-0 flex-1 bg-transparent text-base font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
          />
        </div>
      </label>

      <label className="flex flex-col gap-2">
        <span className="px-1 text-sm font-bold text-[var(--brand)]">
          About you <span className="font-semibold text-[#305d70]">(optional)</span>
        </span>
        <textarea
          name="bio"
          rows={3}
          maxLength={300}
          defaultValue={bio ?? ""}
          placeholder="What you study, interests, what you'd like to share…"
          className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-base font-medium text-[var(--brand)] outline-none focus:border-[var(--brand)] placeholder:font-normal placeholder:text-[#6a8696]"
        />
      </label>

      <SubmitButton label={editing ? "Save changes" : "Join Connect"} />
    </form>
  );
}