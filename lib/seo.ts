import type { Metadata } from "next";
import { site } from "@/site.config";

export const SITE_URL = site.url;
export const SITE_NAME = site.name;

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * The openGraph object for a page. Next replaces the layout's openGraph
 * wholesale when a page sets its own (it does not deep-merge), so every page
 * restates siteName, locale and type here, and adds the page's own `url`,
 * which the layout can't know.
 */
export function pageOpenGraph(
  path: string,
  extra: NonNullable<Metadata["openGraph"]> = {}
): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: path,
    ...extra,
  } as NonNullable<Metadata["openGraph"]>;
}

/** Site-wide structured data: one Person and one WebSite, linked by @id so
 * page-level entities (articles, case studies) can point at them. */
export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL,
      jobTitle: site.role,
      description: site.description,
      sameAs: site.links.map((l) => l.href),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": PERSON_ID },
      inLanguage: "en-US",
    },
  ],
};

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

export function blogPostingJsonLd(p: {
  slug: string;
  title: string;
  description: string;
  published: string;
  image?: string;
}) {
  const url = `${SITE_URL}/posts/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    headline: p.title,
    description: p.description,
    url,
    mainEntityOfPage: url,
    datePublished: p.published,
    dateModified: p.published,
    image: `${url}/opengraph-image`,
    inLanguage: "en-US",
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function caseStudyJsonLd(p: {
  slug: string;
  title: string;
  description: string;
  date: string;
  company?: string;
  role?: string;
  tags?: string[];
}) {
  const url = `${SITE_URL}/work/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: p.title,
    headline: p.title,
    description: p.description,
    url,
    mainEntityOfPage: url,
    datePublished: p.date,
    image: `${url}/opengraph-image`,
    inLanguage: "en-US",
    creator: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
    ...(p.company ? { sourceOrganization: { "@type": "Organization", name: p.company } } : {}),
    ...(p.role ? { abstract: `Role: ${p.role}` } : {}),
    ...(p.tags && p.tags.length ? { keywords: p.tags.join(", ") } : {}),
  };
}
