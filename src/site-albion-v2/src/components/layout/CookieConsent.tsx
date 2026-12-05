"use client";

import { useCallback, useEffect, useState } from "react";
import { getDictionary, type Locale } from "@/lib/i18n";

/* Согласие на аналитические cookie (UK PECR/GDPR): opt-in, выбор хранится в localStorage.
   Счётчики подключаются только после accept и только если заданы env-переменные при сборке:
   NEXT_PUBLIC_GA4_ID (Google Analytics 4) и NEXT_PUBLIC_YM_ID (Яндекс Метрика).
   Пока переменные не заданы, баннер работает, а загрузчик бездействует. */

const KEY = "albion-consent";
type Choice = "accepted" | "rejected";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
const YM_ID = process.env.NEXT_PUBLIC_YM_ID ?? "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    ym?: (...args: unknown[]) => void;
  }
}

function injectScript(src: string, async_ = true) {
  const el = document.createElement("script");
  el.src = src;
  el.async = async_;
  document.head.appendChild(el);
}

let analyticsStarted = false;
function startAnalytics() {
  if (analyticsStarted) return;
  analyticsStarted = true;
  if (GA4_ID) {
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`);
    window.dataLayer = window.dataLayer || [];
    const gtag = (...args: unknown[]) => {
      window.dataLayer!.push(args);
    };
    gtag("js", new Date());
    gtag("config", GA4_ID, { anonymize_ip: true });
  }
  if (YM_ID) {
    window.ym =
      window.ym ||
      function (...args: unknown[]) {
        ((window.ym as unknown as { a?: unknown[] }).a =
          (window.ym as unknown as { a?: unknown[] }).a || []).push(args);
      };
    window.ym(Number(YM_ID), "init", {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    });
    injectScript("https://mc.yandex.ru/metrika/tag.js");
  }
}

export function readConsent(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}

export default function CookieConsent({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).consent;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (existing === "accepted") startAnalytics();
    if (!existing) {
      const timer = window.setTimeout(() => setVisible(true), 1600);
      return () => window.clearTimeout(timer);
    }
  }, []);

  // Повторное открытие баннера: любой элемент с data-consent-open (например, кнопка в футере).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("[data-consent-open]");
      if (target) {
        e.preventDefault();
        setVisible(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const decide = useCallback((next: Choice) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* приватный режим — выбор живёт до конца сессии */
    }
    setVisible(false);
    if (next === "accepted") startAnalytics();
  }, []);

  if (!visible) return null;

  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const privacyHref = `${base}${lang === "ru" ? "/ru/privacy/" : "/privacy/"}`;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.title}
      className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-[42rem] border border-cream/15 bg-ink-2/95 shadow-2xl shadow-black/40 backdrop-blur-sm sm:inset-x-6 sm:bottom-6"
    >
      <div className="px-5 py-5 sm:px-7 sm:py-6">
        <p className="font-display text-[19px] font-light text-cream">{t.title}</p>
        <p className="mt-2 text-[13.5px] leading-[1.6] text-cream/75">{t.text}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            onClick={() => decide("accepted")}
            className="btn btn-brass px-5 py-2.5 text-[13px]"
          >
            {t.accept}
          </button>
          <button
            type="button"
            onClick={() => decide("rejected")}
            className="border border-cream/25 px-5 py-2.5 text-[13px] font-medium tracking-wide text-cream/85 transition-colors hover:border-cream/50 hover:text-cream"
          >
            {t.reject}
          </button>
          <a
            href={privacyHref}
            className="link-hair link-hair-soft text-[13px] text-cream/70"
          >
            {t.policyLink}
          </a>
        </div>
      </div>
    </div>
  );
}
