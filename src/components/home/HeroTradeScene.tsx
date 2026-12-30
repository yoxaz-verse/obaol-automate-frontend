"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./TradeHero.module.css";

export default function HeroTradeScene({ poster, children }: { poster: ReactNode; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);

  const [route, setRoute] = useState<{ origin: string; destination: string }>();
  const [showActiveRoute, setShowActiveRoute] = useState(false);

  useEffect(() => {
    const element = host.current;
    const stage = artwork.current;
    if (!element || !stage) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const slowDisplay = window.matchMedia("(update: slow)");
    let entranceReady = false;
    let visible = false;
    let starting = false;
    let disposed = false;
    let stop: (() => void) | undefined;
    let setRunning: ((running: boolean) => void) | undefined;

    const update = async () => {
      const allowed = !reducedMotion.matches && !slowDisplay.matches;
      const running = allowed && visible && !document.hidden;
      setShowActiveRoute(allowed && Boolean(setRunning));
      element.dataset.motion = allowed ? "allowed" : "reduced";
      setRunning?.(running && entranceReady);

      if (!running || starting || stop) return;
      starting = true;
      try {
        const { mountTradeScene } = await import("./mountTradeScene");
        if (disposed) return;
        const scene = await mountTradeScene(
          element,
          () => disposed,
          () => {
            setRunning = undefined;
            setShowActiveRoute(false);
          },
          (origin, destination) => setRoute({ origin, destination }),
        );
        if (disposed) {
          scene?.dispose();
          return;
        }
        if (scene) {
          stop = scene.dispose;
          setRunning = scene.setRunning;
          void update();
        }
      } catch {
        // The server-rendered scene stays visible if WebGL cannot initialize.
      }
    };

    const dockSource = stage.querySelector("svg defs image")?.getAttribute("href");
    const dockImage = dockSource ? new Image() : undefined;
    if (dockImage && dockSource) dockImage.src = dockSource;

    const posterImage = stage.querySelector<HTMLImageElement>("img");
    void Promise.allSettled([dockImage?.decode(), posterImage?.decode()]).then(() => {
      if (disposed) return;
      entranceReady = true;
      stage.dataset.entrance = "ready";
      void update();
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void update();
    });
    observer.observe(element);

    const refresh = () => void update();
    reducedMotion.addEventListener("change", refresh);
    slowDisplay.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      disposed = true;
      observer.disconnect();
      reducedMotion.removeEventListener("change", refresh);
      slowDisplay.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      stop?.();
    };
  }, []);

  return (
    <>
      <div ref={artwork} className={styles.artwork}>
        <div className={styles.globe}>
          <div ref={host} className={styles.sceneMotion} aria-hidden="true" />
          {poster}
        </div>
        {children}
      </div>
      <div className={styles.sceneCaption}>
        <p className={styles.routeLabel}>
          {showActiveRoute && route
            ? <><span>Example export route</span> {route.origin} → {route.destination}</>
            : <><span>Export ports</span> Mumbai · Navi Mumbai (JNPA) · Mundra · Kochi · Chennai · Visakhapatnam · Kolkata</>}
        </p>
      </div>
    </>
  );
}
