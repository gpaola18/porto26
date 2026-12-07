"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiArrowLeftSLine } from "@remixicon/react";
import { ThemeToggle } from "./ThemeToggle";
import { site } from "@/site.config";

const navItems = [
  { href: "/work", label: "Work" },
  ...(site.sections.posts ? [{ href: "/posts", label: "Writing" }] : []),
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const isWorkDetail = pathname.startsWith("/work/") && pathname !== "/work/";
  const isPostDetail = pathname.startsWith("/posts/") && pathname !== "/posts/";

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="unified-bar-shell">
      <header className="unified-bar">
        {/* The name, replaced by a back link on detail pages. */}
        {isWorkDetail || isPostDetail ? (
          <Link
            href={isWorkDetail ? "/work" : "/posts"}
            className="nav-mark nav-mark-back"
            aria-label={isWorkDetail ? "Back to Work" : "Back to Writing"}
          >
            <span className="nav-mark-glyph" aria-hidden="true">
              <RiArrowLeftSLine size={18} />
            </span>
            <span className="nav-mark-name">
              {isWorkDetail ? "Work" : "Writing"}
            </span>
          </Link>
        ) : (
          <Link href="/" className="nav-mark" aria-label={`${site.name}, home`}>
            <span className="nav-mark-name">{site.name}</span>
          </Link>
        )}

        <nav className="nav-primary" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${isActive(item.href) ? " is-active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <ThemeToggle />
      </header>
    </div>
  );
}
