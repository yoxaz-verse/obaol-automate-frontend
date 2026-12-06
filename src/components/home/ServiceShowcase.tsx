"use client";

import { useEffect, useRef, useState } from "react";
import { homeTitleStyles } from "@/components/home/homeTitleStyles";
import { useAdaptiveMotion } from "@/hooks/useAdaptiveMotion";
import { EXECUTION_SERVICES, type ServiceChapter } from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ResponsibilityFlow from "@/components/home/trade-network/ResponsibilityFlow";
import { ActiveStepSummary, MobileTabletServiceViews } from "@/components/home/trade-network/MobileTabletServiceViews";

export type { ServiceChapter };

function DesktopChapter({ service, index, active, onSelect }: { service: ServiceChapter; index: number; active: boolean; onSelect: () => void }) {
  const Icon = service.icon;
  return <button
    type="button"
    data-service-chapter={service.id}
    data-service-active={active ? "true" : "false"}
    aria-current={active ? "step" : undefined}
    onClick={onSelect}
    className={`group flex min-h-12 w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 ${active ? "border-obaol-500/70 bg-obaol-500/10 text-foreground shadow-sm dark:border-obaol-400/60" : "border-transparent text-foreground/60 hover:border-default-300/70 hover:bg-content1/55 hover:text-foreground"}`}
  >
    <span className="font-mono text-[10px] font-black text-obaol-700 dark:text-obaol-300">{String(index + 1).padStart(2, "0")}</span>
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-brand-abyssal" style={{ backgroundColor: active ? service.accent : "var(--brand-oatmeal)" }}><Icon size={13} /></span>
    <span className="min-w-0 flex-1 truncate text-sm font-extrabold">{service.title}</span>
  </button>;
}

export default function ServiceShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const adaptiveMotion = useAdaptiveMotion();
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const active = EXECUTION_SERVICES[activeIndex] || EXECUTION_SERVICES[0];

  useEffect(() => {
    const rail = mobileRailRef.current;
    const activeButton = rail?.querySelector<HTMLElement>(`[data-service-piece="${active.id}"]`);
    if (!rail || !activeButton) return;
    const left = activeButton.offsetLeft - rail.clientWidth / 2 + activeButton.clientWidth / 2;
    rail.scrollTo({ left: Math.max(0, left), behavior: adaptiveMotion.prefersReducedMotion ? "auto" : "smooth" });
  }, [active.id, adaptiveMotion.prefersReducedMotion]);

  const selectStage = (index: number) => setActiveIndex(Math.max(0, Math.min(EXECUTION_SERVICES.length - 1, index)));

  return <section data-service-showcase="true" aria-labelledby="service-showcase-title" className="relative scroll-mt-24 overflow-x-clip border-y border-default-200/60 bg-background py-14 md:py-20 public-standard-section">
    <div className="container relative z-30 mx-auto max-w-6xl px-4 sm:px-8 lg:px-12 xl:max-w-7xl public-layout-container">
      <div className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end lg:gap-12">
        <div>
          <p className={homeTitleStyles.sectionKicker}>Connected Execution Network</p>
          <h2 id="service-showcase-title" className={`${homeTitleStyles.sectionTitle} mt-3`}>Different specialists. One connected trade.</h2>
        </div>
        <p className="max-w-2xl text-sm font-medium leading-relaxed text-foreground/65 sm:text-base">Follow each handoff from buyer demand to sourcing, verification, storage, and freight. OBAOL connects the work without replacing the people performing it.</p>
      </div>

      <MobileTabletServiceViews active={active} activeIndex={activeIndex} prefersReducedMotion={adaptiveMotion.prefersReducedMotion} mobileRailRef={mobileRailRef} onSelectChapter={selectStage} />

      <div data-service-desktop-story="true" className="hidden items-start gap-6 lg:grid lg:grid-cols-[minmax(13rem,0.25fr)_minmax(0,0.75fr)] xl:gap-8">
        <nav aria-label="Execution stages" className="space-y-1 rounded-2xl border border-default-200/70 bg-content1/55 p-2 dark:border-default-400/15 dark:bg-brand-blue/20">
          {EXECUTION_SERVICES.map((service, index) => <DesktopChapter key={service.id} service={service} index={index} active={index === activeIndex} onSelect={() => selectStage(index)} />)}
        </nav>
        <div className="sticky top-24 rounded-[1.75rem] border border-default-200/80 bg-content1/95 p-4 shadow-sm dark:border-default-400/20 dark:bg-brand-abyssal/95 xl:p-5">
          {active.visualMode === "responsibility-flow"
            ? <ResponsibilityFlow service={active} />
            : <IndiaTradeNetworkMap activeIndex={activeIndex} prefersReducedMotion={adaptiveMotion.prefersReducedMotion} />}
          <div className="mt-4"><ActiveStepSummary active={active} activeIndex={activeIndex} /></div>
        </div>
      </div>
    </div>
  </section>;
}
