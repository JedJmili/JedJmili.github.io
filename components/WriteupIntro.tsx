"use client";

import { useEffect, useState } from "react";
import { sound } from "./Studio";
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
    const options = { signal: controller.signal };
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" || event.key === "Tab") dismiss();
    }, options);
    motion.addEventListener("change", dismiss, options);
    const timer = window.setTimeout(() => sound(true), 2900);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [done]);

  if (done) return null;

  // The two halves share the same composition so the slash cuts through the mask.
  const face = (
    <div className={styles.face}>
      <div className={styles.scope}>
        <div className={styles.dial} />
        <div className={styles.kanji}><span>卍</span><span>解</span></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.mask} src="/images/bleach/hollow-mask.jpg"
          fetchPriority="high" width="980" height="980" alt="" />
        <div className={styles.scan} />
      </div>
      <div className={styles.label}>
        <div className={styles.release}>BANKAI</div>
        <div className={styles.title}>{title}</div>
        <div className={styles.category}>~/writeups/{category}</div>
      </div>
    </div>
  );

  return (
    <div
      className={styles.intro}
      onClick={() => setDone(true)}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setDone(true);
      }}
    >
      <div aria-hidden="true" className={styles.upper}>{face}</div>
      <div aria-hidden="true" className={styles.lower}>{face}</div>
      <div aria-hidden="true" className={styles.cut} />
      <div className={styles.hud} aria-hidden="true">
        <span>ZANPAKTO <b>{"//"}</b> 13</span>
        <span className={styles.status}>REIATSU SCAN</span>
      </div>
      <button type="button" className={styles.skip} onClick={() => setDone(true)}>
        Skip intro
      </button>
    </div>
  );
}
