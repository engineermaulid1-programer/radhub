// ✅ RADHUB payment poller — src/app/premium/PaymentPending.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkPaymentAction } from "./actions";

// Baada ya kusukuma USSD, hukagua hali kila sekunde 4. Ikikamilika,
// inapeleka mtu kwenye /premium (sasa ataonekana Premium). Ikishindwa,
// inaonyesha ujumbe wa kujaribu tena.
export default function PaymentPending({ reference }: { reference: string }) {
  const [state, setState] = useState<"pending" | "failed">("pending");
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      const s = await checkPaymentAction(reference);
      if (!alive) return;
      if (s === "completed") {
        router.refresh();
        return;
      }
      if (s === "failed") {
        setState("failed");
        return;
      }
      if (tries < 45) setTimeout(tick, 4000); // jaribu ~3 dakika
    };
    const id = setTimeout(tick, 4000);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [reference, router]);

  if (state === "failed") {
    return (
      <div className="mb-4 rounded-2xl bg-[#fbe9e7] px-4 py-3">
        <p className="text-sm font-bold text-[#C0392B]">
          Payment was not completed.
        </p>
        <p className="mt-1 text-[13px] font-semibold text-[#305d70]">
          The prompt was cancelled or timed out. Check your number and try
          again below.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3">
      <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-[var(--brand)] border-t-transparent" />
      <div className="min-w-0">
        <p className="text-sm font-bold text-[var(--brand)]">
          Waiting for your approval…
        </p>
        <p className="text-[13px] font-semibold text-[var(--brand)]">
          Enter your mobile-money PIN on the prompt. Premium unlocks
          automatically.
        </p>
      </div>
    </div>
  );
}