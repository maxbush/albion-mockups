"use client";

// Long mobile pages push the consultation CTA many screens away. After the
// visitor has scrolled a couple of screens we pin a slim bar with the primary
// action to the bottom edge. Desktop is unaffected; the bar also steps aside
// for the mobile menu and the cookie banner.
import Link from "@/lib/navlink";
import { useEffect, useState } from "react";

export default function MobileCtaBar({ lang }: { lang: "en" | "ru" }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 1.6;
      const nearBottom = window.innerHeight + window.scrollY > document.body.scrollHeight - 500;
      setVisible(window.scrollY > threshold && !nearBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = lang === "ru" ? "/ru/anketa/" : "/apply/";
  const label = lang === "ru" ? "Расскажите о вашей ситуации" : "Describe your situation";
  const cta = lang === "ru" ? "Консультация" : "Consultation";

  return (
    <div
      className={`mobile-cta-bar fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 lg:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!visible}
    >
      <div className="flex items-center justify-between gap-4 border-t border-cream/12 bg-ink px-5 py-3">
        <span className="text-[12.5px] leading-tight text-cream/75">{label}</span>
        <Link href={href} prefetch={false} className="btn btn-brass shrink-0 px-5 py-2.5 text-[12px]" tabIndex={visible ? 0 : -1}>
          {cta}
        </Link>
      </div>
    </div>
  );
}
