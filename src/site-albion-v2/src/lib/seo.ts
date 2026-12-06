import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";

/**
 * Where the site is served. The mockup lives on GitHub Pages under a sub-path; for production set
 * SITE_ORIGIN (and SITE_BASE_PATH is empty), and the same values flow into canonical, hreflang and social cards.
 */
const ORIGIN = (process.env.SITE_ORIGIN ?? "https://maxbush.github.io").replace(/\/$/, "");
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const SITE_URL = `${ORIGIN}${BASE}`;
export const metadataBase = new URL(`${SITE_URL}/`);

/** Search engines may index the site only when SITE_INDEXABLE=1 (set it at launch). Until then it is a closed mockup. */
export const INDEXABLE = process.env.SITE_INDEXABLE === "1";

const OG_IMAGE = "/images/og-default.jpg";

/** Section watercolour for social cards, matched by URL segments in both languages. */
const OG_BY_SEGMENT: [RegExp, string][] = [
  [/guardianship|opeka/, "/images/og-guardianship.jpg"],
  [/private-schools|chastnye-shkoly|boarding|day-schools|assessment|akademicheskaya-otsenka|apt|karernoe|career/, "/images/og-schools.jpg"],
  [/university-admissions|postuplenie-v-universitety|oxbridge|ucas|oksbrydzh/, "/images/og-universities.jpg"],
  [/executive|mba|masters|phd|magistratura|doktorantura/, "/images/og-executive.jpg"],
  [/tutors|repetitory/, "/images/og-tutors.jpg"],
  [/summer|letnie/, "/images/og-summer.jpg"],
  [/blog|gidy|resursy|media/, "/images/og-blog.jpg"],
  [/team|komanda/, "/images/og-team.jpg"],
];

export function ogImageForUrl(url: string): string {
  for (const [re, img] of OG_BY_SEGMENT) {
    if (re.test(url)) return img;
  }
  return OG_IMAGE;
}

/** Open Graph and Twitter card fields. They replace (not merge with) the parent's, so every level passes them whole. */
export function social(title: string, description: string, url: string, lang: Locale): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      siteName: "ALBION Oxford",
      locale: lang === "ru" ? "ru_RU" : "en_GB",
      title,
      description,
      url,
      images: [{ url: ogImageForUrl(url), width: 1200, height: 630, alt: "ALBION Oxford" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImageForUrl(url)] },
  };
}

/** Structured data for the home page: who the company is and how to reach it (all facts from the contacts page). */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "EducationalOrganization"],
    "@id": `${SITE_URL}/#organization`,
    name: "ALBION",
    alternateName: "ALBION Oxford",
    legalName: "ALBION CONSULT LIMITED",
    identifier: { "@type": "PropertyValue", propertyID: "UK Companies House", value: "11787216" },
    url: `${SITE_URL}/`,
    foundingDate: "2019",
    email: "info@albionconsult.co.uk",
    telephone: "+44 1865 236391",
    address: {
      "@type": "PostalAddress",
      streetAddress: "New Barclay House, 234 Botley Road",
      addressLocality: "Oxford",
      postalCode: "OX2 0HP",
      addressCountry: "GB",
    },
    sameAs: [
      "https://find-and-update.company-information.service.gov.uk/company/11787216",
      "https://www.google.com/maps?cid=962086464612808454",
      "https://www.trustpilot.com/review/albion-consult.com",
      "https://www.instagram.com/albionconsult/",
      "https://www.youtube.com/@ALBION_consult",
      "https://www.facebook.com/albionconsult",
      "https://www.linkedin.com/company/albionconsult",
      "https://t.me/albionedu",
    ],
  };
}

/** Home page JSON-LD graph: Organization + WebPage + ProfessionalService (local entity). */
export function homeJsonLdGraph(lang: "en" | "ru") {
  const org = organizationJsonLd();
  const isRu = lang === "ru";
  const homeUrl = `${SITE_URL}${isRu ? "/ru/" : "/"}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#local`,
        name: "ALBION Oxford",
        url: homeUrl,
        email: "info@albionconsult.co.uk",
        telephone: "+44 1865 236391",
        priceRange: "££",
        address: org.address,
        sameAs: org.sameAs,
      },
      {
        "@type": "WebPage",
        "@id": homeUrl,
        url: homeUrl,
        name: isRu
          ? "ALBION — образовательный консалтинг в Оксфорде"
          : "ALBION — British education consultancy in Oxford",
        inLanguage: isRu ? "ru" : "en-GB",
        isPartOf: { "@type": "WebSite", url: `${SITE_URL}/`, name: "ALBION" },
        about: { "@id": `${SITE_URL}/#local` },
      },
    ],
  };
}
