import Link from "next/link";
import { RiArrowRightUpLine } from "@remixicon/react";
import { site } from "@/site.config";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{ padding: "24px 0 40px", marginTop: "120px" }}>
      <div
        className="container-column"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
          fontSize: "var(--text-caption)",
        }}
      >
        <span style={{ color: "var(--text-secondary)" }}>
          © {year} {site.name}
        </span>

        <nav aria-label="Footer" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {site.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--text-secondary)" }}
              className="footer-link link-underline"
            >
              {link.label} <RiArrowRightUpLine size={12} aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
