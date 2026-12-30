"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Search bar ya Home: kisanduku cheupe chenye kitufe cha mshale (teal).
export default function HomeSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();

  function go() {
    const t = q.trim();
    router.push(t ? `/academics?q=${encodeURIComponent(t)}` : "/academics");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
      className="mt-[18px] flex h-[54px] items-center gap-[10px] rounded-[16px] bg-white pl-[15px] pr-[7px]"
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#6a8696" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4-4" />
      </svg>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search notes, past papers…"
        aria-label="Search"
        className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[var(--brand)] outline-none placeholder:font-normal placeholder:text-[#6a8696]"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[var(--brand)] text-white"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </form>
  );
}