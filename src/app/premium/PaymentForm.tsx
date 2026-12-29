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

export default function PaymentForm({
  defaultPhone,
}: {
  defaultPhone?: string;
}) {
  const [sel, setSel] = useState("mpesa");
  const current = methods.find((m) => m.id === sel) ?? methods[0];

  return (
    <form action={startPaymentAction} className="mt-4 flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {methods.map((m) => {
          const on = m.id === sel;
          return (
            <label
              key={m.id}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
                on
                  ? "border-[var(--brand)] bg-[var(--soft)] ring-1 ring-[var(--brand)]"
                  : "border-[var(--line)] bg-white"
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
                className="h-14 w-full rounded-lg border border-[var(--line)] bg-white bg-contain bg-center bg-no-repeat p-2"
                style={{ backgroundImage: `url(${m.logo})` }}
              />
              <span className="text-xs font-bold text-[var(--brand)]">
                {m.name}
              </span>
            </label>
          );
        })}
      </div>

      <label className="flex flex-col gap-1 text-xs font-bold text-[var(--brand)]">
        Enter your {current.name} number
        <input
          name="phone"
          inputMode="tel"
          placeholder="07XX XXX XXX"
          defaultValue={defaultPhone}
          className="h-12 rounded-xl border border-[var(--line)] bg-white px-3.5 text-base font-normal text-[var(--brand)] outline-none focus:border-[var(--brand)]"
        />
      </label>

      <button
        type="submit"
        className="h-12 rounded-xl bg-[var(--brand)] text-sm font-bold text-white"
      >
        Pay {PRICE}
      </button>
    </form>
  );
}