"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./HomeScrollFade.module.css";

export default function HomeScrollFade({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const sections = Array.from(main.querySelectorAll<HTMLElement>(
      ":scope > section > :is(.public-layout-container, .public-container)",
    ));
    const header = main.querySelector<HTMLElement>(":scope > .public-site-header");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = window.visualViewport;
    let frame = 0;
    let hasScrolled = false;

    const clearOpacity = () => {
      sections.forEach((section) => section.style.removeProperty("--home-section-opacity"));
    };

    const update = () => {
      frame = 0;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const visibleTop = Math.max(viewportTop, header?.getBoundingClientRect().bottom ?? 0);
      const visibleHeight = Math.max(1, viewportBottom - visibleTop);
      const fadeDistance = Math.min(200, visibleHeight * 0.32);

      // Read every section before updating styles to avoid interleaving layout and writes.
      const opacities = sections.map((section) => {
        const { top, bottom, height } = section.getBoundingClientRect();
        const overlap = Math.min(bottom, viewportBottom) - Math.max(top, visibleTop);
        const progress = Math.max(0, Math.min(1, overlap / Math.max(1, Math.min(height, fadeDistance))));
        const eased = progress * progress * (3 - 2 * progress);
        return (0.45 + 0.55 * eased).toFixed(3);
      });

      sections.forEach((section, index) => {
        const opacity = opacities[index];
        if (section.style.getPropertyValue("--home-section-opacity") !== opacity) {
          section.style.setProperty("--home-section-opacity", opacity);
        }
      });
    };

    const schedule = () => {
      if (hasScrolled && !reducedMotion.matches && !frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    const onScroll = () => {
      hasScrolled = true;
      schedule();
    };

    const onMotionChange = () => {
      if (!reducedMotion.matches) {
        schedule();
        return;
      }
      window.cancelAnimationFrame(frame);
      frame = 0;
      clearOpacity();
    };

    const resizeObserver = new ResizeObserver(schedule);
    sections.forEach((section) => resizeObserver.observe(section));
    if (header) resizeObserver.observe(header);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      reducedMotion.removeEventListener("change", onMotionChange);
      clearOpacity();
    };
  }, []);

  return (
    <main ref={mainRef} className={`obaol-home bg-background text-foreground ${styles.main}`}>
      {children}
    </main>
  );
}
