/**
 * Your story, shared by /about and /resume so the two can't drift apart.
 * Replace every placeholder below. Dates use "MM.YYYY — MM.YYYY" or
 * "MM.YYYY — present".
 *
 * Run /setup (or just ask Claude) to fill this in from your LinkedIn or CV.
 */

export interface Job {
  period: string;
  company: string;
  /** One title line. */
  role: string;
  /** Use when a job carried more than one title; shown as separate lines on
   * /about while /resume keeps the single `role` string. */
  roles?: string[];
  description: string;
  /** Slugs of case studies in content/work to list under this job on /about. */
  workSlugs?: string[];
}

export interface School {
  school: string;
  program: string;
}

export const introParagraphs = [
  "Replace this with two or three short paragraphs. Who you are, what kind of problems you like, and what you are looking for next.",
  "Keep them plain and specific. One concrete detail beats three adjectives.",
];

export const experience: Job[] = [
  {
    period: "01.2024 — present",
    company: "Company name",
    role: "Product Designer",
    description:
      "One or two sentences on what you owned and what changed because of it. Name the product, the team size and one outcome you can stand behind.",
    workSlugs: ["sample-case-study"],
  },
  {
    period: "06.2020 — 12.2023",
    company: "Earlier company",
    role: "Designer",
    description:
      "One or two sentences. Lead with the scope, then the result.",
  },
];

export const education: School[] = [
  { school: "Your school", program: "Your program" },
];

export const skillGroups: { name: string; skills: string[] }[] = [
  { name: "Design", skills: ["Product design", "Interaction design", "Prototyping", "Design systems"] },
  { name: "Craft", skills: ["Research", "Facilitation", "Accessibility"] },
];

export const skills: string[] = skillGroups.flatMap((g) => g.skills);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "05.2026 — present" → "May 2026 – Present". The compact form is used on
 * /about; the resume spells dates out so people and parsers both read them. */
export function formatPeriod(period: string) {
  return period
    .split("—")
    .map((part) => {
      const p = part.trim();
      const m = p.match(/^(\d{2})\.(\d{4})$/);
      if (m) return `${MONTHS[Number(m[1]) - 1]} ${m[2]}`;
      return p.charAt(0).toUpperCase() + p.slice(1);
    })
    .join(" – ");
}
