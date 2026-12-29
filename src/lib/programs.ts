// Mfumo wa RADHUB: level mbili (Certificate imeondolewa Tanzania),
// na miaka ya kila level. Badilisha hapa tu ikibidi.
export const levels = ["Diploma", "Degree"] as const;
export type Level = (typeof levels)[number];

// Miaka ya kila level. Diploma = 3, Degree = 4.
export const programYears: Record<string, string[]> = {
  Diploma: ["Year 1", "Year 2", "Year 3"],
  Degree: ["Year 1", "Year 2", "Year 3", "Year 4"],
};

// Miaka yote (kwa fomu za admin na setup).
export const allYears = ["Year 1", "Year 2", "Year 3", "Year 4"];

// NTA level kwa kila mwaka wa Diploma (Degree haina).
export function ntaLevel(level: string, year: string): string | null {
  if (level !== "Diploma") return null;
  const map: Record<string, string> = {
    "Year 1": "NTA Level 4",
    "Year 2": "NTA Level 5",
    "Year 3": "NTA Level 6",
  };
  return map[year] ?? null;
}

// Je, hili ni jina sahihi la level?
export function isLevel(value: string): boolean {
  return (levels as readonly string[]).includes(value);
}

// Level ya kuanzia: inayotakiwa (?level=), au ya mtumiaji, vinginevyo Diploma.
export function pickLevel(wanted: string, userLevel?: string | null): string {
  if (isLevel(wanted)) return wanted;
  if (userLevel && isLevel(userLevel)) return userLevel;
  return levels[0];
}

// Mwaka wa kuanzia: unaotakiwa (?year=) ukiwa sahihi kwa level hiyo,
// au wa mtumiaji ukifaa, vinginevyo mwaka wa kwanza wa level hiyo.
export function pickYear(
  level: string,
  wanted: string,
  userYear?: string | null,
): string {
  const years = programYears[level] ?? allYears;
  if (years.includes(wanted)) return wanted;
  if (userYear && years.includes(userYear)) return userYear;
  return years[0];
}