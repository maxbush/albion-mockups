"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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
    const w = window as unknown as { ym?: (...args: unknown[]) => void };
    if (!w.ym) {
      const queue = (...args: unknown[]) => {
        ((queue as unknown as { a?: unknown[] }).a =
          (queue as unknown as { a?: unknown[] }).a || []).push(args);
      };
      (queue as unknown as { l?: number }).l = Date.now();
      w.ym = queue;
    }
    const tagSrc = `https://mc.yandex.ru/metrika/tag.js?id=${encodeURIComponent(YM_ID)}`;
    const alreadyLoaded = Array.from(document.scripts).some((sc) => sc.src === tagSrc);
    if (!alreadyLoaded) injectScript(tagSrc);
    window.ym!(Number(YM_ID), "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: window.location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });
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

  // SPA-переходы: отправляем hit на каждую смену маршрута.
  // Первый просмотр не шлём — его отправляет сам tag.js при init.
  const pathname = usePathname();
  const firstPathRef = useRef(true);
  useEffect(() => {
    if (firstPathRef.current) {
      firstPathRef.current = false;
      return;
    }
    if (!YM_ID || readConsent() !== "accepted" || typeof window.ym !== "function") return;
    const url = window.location.href;
    window.ym(Number(YM_ID), "hit", url, {
      referer: document.referrer,
      title: document.title,
    });
  }, [pathname]);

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
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-cream/15 bg-ink-2/95 shadow-2xl shadow-black/40 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
        <p className="min-w-0 flex-1 basis-64 text-[12.5px] leading-[1.5] text-cream/75">
          <span className="font-display text-[15px] font-light text-cream">{t.title}.</span> {t.text}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button
            type="button"
            onClick={() => decide("accepted")}
            className="btn btn-brass px-4 py-2 text-[12px]"
          >
            {t.accept}
          </button>
          <button
            type="button"
            onClick={() => decide("rejected")}
            className="border border-cream/25 px-4 py-2 text-[12px] font-medium tracking-wide text-cream/85 transition-colors hover:border-cream/50 hover:text-cream"
          >
            {t.reject}
          </button>
          <a
            href={privacyHref}
            className="link-hair link-hair-soft text-[12px] text-cream/70"
          >
            {t.policyLink}
          </a>
        </div>
      </div>
    </div>
  );
}
