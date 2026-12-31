"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./HomeScrollFade.module.css";

export default function HomeScrollFade({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || !("IntersectionObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = main.querySelectorAll<HTMLElement>("[data-home-scroll-fade]");
    const initiallyOffscreen = new WeakSet<Element>();

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          initiallyOffscreen.add(target);
          continue;
        }

        observer.unobserve(target);
        if (initiallyOffscreen.has(target) && !reducedMotion.matches) {
          target.classList.add(styles.revealed);
        }
      }
    });

    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, []);

  return (
    <main ref={mainRef} className="obaol-home bg-background text-foreground">
      {children}
    </main>
  );
}
