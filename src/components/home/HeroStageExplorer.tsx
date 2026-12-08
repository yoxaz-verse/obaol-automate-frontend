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
  coordinator?: string;
  provider?: string;
  evidence?: string;
  railOrder?: number;
};

type HeroResponsibility = {
  id: string;
  label: string;
  phase: HeroStage["phase"];
  coordinator: string;
  provider: string;
  evidence: string;
  railOrder: number;
};

type HeroSelection =
  | { kind: "phase"; id: HeroStage["phase"] }
  | { kind: "responsibility"; id: string };

type HeroRailItem =
  | { kind: "phase"; phase: (typeof phaseGroups)[number] }
  | { kind: "responsibility"; responsibility: HeroResponsibility };

const phaseGroups: Array<{ name: string; slug: string; range: string; phase: HeroStage["phase"]; summary: string; left: number; width: number; status: string; provider: string; evidence: string }> = [
  { name: "Plan", slug: "plan", range: "01—03", phase: "Plan", summary: "Coordinate the buyer requirement, qualified origins, suppliers, and representative samples.", left: 0, width: 25, status: "Requirement and supply plan coordinated", provider: "Buyer, sourcing partners, and suppliers", evidence: "Requirement, origin shortlist, and sample record" },
  { name: "Verify", slug: "verify", range: "04—06", phase: "Verify", summary: "Coordinate documentation, warehouse inspection, quality testing, and specification confirmation.", left: 25, width: 25, status: "Specification and trade file verified", provider: "Documentation specialists, inspectors, and laboratories", evidence: "Trade file, stock audit, and COA" },
  { name: "Move", slug: "move", range: "07—11", phase: "Move", summary: "Coordinate payment readiness, packaging, transport, customs clearance, and international freight.", left: 50, width: 25, status: "Cargo and shipment milestones coordinated", provider: "Payment parties, packers, carriers, CHA, and forwarders", evidence: "Readiness, clearance, tracking, and bill of lading" },
  { name: "Receive & Approve", slug: "receive-and-approve", range: "12", phase: "Receive & Approve", summary: "Coordinate destination receipt so the overseas buyer can inspect and approve the completed handoff.", left: 75, width: 25, status: "International buyer approved receipt", provider: "Buyer and destination receiving partner", evidence: "Acceptance and delivery record" },
];

const responsibilities: readonly HeroResponsibility[] = [
  { id: "buyer-requirement", label: "Buyer Requirement", phase: "Plan", coordinator: "OBAOL structures the required product, quantity, specification, destination, and timeline.", provider: "Buyer or procurement team", evidence: "Structured buyer requirement", railOrder: 1 },
  { id: "supplier-sourcing", label: "Supplier Sourcing", phase: "Plan", coordinator: "OBAOL coordinates qualified origin and supplier coverage for the requirement.", provider: "Bulk suppliers and sourcing partners", evidence: "Origin and supplier shortlist", railOrder: 2 },
  { id: "sampling", label: "Sampling", phase: "Plan", coordinator: "OBAOL coordinates representative samples and the buyer review milestone.", provider: "Supplier, sampler, and buyer", evidence: "Sample dispatch and review record", railOrder: 3 },
  { id: "documentation", label: "Documentation", phase: "Verify", coordinator: "OBAOL coordinates the commercial and compliance documents needed to progress the trade.", provider: "Documentation specialists and counterparties", evidence: "Commercial and customs-ready trade file", railOrder: 4 },
  { id: "warehouse-inspection", label: "Warehouse Inspection", phase: "Verify", coordinator: "OBAOL coordinates an independent check of stock, operations, and readiness at origin.", provider: "Independent warehouse inspector", evidence: "On-site stock and warehouse audit", railOrder: 5 },
  { id: "quality-coa", label: "Quality & COA", phase: "Verify", coordinator: "OBAOL coordinates testing against the agreed specification and tracks approval.", provider: "Accredited quality laboratory", evidence: "Certificate of Analysis (COA)", railOrder: 6 },
  { id: "payment-readiness", label: "Payment Readiness", phase: "Move", coordinator: "OBAOL tracks the agreed payment milestone before the relevant cargo release or shipment action.", provider: "Buyer, seller, bank, or agreed payment party", evidence: "Payment milestone confirmation", railOrder: 7 },
  { id: "packaging-fumigation", label: "Packaging & Fumigation", phase: "Move", coordinator: "OBAOL coordinates export-ready packing and required fumigation against the trade specification.", provider: "Packaging and fumigation providers", evidence: "Packing and fumigation record", railOrder: 8 },
  { id: "inland-transport", label: "Inland Transport", phase: "Move", coordinator: "OBAOL coordinates dispatch and inland movement from origin to the shipment handoff.", provider: "Inland carrier and logistics partner", evidence: "Dispatch and inland tracking record", railOrder: 9 },
  { id: "cha-customs", label: "CHA & Customs", phase: "Move", coordinator: "OBAOL coordinates clearance milestones with the appointed Customs House Agent.", provider: "Licensed Customs House Agent or customs broker", evidence: "Customs filing and clearance evidence", railOrder: 10 },
  { id: "freight-forwarding", label: "Freight Forwarding", phase: "Move", coordinator: "OBAOL coordinates the international booking, carrier handoff, and shipment milestones.", provider: "Freight forwarder and international carrier", evidence: "Booking, tracking, and bill of lading", railOrder: 11 },
  { id: "buyer-receipt", label: "Buyer Receipt & Acceptance", phase: "Receive & Approve", coordinator: "OBAOL records destination receipt, specification confirmation, and buyer acceptance.", provider: "Buyer and destination receiving partner", evidence: "Acceptance and delivery record", railOrder: 12 },
];

