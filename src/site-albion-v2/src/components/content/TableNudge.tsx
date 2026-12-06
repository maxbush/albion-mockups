"use client";

// Wide tables hard-clip at the viewport edge on mobile and users cannot tell
// they scroll. When such a table first enters the viewport we nudge its scroll
// position right and back once — the motion itself communicates scrollability.
import { useEffect, useRef, type ReactNode } from "react";

export default function TableNudge({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let done = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (done || !entries.some((e) => e.isIntersecting)) return;
        done = true;
        io.disconnect();
        if (el.scrollWidth <= el.clientWidth + 8 || el.scrollLeft > 0) return;
        const start = performance.now();
        const dist = Math.min(64, el.scrollWidth - el.clientWidth - 8);
        const dur = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          // out-and-back: 0 -> dist at 45%, back to 0 by 100%, eased
          const phase = t < 0.45 ? t / 0.45 : 1 - (t - 0.45) / 0.55;
          const eased = phase * phase * (3 - 2 * phase);
          el.scrollLeft = dist * eased;
          if (t < 1) requestAnimationFrame(tick);
          else el.scrollLeft = 0;
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
