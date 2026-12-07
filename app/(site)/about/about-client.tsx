"use client";

import Link from "next/link";
import { RiDownloadLine } from "@remixicon/react";
import { SectionLabel } from "@/components/ui/section-label";
import { SkillsTable } from "@/components/ui/skills-table";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { formatPeriod, introParagraphs, education } from "@/content/profile";
import { site } from "@/site.config";

interface Job {
  period: string;
  company: string;
  role: string;
  roles?: string[];
  description: string;
  work: { href: string; title: string }[];
}

interface AboutClientProps {
  experience: Job[];
  skillGroups: { name: string; skills: string[] }[];
}

/** Date gutter text, with a trailing "present" set apart from the digits. */
function PeriodText({ value }: { value: string }) {
  const m = value.match(/^(.*?)(present)$/i);
  if (!m) return <>{value}</>;
  return (
    <>
      {m[1]}
      <span className="period-now">{m[2]}</span>
    </>
  );
}

export function AboutClient({ experience, skillGroups }: AboutClientProps) {
  return (
    <PageTransition>
      <article style={{ paddingBottom: "80px" }}>
        {/* Header */}
        <section style={{ padding: "64px 0 24px" }}>
          <div className="container-column">
            <div className="about-intro-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <ScrollReveal delay={0.05}>
                  <h1
                    className="font-display"
                    style={{
                      fontSize: "var(--text-title)",
                      fontWeight: "var(--display-weight)",
                      lineHeight: 1.1,
                      letterSpacing: "-0.01em",
                      color: "var(--text-primary)",
                      margin: "0 0 32px",
                    }}
                  >
                    About
                  </h1>
                </ScrollReveal>

                <ScrollReveal delay={0.1}>
                  {/* Intro paragraphs come from content/profile.ts (shared with /resume) */}
                  <div
                    style={{
                      fontSize: "var(--text-lead)",
                      lineHeight: 1.55,
                      color: "var(--text-secondary)",
                      maxWidth: "640px",
                    }}
                  >
                    {introParagraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        style={{ marginBottom: "1.25em", maxWidth: "none" }}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* Experience */}
        <section style={{ padding: "48px 0 32px" }}>
          <div className="container-column">
            <ScrollReveal>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                <SectionLabel>Experience</SectionLabel>
                {/* Uses the shared tertiary pill (transparent, tinted on
                    hover) rather than one-off styles — see .pill-btn-tertiary
                    in globals.css. */}
{site.sections.resume && (
                <a
                  href="/files/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn pill-btn-tertiary"
                >
                  Download <RiDownloadLine size={12} aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                )}
              </div>
            </ScrollReveal>

            <div style={{ marginTop: "16px" }}>
              {experience.map((job, idx) => (
                <ScrollReveal key={`${job.company}-${job.period}`} delay={idx * 0.05}>
                  {/* No dividers — a hairline under every entry, on top of
                      the section-heading's own rule right above the list,
                      read as more rule than content (same fix as the
                      register rows and the resume's skills list). Spacing
                      alone carries the separation now. */}
                  <article
                    style={{
                      paddingTop: idx === 0 ? "20px" : "28px",
                      paddingBottom: "28px",
                      display: "grid",
                      gridTemplateColumns: "180px 1fr",
                      gap: "24px",
                    }}
                    className="experience-row"
                  >
                    <div>
                      <p
                        style={{
                          fontFamily: "var(--font-label)",
                          fontStretch: "var(--label-stretch)",
                          fontWeight: "var(--label-weight)",
                          fontSize: "var(--text-caption)",
                          letterSpacing: "var(--label-tracking)",
                          textTransform: "uppercase",
                          color: "var(--text-tertiary)",
                          margin: 0,
                        }}
                      >
                        {/* The compact mono form reads as digits and a dash to a
                            screen reader; give it the spelled-out date instead. */}
                        <span aria-hidden="true">
                          <PeriodText value={job.period} />
                        </span>
                        <span className="sr-only">{formatPeriod(job.period)}</span>
                      </p>
                      {/* Regular type, not mono — company/institution names
                          read as prose (proper nouns, sometimes a full
                          phrase like "Company (acquired by Other)"), and the
                          tracked uppercase treatment was fighting that. The
                          period above stays mono; it's the one true label
                          here (a date, ≤3 tokens). --text-small, matching the
                          description text exactly — at --text-caption it sat
                          one step smaller and read as an afterthought next
                          to it, an artifact of the mono size it used to
                          render at rather than a deliberate choice. */}
                      <p
                        style={{
                          fontSize: "var(--text-body)",
                          fontWeight: 700,
                          color: "var(--accent-text)",
                          marginTop: "8px",
                          marginBottom: 0,
                        }}
                      >
                        {job.company}
                      </p>
                    </div>
                    <div>
                      {(job.roles ?? [job.role]).map((r, i, all) => (
                        <h3
                          key={r}
                          style={{
                            fontFamily: "var(--font-heading)",
                            fontSize: "var(--text-lead)",
                            fontWeight: 600,
                            color: "var(--text-primary)",
                            margin: i === all.length - 1 ? "0 0 10px" : "0 0 2px",
                          }}
                        >
                          {r}
                        </h3>
                      ))}
                      <p
                        style={{
                          fontSize: "var(--text-small)",
                          lineHeight: 1.5,
                          color: "var(--text-secondary)",
                          margin: 0,
                          maxWidth: "none",
                        }}
                      >
                        {job.description}
                      </p>
                      {job.work.length > 0 && (
                        <p className="experience-work">
                          <span className="experience-work-key">Work</span>
                          {job.work.map((w) => (
                            <Link
                              key={w.href}
                              href={w.href}
                              className="link-underline"
                            >
                              {w.title}
                            </Link>
                          ))}
                        </p>
                      )}
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Education */}
        <section style={{ padding: "48px 0 32px" }}>
          <div className="container-column">
            <ScrollReveal>
              <SectionLabel>Education</SectionLabel>
            </ScrollReveal>

            <ScrollReveal delay={0.05}>
              {/* Same fix as Experience above — the section-heading rule
                  already separates this from "Education"; a border-top and
                  -bottom here was two more dividers doing the same job. */}
              <div style={{ marginTop: "16px" }}>
                {education.map((e) => (
                  <div
                    key={e.school}
                    style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: "24px", marginBottom: "16px" }}
                    className="experience-row"
                  >
                    <p style={{ fontSize: "var(--text-body)", fontWeight: 700, color: "var(--accent-text)", margin: 0 }}>
                      {e.school}
                    </p>
                    <h3
                      style={{
                        fontFamily: "var(--font-heading)",
                        fontSize: "var(--text-lead)",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        margin: "0 0 4px",
                      }}
                    >
                      {e.program}
                    </h3>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Skills */}
        <section style={{ padding: "48px 0 32px" }}>
          <div className="container-column">
            <ScrollReveal>
              <SectionLabel>Skills</SectionLabel>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div style={{ marginTop: "16px" }}>
                <SkillsTable groups={skillGroups} />
              </div>
            </ScrollReveal>
          </div>
        </section>
      </article>
    </PageTransition>
  );
}
