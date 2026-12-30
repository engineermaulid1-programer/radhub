"use client";

import { useState } from "react";
import { startPaymentAction } from "./actions";

const PRICE = "TZS 2,000";

// Njia za malipo (logo ziko public/).
const methods = [
  { id: "mpesa", name: "M-Pesa", logo: "/mpesa.jpg" },
  { id: "airtel", name: "Airtel Money", logo: "/airtel.jpg" },
  { id: "mixx", name: "Mixx by Yas", logo: "/mixx.jpg" },
  { id: "halopesa", name: "HaloPesa", logo: "/halopesa.jpg" },
];

// Namba sahihi: 07XXXXXXXX au 06XXXXXXXX (baada ya kusafisha nafasi na +255).
function isValidPhone(input: string): boolean {
  const digits = input.replace(/[\s-]/g, "").replace(/^\+?255/, "0");
  return /^0[67]\d{8}$/.test(digits);
}

export default function PaymentForm({
  defaultPhone,
}: {
  defaultPhone?: string;
}) {
  const [sel, setSel] = useState("mpesa");
  const [phone, setPhone] = useState(defaultPhone ?? "");
  const current = methods.find((m) => m.id === sel) ?? methods[0];
  const valid = isValidPhone(phone);

  return (
    <form action={startPaymentAction}>
      <p className="px-1 text-xs font-bold uppercase tracking-[0.07em] text-[#305d70]">
        Choose method of payment
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {methods.map((m) => {
          const on = m.id === sel;
          return (
            <label
              key={m.id}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border bg-white p-3 text-center transition ${
                on
                  ? "border-[var(--brand)] ring-2 ring-[var(--brand)]"
                  : "border-[var(--line)]"
              }`}
            >
              <input
                type="radio"
                name="method"
                value={m.id}
                checked={on}
                onChange={() => setSel(m.id)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="h-14 w-full bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${m.logo})` }}
              />
              <span className="text-xs font-bold text-[var(--brand)]">
                {m.name}
              </span>
            </label>
          );
        })}
      </div>

      <label className="mt-5 flex flex-col gap-2 text-lg font-bold text-[var(--brand)]">
        Enter your {current.name} number
        <input
          name="phone"
          inputMode="tel"
          placeholder="07XX XXX XXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={`h-14 rounded-2xl border bg-white px-4 text-base font-normal text-[var(--brand)] outline-none transition focus:border-[var(--brand)] ${
            valid ? "border-[var(--brand)]" : "border-[var(--line)]"
          }`}
        />
      </label>

      {/* Pay bar inayonata chini */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--line)] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#305d70]">1 month</p>
            <p className="text-lg font-bold text-[var(--brand)]">{PRICE}</p>
          </div>
          <button
            type="submit"
            disabled={!valid}
            className={`ml-auto flex h-13 flex-1 items-center justify-center rounded-2xl text-base font-bold transition ${
              valid
                ? "bg-[var(--brand)] text-white"
                : "cursor-not-allowed bg-[var(--soft)] text-[#305d70]"
            }`}
          >
            Pay now
          </button>
        </div>
      </div>
    </form>
  );
}