const responsibilityItems = (phase: HeroStage["phase"]): HeroRailItem[] => responsibilities
  .filter((item) => item.phase === phase)
  .map((responsibility) => ({ kind: "responsibility", responsibility }));

const executionRail: readonly HeroRailItem[] = [
  { kind: "phase", phase: phaseGroups[0] },
  ...responsibilityItems("Plan"),
  { kind: "phase", phase: phaseGroups[1] },
  ...responsibilityItems("Verify"),
  { kind: "phase", phase: phaseGroups[2] },
  ...responsibilityItems("Move"),
  ...responsibilityItems("Receive & Approve"),
  { kind: "phase", phase: phaseGroups[3] },
];

const railPosition = (index: number) => {
  if (index <= 4) return (index / 4) * (100 / 3);
  if (index <= 8) return (100 / 3) + ((index - 4) / 4) * (100 / 3);
  return (200 / 3) + ((index - 8) / 7) * (100 / 3);
};

export default function HeroStageExplorer() {
  const adaptiveMotion = useAdaptiveMotion();
  const reducedMotion = adaptiveMotion.prefersReducedMotion;
  const [autoPhaseIndex, setAutoPhaseIndex] = useState(0);
  const [selectedItem, setSelectedItem] = useState<HeroSelection | null>(null);
  const [previewItem, setPreviewItem] = useState<HeroSelection | null>(null);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);
  const activeItem = previewItem ?? selectedItem;
  const panelVisible = true;
  const activeResponsibility = activeItem?.kind === "responsibility" ? responsibilities.find((item) => item.id === activeItem.id) : undefined;
  const activePhase = activeItem?.kind === "phase" ? activeItem.id : activeResponsibility?.phase ?? phaseGroups[autoPhaseIndex].phase;
  const activePhaseGroup = phaseGroups.find((phase) => phase.phase === activePhase);
  const displayedPhaseGroup = activePhaseGroup ?? phaseGroups[0];
  const displayedResponsibility = activeResponsibility;
  const transitionClass = reducedMotion ? "" : "transition-[filter,opacity,transform,background-color,color] duration-300 ease-out";

  const activeRailIndex = activeItem
    ? executionRail.findIndex((item) =>
        item.kind === "phase"
          ? item.phase.phase === activePhase
          : item.responsibility.id === activeResponsibility?.id
      )
    : -1;
  const progressPercent = activeRailIndex >= 0 ? railPosition(activeRailIndex) : 0;

  const preview = (item: HeroSelection) => setPreviewItem(item);
  const stopPreview = () => setPreviewItem(null);
  const select = (item: HeroSelection) => {
    const selectedPhase = item.kind === "phase" ? item.id : responsibilities.find((responsibility) => responsibility.id === item.id)?.phase;
    const selectedPhaseIndex = phaseGroups.findIndex((phase) => phase.phase === selectedPhase);
    if (selectedPhaseIndex >= 0) setAutoPhaseIndex(selectedPhaseIndex);
    setAutoPaused(true);
    setSelectedItem(item);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden || interactionPaused || autoPaused || !heroInView) return;
      setSelectedItem(null);
      setPreviewItem(null);
      setAutoPhaseIndex((current) => (current + 1) % phaseGroups.length);
    }, 5_500);
    return () => window.clearInterval(timer);
  }, [autoPaused, heroInView, interactionPaused]);

  useEffect(() => {
    const element = heroRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const resumeAutoCycle = () => {
    setSelectedItem(null);
    setPreviewItem(null);
    setAutoPaused(false);
  };

  const handleFocus = () => setInteractionPaused(true);
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!heroRef.current?.contains(event.relatedTarget as Node | null)) setInteractionPaused(false);
  };

  return (
    <div
      ref={heroRef}
      data-hero-panel="execution-map"
      data-active-phase={activePhaseGroup?.slug ?? "none"}
      data-auto-cycle-paused={interactionPaused || autoPaused || !heroInView ? "true" : "false"}
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className="relative min-w-0 px-1 py-5 sm:px-4 lg:px-0 lg:py-0"
    >
      <h2 className="sr-only">Connected bulk trade execution network</h2>
      <div
        data-hero-bulk-artwork="true"
        data-hero-lifecycle-visual="true"
        aria-label="Interactive system diagram of independent bulk suppliers, warehouse inspectors, quality specialists, logistics providers, and an overseas buyer coordinating one agricultural commodity trade"
        className="execution-system-map relative min-h-[20rem] w-full overflow-hidden rounded-xl border border-[var(--public-border)] bg-[var(--public-surface)] shadow-[0_16px_42px_-34px_rgba(27,38,50,0.45)] focus-within:ring-2 focus-within:ring-obaol-500/70 sm:min-h-[22rem] sm:rounded-2xl"
      >
        <div className="relative z-20 flex h-11 items-center justify-between border-b border-[var(--public-border)] bg-[var(--public-surface)]/95 px-4 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--public-muted)] sm:text-[10px]">
          <span>Trade file / OBL-EX-042</span>
          <span className="text-[var(--public-accent)]">Black pepper · 18 MT</span>
          <button
            type="button"
            onClick={() => autoPaused ? resumeAutoCycle() : setAutoPaused(true)}
            aria-label={autoPaused ? "Resume automatic trade-stage animation" : "Pause automatic trade-stage animation"}
            aria-pressed={autoPaused}
            className="rounded-full border border-[var(--public-border)] px-2 py-1 text-[8px] tracking-[0.12em] transition-colors hover:border-[var(--public-accent)] hover:text-[var(--public-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 sm:text-[9px]"
          >
            {autoPaused ? "▶ Resume" : "Ⅱ Pause"}
          </button>
        </div>
        <HeroAsciiScenes activePhase={activePhase} reducedMotion={adaptiveMotion.shouldReduceMotion} />
        <div role="group" aria-label="Choose a bulk trade execution scene" className="relative z-30 grid grid-cols-4 border-t border-[var(--public-border)] bg-[var(--public-surface)]/96">
          {phaseGroups.map((phase, index) => (
            <button
              key={`region-${phase.phase}`}
              type="button"
              data-hero-phase-region={phase.slug}
              aria-label={`${phase.name}: ${phase.summary}`}
              aria-pressed={activePhase === phase.phase}
              onMouseEnter={() => preview({ kind: "phase", id: phase.phase })}
              onMouseLeave={stopPreview}
              onFocus={() => preview({ kind: "phase", id: phase.phase })}
              onBlur={stopPreview}
              onClick={() => select({ kind: "phase", id: phase.phase })}
              className={`group relative min-w-0 border-r border-[var(--public-border)] px-2 py-3 text-left last:border-r-0 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-obaol-500 sm:px-4 ${activePhase === phase.phase ? "bg-[var(--public-accent-fill)]/45" : "hover:bg-[var(--public-inset)]"}`}
            >
              <span className="block font-mono text-[9px] font-bold tracking-[0.16em] text-[var(--public-accent)]">0{index + 1} / {phase.range}</span>
              <span className="mt-1 block text-[10px] font-black uppercase tracking-[0.1em] text-foreground sm:text-xs">{phase.name}</span>
              <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[var(--public-accent)] ${transitionClass} ${activePhase === phase.phase ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          ))}
        </div>
      </div>

      <div data-execution-route="phase-rail" aria-label="Execution phases: Plan, Verify, Move, and Receive and Approve" className="relative z-30 mt-2 overflow-x-auto pb-2 sm:mt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div data-execution-map="hierarchical" data-execution-layout="single-rail" className="min-w-[68rem] px-[7%] sm:px-[9%]">
          <div className="relative h-[3.5rem]">
            <div className="absolute left-[7px] right-[7px] top-[7px] h-px bg-obaol-700/70 dark:bg-obaol-300/70" />
            {progressPercent > 0 && (
              <div
                className={`absolute left-[7px] top-[7px] h-px bg-gradient-to-r from-obaol-600 via-obaol-400 to-amber-300 shadow-[0_0_8px_rgba(233,140,80,0.55)] ${transitionClass}`}
                style={{ width: `calc(${progressPercent}% - 7px)` }}
              />
            )}
            {executionRail.map((item, index) => {
              if (item.kind === "phase") {
                const phase = item.phase;
                const isFinal = phase.phase === "Receive & Approve";
                return (
                  <button
                    key={`phase-${phase.slug}`}
                    type="button"
                    data-execution-phase={phase.slug}
                    aria-label={`${phase.name}: ${phase.summary}`}
                    aria-pressed={selectedItem?.kind === "phase" && selectedItem.id === phase.phase}
                    onMouseEnter={() => preview({ kind: "phase", id: phase.phase })}
                    onMouseLeave={stopPreview}
                    onFocus={() => preview({ kind: "phase", id: phase.phase })}
                    onBlur={stopPreview}
                    onClick={() => select({ kind: "phase", id: phase.phase })}
                    data-node-hit-target="milestone"
                    className={`group absolute top-0 z-10 flex size-11 snap-center flex-col rounded-md focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500/80 ${index === 0 ? "items-start text-left" : isFinal ? "-translate-x-full items-end text-right" : "-translate-x-1/2 items-center text-center"}`}
                    style={{ left: `${railPosition(index)}%` }}
                  >
                    <span data-node-size="milestone" className={`mb-2 block size-[15px] rounded-full border-[3px] border-background bg-obaol-500 shadow-[0_0_0_1px_rgba(180,119,18,0.75)] dark:shadow-[0_0_0_1px_rgba(228,199,153,0.72)] ${transitionClass} ${activePhase === phase.phase && !activeResponsibility ? "scale-125 bg-amber-300 shadow-[0_0_18px_rgba(207,152,60,0.9)]" : activePhase === phase.phase ? "bg-amber-300" : ""}`} />
                    <span className={`pointer-events-none absolute top-6 whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.14em] sm:text-[9px] sm:tracking-[0.17em] xl:text-[10px] ${index === 0 ? "left-0" : isFinal ? "right-0" : "left-1/2 -translate-x-1/2"} ${transitionClass} ${activePhase === phase.phase ? "text-obaol-700 dark:text-obaol-200" : activePhase ? "text-foreground/40" : "text-foreground"}`}>{phase.name}</span>
                  </button>
                );
              }

              const responsibility = item.responsibility;
              const parentPhase = phaseGroups.find((phase) => phase.phase === responsibility.phase)!;
              const isActive = activeResponsibility?.id === responsibility.id;
              return (
                <button
                  key={`responsibility-${responsibility.id}`}
                  type="button"
                  data-execution-responsibility={responsibility.id}
                  data-parent-phase={parentPhase.slug}
                  data-rail-order={responsibility.railOrder}
                  data-node-hit-target="responsibility"
                  aria-label={`${responsibility.label}. ${responsibility.coordinator} Provider: ${responsibility.provider}. Evidence: ${responsibility.evidence}.`}
                  aria-pressed={selectedItem?.kind === "responsibility" && selectedItem.id === responsibility.id}
                  onMouseEnter={() => preview({ kind: "responsibility", id: responsibility.id })}
                  onMouseLeave={stopPreview}
                  onFocus={() => preview({ kind: "responsibility", id: responsibility.id })}
                  onBlur={stopPreview}
                  onClick={() => select({ kind: "responsibility", id: responsibility.id })}
                  className="group absolute top-0 z-10 flex size-10 -translate-x-1/2 snap-center justify-center rounded-md pt-[3px] focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500/80"
                  style={{ left: `${railPosition(index)}%` }}
                >
                  <span data-node-size="responsibility" className={`block size-2.5 rounded-full border border-obaol-600 ${transitionClass} ${isActive ? "bg-amber-300 shadow-[0_0_0_4px_rgba(245,158,11,0.18)]" : "bg-background group-hover:bg-obaol-200 group-focus-visible:bg-obaol-200"}`} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        data-hero-trade-detail="true"
        data-detail-kind={displayedResponsibility ? "responsibility" : "phase"}
        data-detail-visible={panelVisible ? "true" : "false"}
        aria-hidden={!panelVisible}
        aria-live="polite"
        className={`mt-1 h-[8.5rem] overflow-hidden rounded-2xl border border-obaol-500/35 border-l-[3.5px] border-l-obaol-600 dark:border-l-obaol-400 bg-gradient-to-br from-[#FFFDF9]/95 via-[#FBF7F0]/95 to-[#F5ECE0]/95 dark:from-[#1E2B38]/95 dark:via-[#1B2632]/95 dark:to-[#17222D]/95 p-3.5 shadow-[0_8px_24px_-6px_rgba(44,59,77,0.08),0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-sm sm:h-[6.75rem] sm:px-4 ${reducedMotion ? "" : "transition-opacity duration-300 ease-out"} ${panelVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="flex h-full flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
          <div className="min-w-0 sm:max-w-[42%]">
            <div className="flex items-center gap-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-obaol-700 dark:text-obaol-300">Illustrative trade · {displayedPhaseGroup.name}</p>
              <span className="rounded bg-obaol-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-obaol-800 dark:text-obaol-200">{displayedPhaseGroup.range}</span>
            </div>
            <p className="mt-1 truncate text-sm font-black text-foreground">Black Pepper · 18 MT</p>
            <p className="mt-1 truncate text-[11px] font-bold text-obaol-900 dark:text-obaol-100">{displayedResponsibility?.label ?? displayedPhaseGroup.status}</p>
          </div>
          <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-1 text-[10px] sm:grid-cols-3 sm:text-right">
            <div className="col-span-2 sm:col-span-1"><dt className="font-semibold db-muted text-[9px] uppercase tracking-wider text-obaol-800/75 dark:text-obaol-300/75">OBAOL coordinates</dt><dd className="mt-0.5 line-clamp-3 font-semibold text-foreground">{displayedResponsibility?.coordinator ?? displayedPhaseGroup.summary}</dd></div>
            <div><dt className="font-semibold db-muted text-[9px] uppercase tracking-wider text-obaol-800/75 dark:text-obaol-300/75">Specialist</dt><dd className="mt-0.5 line-clamp-2 font-bold text-foreground">{displayedResponsibility?.provider ?? displayedPhaseGroup.provider}</dd></div>
            <div><dt className="font-semibold db-muted text-[9px] uppercase tracking-wider text-obaol-800/75 dark:text-obaol-300/75">Evidence</dt><dd className="mt-0.5 line-clamp-2 font-bold text-foreground">{displayedResponsibility?.evidence ?? displayedPhaseGroup.evidence}</dd></div>
          </dl>
        </div>
      </div>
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
