/**
 * Your site, in plain words. Edit the values on the right of each colon; leave
 * the names on the left alone. Everything is optional to polish later: the
 * starter works as-is with these placeholders.
 *
 * Run /setup in Claude Code and it will fill this in for you.
 */
export const site = {
  /** Shown in the header, footer, page titles and share cards. */
  name: "Your Name",
  /** One short line: what you do. */
  role: "Product designer",
  /** Your live address. Also set NEXT_PUBLIC_SITE_URL in Vercel. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-site.example.com",
  /** Under 160 characters. Search results and link previews use it. */
  description:
    "Your Name is a product designer. Case studies, prototypes and writing.",
  location: "Your city",

  /** Home page hero. */
  hero: {
    tagline: "A short line about how you work.",
    bio: "Two sentences on who you are and what you care about.",
  },

  /** Home page About preview: one short statement and one paragraph. */
  about: {
    statement: "A sentence about what you make, and what makes it worth using.",
    lead: "A short paragraph. What you do, who you do it with, and what you are looking for.",
  },

  /** Footer and contact page links. Delete any you don't want. */
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-handle" },
    { label: "GitHub", href: "https://github.com/your-handle" },
  ],

  /** Turn pages on or off. */
  sections: {
    /** The Writing page and posts on the home page. */
    posts: true,
    /** /resume and the PDF script (npm run resume:pdf). */
    resume: false,
  },

  /** The contact page. The form itself is set up with /contact-setup. */
  contact: {
    heading: "Say hello",
    intro: "Tell me what you are working on, or just say hi.",
  },
} as const;

export type Site = typeof site;
