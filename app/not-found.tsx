import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Page not found",
  alternates: {},
};

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="main-content" className="flex-1 relative z-10">
    <article style={{ paddingBottom: "80px" }}>
      <section style={{ padding: "96px 0" }}>
        <div className="container-column">
          <p className="section-label" style={{ color: "var(--accent-text)", marginBottom: "16px" }}>
            404
          </p>
          <h1
            className="font-display"
            style={{
              fontSize: "var(--text-title)",
              fontWeight: "var(--display-weight)",
              lineHeight: 1.1,
              letterSpacing: "-0.01em",
              color: "var(--text-primary)",
              margin: "0 0 16px",
            }}
          >
            Page not found
          </h1>
          <p
            style={{
              fontSize: "var(--text-lead)",
              lineHeight: 1.55,
              color: "var(--text-secondary)",
              maxWidth: "560px",
              margin: "0 0 32px",
            }}
          >
            Whatever you were looking for isn&rsquo;t here. It may have moved, or the link might be off.
          </p>
          <Link href="/" className="inline-flex items-center gap-1 link-underline" style={{ color: "var(--accent-text)" }}>
            Back to the homepage
          </Link>
        </div>
      </section>
    </article>
    </main>
    <Footer />
    </>
  );
}
