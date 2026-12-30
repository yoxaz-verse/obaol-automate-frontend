"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FiChevronRight, FiPause, FiPlay } from "react-icons/fi";
import styles from "./TradeHero.module.css";

const workflowSteps = [
  "Find suppliers",
  "Request samples",
  "Coordinate trade terms",
  "Manage trade documents",
  "Arrange inspections",
  "Book quality testing with a lab",
  "Find packaging partners",
  "Coordinate procurement",
  "Track freight",
  "Confirm receipt",
];

export default function HeroTradeScene({ poster, children }: { poster: ReactNode; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCanAnimate(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || !canAnimate) return;
    const timer = window.setTimeout(() => {
      setStepIndex((index) => (index + 1) % workflowSteps.length);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [paused, canAnimate, stepIndex]);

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
          },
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
      <figcaption className={styles.sceneCaption}>
        <div className={styles.workflowCaption}>
          <div className={styles.workflowStep}>
            {workflowSteps.map((step, index) => (
              <span key={step} className={index === stepIndex ? styles.currentStep : undefined} aria-hidden={index !== stepIndex}>
                {step} <del>manually</del> <strong>through OBAOL</strong>
              </span>
            ))}
          </div>
          <div className={styles.workflowActions}>
            <a href="#execution-lifecycle">View workflow details</a>
            {canAnimate && (
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play workflow steps" : "Pause workflow steps"}>
                {paused ? <FiPlay aria-hidden="true" /> : <FiPause aria-hidden="true" />}
              </button>
            )}
            <button type="button" aria-label="Next workflow step" onClick={() => setStepIndex((index) => (index + 1) % workflowSteps.length)}>
              <FiChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </figcaption>
    </>
  );
}
