"use client";

import { RiPrinterLine } from "@remixicon/react";
import { formatPeriod, type Job, type School } from "@/content/profile";
import { site } from "@/site.config";

export interface ResumeWork {
  href: string;
  title: string;
  company?: string;
  year?: string;
  description: string;
}

interface ResumeClientProps {
  name: string;
  title: string;
  portfolioUrl: string;
  summary: string;
  experience: Job[];
  work: ResumeWork[];
  skills: string[];
  education: School[];
}

/**
 * Print-ready resume. One linear reading order (header, summary, experience,
 * skills, then a deliberate second page of selected work and education) in a single column, so the PDF reads the same top to bottom
 * for a person and for a text extractor. Real headings and lists, real text,
 * no icons that leak into extraction.
 *
 * Generated with `npm run resume:pdf`; the committed PDF does not update
 * itself, so regenerate it after any change here or in content/profile.ts.
 */
export function ResumeClient({
  name,
  title,
  portfolioUrl,
  summary,
  experience,
  work,
  skills,
  education,
}: ResumeClientProps) {
  return (
    <article className="resume-print-page">
      <div className="container-column">
        {/* Screen-only hint + print action — hidden in the printed output itself */}
        <div className="resume-print-hint">
          <p>Print (⌘/Ctrl P) → Save as PDF</p>
          <button
            type="button"
            onClick={() => window.print()}
            className="pill-btn pill-btn-primary"
          >
            Print <RiPrinterLine size={14} aria-hidden="true" />
          </button>
        </div>

        <header className="resume-header">
          <div className="resume-header-text">
            <h1 className="resume-name">{name}</h1>
            <p className="resume-title">{title}</p>
            <p className="resume-contact">
              <a href={`https://${portfolioUrl}`}>{portfolioUrl}</a>
              {site.links[0] && (
                <>
                  <span aria-hidden="true"> · </span>
                  <a href={site.links[0].href}>{site.links[0].href.replace(/^https?:\/\/(www\.)?/, "")}</a>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span>{site.location}</span>
            </p>
          </div>
        </header>

        <section className="resume-section" aria-labelledby="resume-summary">
          <h2 id="resume-summary" className="resume-h2">
            Summary
          </h2>
          <p className="resume-summary">{summary}</p>
        </section>

        <section className="resume-section" aria-labelledby="resume-experience">
          <h2 id="resume-experience" className="resume-h2">
            Experience
          </h2>
          {experience.map((job) => (
            <article
              key={`${job.company}-${job.period}`}
              className="resume-job"
            >
              <div className="resume-job-head">
                <h3 className="resume-job-role">
                  {job.role}
                  <span className="resume-job-company">, {job.company}</span>
                </h3>
                <p className="resume-job-period">{formatPeriod(job.period)}</p>
              </div>
              <p className="resume-job-desc">{job.description}</p>
            </article>
          ))}
        </section>

        <section className="resume-section" aria-labelledby="resume-skills">
          <h2 id="resume-skills" className="resume-h2">
            Skills
          </h2>
          <ul className="resume-skills-list">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </section>

        {/* Page two starts here in print: a deliberate break, not an overflow. */}
        <div className="resume-page-two">
          {work.length > 0 && (
            <section className="resume-section" aria-labelledby="resume-work">
              <h2 id="resume-work" className="resume-h2">
                Selected work
              </h2>
              <ul className="resume-work-list">
                {work.map((w) => (
                  <li key={w.href} className="resume-work-item">
                    <div className="resume-work-head">
                      <h3 className="resume-work-title">
                        <a href={`https://${portfolioUrl}${w.href}`}>
                          {w.title}
                        </a>
                      </h3>
                      <p className="resume-work-meta">
                        {[w.company, w.year].filter(Boolean).join(", ")}
                      </p>
                    </div>
                    <p className="resume-work-desc">{w.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="resume-section" aria-labelledby="resume-education">
            <h2 id="resume-education" className="resume-h2">
              Education
            </h2>
            {education.map((e) => (
              <div key={e.school}>
                <p className="resume-edu-degree">{e.program}</p>
                <p className="resume-edu-school">{e.school}</p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
}
