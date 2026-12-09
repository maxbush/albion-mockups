"use client";

import { useEffect, useState } from "react";

/**
 * Preview-stand publish bar. Renders only on the dev hostname (dev.albion-consult.com),
 * never in production — the same static artifact serves both, so the check is client-side.
 * Links to the publish page, which remembers the access key in localStorage after first use.
 */
export default function DevPublishBar() {
  const [isDev, setIsDev] = useState(false);

  useEffect(() => {
    setIsDev(window.location.hostname.startsWith("dev."));
  }, []);

  if (!isDev) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex items-center gap-3 rounded-lg border border-brass/70 bg-ink/95 px-4 py-3 shadow-xl backdrop-blur">
      <span className="text-[13px] leading-snug text-cream/85">
        Превью-стенд — правки здесь не видны на боевом сайте
      </span>
      <a
        href="https://auth.albion-consult.com/publish"
        className="whitespace-nowrap rounded bg-brass px-3 py-1.5 text-[13px] font-medium text-ink transition hover:bg-cream"
      >
        Опубликовать →
      </a>
    </div>
  );
}
