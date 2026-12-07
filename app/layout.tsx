import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { JsonLd } from "@/components/seo/json-ld";
import { siteJsonLd } from "@/lib/seo";
import { site } from "@/site.config";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${site.name} · ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  metadataBase: new URL(site.url),
  openGraph: { type: "website", locale: "en_US", siteName: site.name },
  twitter: { card: "summary_large_image" },
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/rss.xml" },
  },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Kept in sync with the applied .dark class by the script below and by
            ThemeToggle, since a visitor's manual pick can override the OS. */}
        <meta name="theme-color" id="theme-color-meta" content="#ffffff" />
        {/* Follows the OS (prefers-color-scheme) unless the visitor has picked a
            mode with the toggle; that pick is stored in localStorage. Runs
            before first paint, so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")d=t==="dark"}catch(e){}document.documentElement.classList.toggle("dark",d);var m=document.getElementById("theme-color-meta");if(m)m.setAttribute("content",getComputedStyle(document.documentElement).getPropertyValue("--bg-primary").trim()||(d?"#0a0a0a":"#ffffff"));var r=document.documentElement;r.classList.add("js");setTimeout(function(){if(!r.classList.contains("reveal-live"))r.classList.remove("js")},3e3)})()`,
          }}
        />
        {/* Scroll-reveal runtime. A plain deferred script rather than
            next/script so it runs before hydration. The `js` class above gates
            all hiding CSS, and drops after 3s if this never sets `reveal-live`. */}
        <script src="/reveal.js?v=1" defer />
        <JsonLd data={siteJsonLd} />
      </head>
      <body className="flex min-h-svh flex-col">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
