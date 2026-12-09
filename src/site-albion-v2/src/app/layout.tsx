import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";
import DevPublishBar from "@/components/layout/DevPublishBar";
import RevealObserver from "@/components/layout/RevealObserver";
import { getDictionary } from "@/lib/i18n";
import { INDEXABLE, metadataBase, social } from "@/lib/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "500"],
  style: ["normal"],
  variable: "--font-cormorant",
  display: "swap",
});

const cormorantItalic = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["300"],
  style: ["italic"],
  variable: "--font-cormorant-italic",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter-tight",
  display: "swap",
});

// Preview builds (tutor cards shown with test data) are labelled and kept out of search engines.
const PREVIEW = process.env.NEXT_PUBLIC_TUTORS_PREVIEW === "1";
const RU_ONLY = process.env.NEXT_PUBLIC_RU_ONLY === "1";
const FALLBACK_LOCALE = RU_ONLY ? "ru" : "en";
const fallbackMeta = getDictionary(FALLBACK_LOCALE).meta;

const DEFAULT_TITLE = RU_ONLY ? fallbackMeta.title : "ALBION — independent education consultancy in Oxford";
const DEFAULT_DESCRIPTION = RU_ONLY
  ? fallbackMeta.description
  : "ALBION walks international families along the whole British route: school preparation, the British school, GCSE, A-Level or IB, university, master's and MBA.";

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: DEFAULT_TITLE,
    template: "%s — ALBION",
  },
  description: DEFAULT_DESCRIPTION,
  ...social(DEFAULT_TITLE, DEFAULT_DESCRIPTION, FALLBACK_LOCALE === "ru" ? "/ru/" : "/", FALLBACK_LOCALE),
  verification: {
    google: "QSpzkySMtqn5OsicxJnF9-8UU46XKrDr4ngmBPt56i8",
    yandex: "3f00c72418837f8a",
  },
  // Closed mockup: hidden from search until SITE_INDEXABLE=1 is set at launch. Preview builds always stay hidden.
  ...(PREVIEW || !INDEXABLE ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0F1522",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={FALLBACK_LOCALE}
      className={`${cormorant.variable} ${cormorantItalic.variable} ${interTight.variable}`}
    >
      <body className="bg-ink text-cream antialiased">
        {children}
        {PREVIEW && (
          <p className="pointer-events-none fixed bottom-3 left-3 z-[60] max-w-[26rem] border border-brass/60 bg-ink/90 px-3 py-2 text-[12px] leading-snug text-cream/90">
            Preview of the tutor cards. Four real photos supplied by ALBION and five invented test tutors. Not the live site.
          </p>
        )}
        <RevealObserver />
        <DevPublishBar />
      </body>
    </html>
  );
}
