import type { IconName } from "@/components/ui/Icon";

export type Feature = {
  slug: string;
  name: string;
  description: string;
  href: string;
  icon: IconName;
  comingSoon: boolean;
};

// Huduma zote za RADHUB. Huduma ikiwa tayari: badilisha href yake
// na uweke comingSoon: false. Hakuna kingine cha kugusa.
export const features: Feature[] = [
  {
    slug: "academics",
    name: "Academics",
    description: "Notes for every radiography subject",
    href: "/soon?name=academics",
    icon: "book",
    comingSoon: true,
  },
  {
    slug: "past-papers",
    name: "Past papers",
    description: "National and college exam papers",
    href: "/soon?name=past-papers",
    icon: "paper",
    comingSoon: true,
  },
  {
    slug: "equipment",
    name: "Equipment",
    description: "Learn the machines, shop study tools",
    href: "/soon?name=equipment",
    icon: "scan",
    comingSoon: true,
  },
  {
    slug: "opportunities",
    name: "Opportunities",
    description: "Internships, jobs and workshops",
    href: "/soon?name=opportunities",
    icon: "briefcase",
    comingSoon: true,
  },
];