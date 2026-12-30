"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Search bar ya Home. Ukiandika na Enter, inakupeleka Academics na matokeo.
export default function HomeSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = q.trim();
        router.push(t ? `/academics?q=${encodeURIComponent(t)}` : "/academics");
      }}
      className="mt-[18px] flex h-[52px] items-center gap-[10px] rounded-[15px] bg-white px-[15px]"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#6a8696"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4-4" />
      </svg>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search notes, past papers…"
        aria-label="Search"
        className="flex-1 bg-transparent text-[15px] font-medium text-[var(--brand)] outline-none placeholder:text-[#6a8696]"
      />
    </form>
  );
}