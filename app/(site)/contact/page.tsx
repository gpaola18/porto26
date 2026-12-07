import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/seo";
import { contactStatus } from "@/lib/contact";
import { site } from "@/site.config";
import { ContactPageClient } from "./contact-page-client";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name}.`,
  alternates: {
    canonical: "/contact",
    types: { "application/rss+xml": "/rss.xml" },
  },
  openGraph: pageOpenGraph("/contact"),
};

export default function ContactPage() {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
  // In production the form only shows when it can really deliver. Locally it
  // always shows (submissions are logged instead of sent).
  const formEnabled =
    process.env.NODE_ENV !== "production" || contactStatus().ready;

  return (
    <ContactPageClient turnstileSiteKey={turnstileSiteKey} formEnabled={formEnabled} />
  );
}
