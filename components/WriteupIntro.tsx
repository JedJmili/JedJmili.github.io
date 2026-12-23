"use client";

import { useEffect, useState } from "react";
import styles from "./WriteupIntro.module.css";

export function WriteupIntro({ title, category }: { title: string; category: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const dismiss = () => setDone(true);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || location.hash) {
      dismiss();
      return;
    }
    const controller = new AbortController();
    for (const event of ["keydown", "pointerdown", "wheel", "touchstart"]) {
      window.addEventListener(event, dismiss, { signal: controller.signal, passive: true });
    }
    motion.addEventListener("change", dismiss, { signal: controller.signal });
    return () => controller.abort();
  }, [done]);

  if (done) return null;

  // Two identical layers let the cut pass through the lettering at any width.
  const face = (
    <div className={styles.face}>
      <div className={styles.dial} />
      <div className={styles.label}>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          ~/writeups/{category}
        </span>
        <div className={styles.title}>{title}</div>
      </div>
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={styles.intro}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setDone(true);
      }}
    >
      <div className={styles.upper}>{face}</div>
      <div className={styles.lower}>{face}</div>
      <div className={styles.cut} />
    </div>
  );
}
