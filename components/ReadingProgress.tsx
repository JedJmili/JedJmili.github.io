"use client";

import { useEffect, useState } from "react";

/**
 * A thin bar fixed to the very top of the viewport that fills from left to
 * right as the reader scrolls down the page — a live "length of the page"
 * indicator.
 */
export function ReadingProgress({minutes}:{minutes?:number}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const article = minutes ? document.querySelector("article") : null;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const bottom = article ? article.getBoundingClientRect().bottom + window.scrollY : doc.scrollHeight;
      const max = bottom - doc.clientHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(pct);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [minutes]);

  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent"
      aria-hidden="true"
    >
      {minutes && <span className="absolute right-3 top-[4.5rem] rounded-full border border-border bg-background/95 px-3 py-1 font-mono text-xs text-textSecondary pointer-events-none">{Math.max(0,Math.ceil(minutes*(1-progress)))} min left</span>}
      <div
        className="h-full origin-left bg-gradient-to-r from-accent-dim via-accent to-accent-bright shadow-[0_0_12px_rgba(56,189,248,0.8)]"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
