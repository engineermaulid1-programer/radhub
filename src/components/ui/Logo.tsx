// Logo ya RADHUB: kofia ya mahafali + neno RADHUB.
// Inatumika kila mahali; ukibadilisha hapa, app nzima inafuata.
// Kofia inachukua rangi ya maandishi yaliyoizunguka (nyeupe au teal).
export default function Logo({ large = false }: { large?: boolean }) {
  const size = large ? 38 : 32;

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M16 6 30 12 16 18 2 12z" fill="currentColor" />
        <path
          d="M8 16v5.5c4.6 3.4 11.4 3.4 16 0V16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M29 12.5V20"
          stroke="var(--accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="29" cy="21.5" r="2.2" fill="var(--accent)" />
      </svg>
      <span
        className={`font-serif font-bold leading-none ${
          large ? "text-2xl" : "text-xl"
        }`}
      >
        RADHUB
      </span>
    </span>
  );
}