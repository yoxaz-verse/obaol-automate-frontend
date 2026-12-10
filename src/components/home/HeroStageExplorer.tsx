"use client";

import { useEffect, useRef, useState } from "react";
import { useAdaptiveMotion } from "@/hooks/useAdaptiveMotion";
import HeroAsciiScenes from "@/components/home/hero-ascii/HeroAsciiScenes";

export type HeroStage = {
  id: string;
  label: string;
  message: string;
  src: string;
  deliverable?: string;
  phase: "Plan" | "Verify" | "Move" | "Receive & Approve";
};

const phaseGroups: Array<{ name: string; slug: string; range: string; phase: HeroStage["phase"]; summary: string; left: number }> = [
  { name: "Plan", slug: "plan", range: "01—03", phase: "Plan", summary: "Coordinate requirements, qualified origins, suppliers, and samples.", left: 0 },
  { name: "Verify", slug: "verify", range: "04—06", phase: "Verify", summary: "Coordinate documentation, inspection, quality testing, and specification confirmation.", left: 33.333 },
  { name: "Move", slug: "move", range: "07—11", phase: "Move", summary: "Coordinate packaging, transport, customs, and international freight.", left: 66.666 },
  { name: "Receive & Approve", slug: "receive-and-approve", range: "12", phase: "Receive & Approve", summary: "Coordinate destination receipt and buyer approval.", left: 100 },
];

const minorMilestones = [11.11, 22.22, 44.44, 55.55, 77.77, 88.88];

export default function HeroStageExplorer() {
  const adaptiveMotion = useAdaptiveMotion();
  const reducedMotion = adaptiveMotion.prefersReducedMotion;
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);
  const activePhase = phaseGroups[activeIndex];

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.hidden || interactionPaused || autoPaused || !heroInView) return;
      setActiveIndex((current) => (current + 1) % phaseGroups.length);
    }, 5_500);
    return () => window.clearInterval(timer);
  }, [autoPaused, heroInView, interactionPaused, reducedMotion]);

  useEffect(() => {
    const element = heroRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const selectPhase = (index: number) => {
    setActiveIndex(index);
    setAutoPaused(true);
  };

  return (
    <div
      ref={heroRef}
      data-hero-panel="execution-map"
      data-active-phase={activePhase.slug}
      data-auto-cycle-paused={interactionPaused || autoPaused || !heroInView || reducedMotion ? "true" : "false"}
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={() => setInteractionPaused(true)}
      onBlur={(event) => { if (!heroRef.current?.contains(event.relatedTarget as Node | null)) setInteractionPaused(false); }}
      className="relative min-w-0 px-1 py-5 sm:px-4 lg:px-0 lg:py-0"
    >
      <h2 className="sr-only">Connected bulk trade execution panorama</h2>
      <div
        data-hero-bulk-artwork="true"
        data-hero-lifecycle-visual="true"
        aria-label="A digital dotted panorama of agricultural commodity procurement, verification, logistics, receipt, and approval"
        className="execution-system-map relative w-full overflow-hidden rounded-xl border border-[var(--public-border)] bg-[var(--public-surface)] shadow-[0_16px_42px_-34px_rgba(27,38,50,0.45)] sm:rounded-2xl"
      >
        <HeroAsciiScenes activePhase={activePhase.phase} reducedMotion={adaptiveMotion.shouldReduceMotion} />
      </div>

      <div data-execution-route="phase-rail" className="hero-minimal-phase-rail" role="group" aria-label="Choose a trade execution phase">
        <div aria-hidden="true" className="hero-phase-track" />
        {minorMilestones.map((left) => <span key={left} aria-hidden="true" className="hero-phase-minor" style={{ left: `${left}%` }} />)}
        {phaseGroups.map((phase, index) => {
          const isFirst = index === 0;
          const isLast = index === phaseGroups.length - 1;
          const active = activeIndex === index;
          return (
            <button
              key={phase.slug}
              type="button"
              data-execution-phase={phase.slug}
              aria-label={`${phase.name}: ${phase.summary}`}
              aria-pressed={active}
              onClick={() => selectPhase(index)}
              className={`hero-phase-button ${isFirst ? "is-first" : ""} ${isLast ? "is-last" : ""} ${active ? "is-active" : ""}`}
              style={{ left: `${phase.left}%` }}
            >
              <span aria-hidden="true" className="hero-phase-major" />
              <span className="hero-phase-label">{phase.name}</span>
            </button>
          );
        })}
      </div>

      {autoPaused && (
        <button type="button" onClick={() => setAutoPaused(false)} className="hero-phase-resume" aria-label="Resume automatic phase spotlights">
          Resume automatic phases
        </button>
      )}
    </div>
  );
}

export function HeroStageBand({ stages }: { stages: readonly HeroStage[] }) {
  return (
    <section id="execution-lifecycle" data-execution-stage-band="true" aria-labelledby="execution-stage-band-title" className="relative scroll-mt-28 overflow-hidden border-y border-[var(--public-border)] bg-[var(--public-surface)] py-10 lg:py-12">
      <div aria-hidden="true" className="execution-grid pointer-events-none absolute inset-0 opacity-35" />
      <div className="public-layout-container container mx-auto px-6 sm:px-12">
        <div className="relative mx-auto w-full max-w-7xl">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-obaol-700 dark:text-obaol-300">[02] Execution lifecycle</p>
              <h2 id="execution-stage-band-title" className="mt-2 text-2xl font-black tracking-[-0.03em] text-foreground sm:text-3xl">From requirement to verified receipt</h2>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">10 connected stages / one trade file</p>
          </div>
          <div data-execution-stage-grid="true" aria-label="All ten execution stages grouped by phase" className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2 xl:grid-cols-[3fr_3fr_3fr_1.2fr]">
            {phaseGroups.map((phase) => {
              const phaseStages = stages.filter((stage) => stage.phase === phase.phase);
              return (
                <section key={phase.phase} data-execution-stage-group={phase.slug} className="border-t border-obaol-500/35 pt-3" aria-labelledby={`hero-phase-${phase.slug}`}>
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <h3 id={`hero-phase-${phase.slug}`} className="text-[10px] font-bold uppercase tracking-[0.2em] text-obaol-700 dark:text-obaol-300">{phase.name}</h3>
                    <span className="font-mono text-[9px] text-muted-foreground">{phase.range}</span>
                  </div>
                  <ol className="space-y-2">
                    {phaseStages.map((stage) => (
                      <li key={stage.id} data-execution-stage={stage.id} className="flex items-baseline gap-2.5 text-[13px] leading-5 text-foreground">
                        <span className="w-5 shrink-0 font-mono text-[9px] font-bold text-obaol-700 dark:text-obaol-300">{String(stages.indexOf(stage) + 1).padStart(2, "0")}</span>
                        <span className="font-semibold">{stage.label}</span>
                        <span className="sr-only">{stage.message}. {stage.deliverable ? `Output: ${stage.deliverable}.` : ""}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
