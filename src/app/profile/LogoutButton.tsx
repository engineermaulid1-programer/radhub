"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Kitufe cha Log out + confirm sheet (kama TU Chat). `action` ni server action
// inayofuta session; inaitwa tu mtu akibonyeza "Log out" kwenye sheet.
export default function LogoutButton({
  action,
}: {
  action: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Safu ya Log out kwenye profile */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[#fbe9e7] text-[#C0392B]">
          <Icon name="arrow" size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block text-[15px] text-[#C0392B]">Log out</strong>
          <span className="text-[12.5px] font-semibold text-[#305d70]">
            Your account stays safe. Log in again any time.
          </span>
        </span>
      </button>

      {/* Confirm sheet */}
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          {/* Giza la nyuma */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[var(--brand)]/40"
          />
          {/* Sheti */}
          <div className="relative z-10 w-full max-w-md rounded-t-[28px] bg-white p-6 pb-8 sm:mx-4 sm:rounded-3xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fbe9e7] text-[#C0392B]">
              <Icon name="lock" size={26} />
            </span>
            <h2 className="mt-4 text-center text-xl font-bold text-[var(--brand)]">
              Log out?
            </h2>
            <p className="mt-1.5 text-center text-sm font-semibold text-[#305d70]">
              You will need your email and password to log in again.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <form action={action}>
                <button
                  type="submit"
                  className="flex h-13 w-full items-center justify-center rounded-2xl bg-[#C0392B] text-base font-bold text-white"
                >
                  Log out
                </button>
              </form>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-13 w-full items-center justify-center rounded-2xl border border-[var(--line)] bg-white text-base font-bold text-[var(--brand)]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}