"use client";

import Link from "next/link";
import { ContactClient } from "./contact-client";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { PageHeader } from "@/components/ui/page-header";
import { site } from "@/site.config";

interface ContactPageClientProps {
  turnstileSiteKey: string;
  formEnabled: boolean;
}

export function ContactPageClient({ turnstileSiteKey, formEnabled }: ContactPageClientProps) {
  return (
    <PageTransition>
      <article style={{ paddingBottom: "80px" }}>
        <PageHeader title={site.contact.heading}>
          <p
            style={{
              fontSize: "var(--text-lead)",
              lineHeight: 1.55,
              color: "var(--text-secondary)",
              maxWidth: "560px",
              margin: 0,
            }}
          >
            {site.contact.intro}
            {site.links[0] && (
              <>
                {" "}
                You can also find me on{" "}
                <Link
                  href={site.links[0].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--accent-text)" }}
                  className="link-underline"
                >
                  {site.links[0].label}
                  <span className="sr-only"> (opens in new tab)</span>
                </Link>
                .
              </>
            )}
          </p>
        </PageHeader>

        {/* Form */}
        <section style={{ padding: "16px 0 32px" }}>
          <div className="container-column">
            <ScrollReveal>
              {formEnabled ? (
                <ContactClient turnstileSiteKey={turnstileSiteKey} />
              ) : (
                <div className="contact-plate" role="status">
                  <p style={{ fontFamily: "var(--font-heading)", fontSize: "var(--text-subhead)", fontWeight: 500, color: "var(--text-primary)", margin: "0 0 8px" }}>
                    The contact form isn&rsquo;t switched on yet.
                  </p>
                  <p style={{ fontSize: "var(--text-small)", color: "var(--text-secondary)", margin: 0 }}>
                    {site.links[0]
                      ? `For now, reach out on ${site.links[0].label} using the link above.`
                      : "Please check back soon."}
                  </p>
                </div>
              )}
            </ScrollReveal>
          </div>
        </section>
      </article>
    </PageTransition>
  );
}
