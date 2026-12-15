"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { homeTitleStyles } from "@/components/home/homeTitleStyles";
import { useAdaptiveMotion } from "@/hooks/useAdaptiveMotion";
import { EXECUTION_SERVICES, type ServiceChapter } from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ResponsibilityFlow from "@/components/home/trade-network/ResponsibilityFlow";
import { MobileTabletServiceViews } from "@/components/home/trade-network/MobileTabletServiceViews";

export type { ServiceChapter };

function DesktopChapter({
  service,
  index,
  active,
  onSelect,
}: {
  service: ServiceChapter;
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  const Icon = service.icon;
  return (
    <button
      type="button"
      data-service-chapter={service.id}
      data-service-active={active ? "true" : "false"}
      aria-current={active ? "step" : undefined}
      onClick={onSelect}
      className={`group relative flex w-full flex-col gap-2 overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 ${
        active
          ? "border-obaol-500/75 bg-obaol-500/12 text-foreground shadow-sm dark:border-obaol-400/65 dark:bg-obaol-500/10"
          : "border-transparent text-foreground/65 hover:border-default-300/70 hover:bg-content1/60 hover:text-foreground dark:hover:bg-brand-blue/25"
      }`}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-obaol-500 dark:bg-obaol-400"
        />
      )}
      <div className="flex items-center gap-2.5">
        <span className="font-mono text-[10px] font-black text-obaol-700 dark:text-obaol-300">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-brand-abyssal transition-transform duration-200 group-hover:scale-105"
          style={{ backgroundColor: active ? service.accent : "var(--brand-oatmeal)" }}
        >
          <Icon size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold leading-tight">{service.title}</span>
          <span className="block truncate text-[11px] font-semibold text-foreground/55">{service.role}</span>
        </div>
      </div>

      {active && (
        <div className="space-y-2 pl-6 pt-0.5">
          <p className="text-xs font-medium leading-relaxed text-foreground/75">
            {service.description}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-obaol-500/30 bg-obaol-500/10 px-2.5 py-0.5 text-[10px] font-extrabold text-obaol-700 dark:text-obaol-300">
            <span className="h-1.5 w-1.5 rounded-full bg-obaol-500" />
            {service.outcome}
          </span>
        </div>
      )}
    </button>
  );
}

export default function ServiceShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const adaptiveMotion = useAdaptiveMotion();
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const active = EXECUTION_SERVICES[activeIndex] || EXECUTION_SERVICES[0];

  useEffect(() => {
    const rail = mobileRailRef.current;
    const activeButton = rail?.querySelector<HTMLElement>(`[data-service-piece="${active.id}"]`);
    if (!rail || !activeButton) return;
    const left = activeButton.offsetLeft - rail.clientWidth / 2 + activeButton.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, left),
      behavior: adaptiveMotion.prefersReducedMotion ? "auto" : "smooth",
    });
  }, [active.id, adaptiveMotion.prefersReducedMotion]);

  useEffect(() => {
    if (!isAutoPlaying || adaptiveMotion.prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % EXECUTION_SERVICES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, adaptiveMotion.prefersReducedMotion]);

  const selectManualStage = useCallback((index: number) => {
    setIsAutoPlaying(false);
    setActiveIndex(Math.max(0, Math.min(EXECUTION_SERVICES.length - 1, index)));
  }, []);

  const handleToggleAutoPlay = useCallback(() => {
    if (adaptiveMotion.prefersReducedMotion) return;
    setIsAutoPlaying((prev) => !prev);
  }, [adaptiveMotion.prefersReducedMotion]);

  const handleReplay = useCallback(() => {
    setActiveIndex(0);
    if (!adaptiveMotion.prefersReducedMotion) {
      setIsAutoPlaying(true);
    }
  }, [adaptiveMotion.prefersReducedMotion]);

  return (
    <section
      data-service-showcase="true"
      aria-labelledby="service-showcase-title"
      className="relative scroll-mt-24 overflow-x-clip border-y border-default-200/60 bg-background py-14 md:py-20 public-standard-section"
    >
      <div className="container relative z-30 mx-auto max-w-6xl px-4 sm:px-8 lg:px-12 xl:max-w-7xl public-layout-container">
        <div className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end lg:gap-12">
          <div>
            <p className={homeTitleStyles.sectionKicker}>Connected Execution Network</p>
            <h2 id="service-showcase-title" className={`${homeTitleStyles.sectionTitle} mt-3`}>
              Different specialists. One connected trade.
            </h2>
          </div>
          <p className="max-w-2xl text-sm font-medium leading-relaxed text-foreground/65 sm:text-base">
            Follow each handoff across India and global freight corridors—from requirement discovery and regional sourcing to verification, packaging, warehousing, and export clearance. OBAOL connects the work without replacing the people performing it.
          </p>
        </div>

        <MobileTabletServiceViews
          active={active}
          activeIndex={activeIndex}
          prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
          isAutoPlaying={isAutoPlaying}
          onToggleAutoPlay={handleToggleAutoPlay}
          onReplay={handleReplay}
          mobileRailRef={mobileRailRef}
          onSelectChapter={selectManualStage}
        />

        <div
          data-service-desktop-story="true"
          className="hidden items-start gap-6 lg:grid lg:grid-cols-[minmax(16.5rem,0.34fr)_minmax(0,0.66fr)] xl:gap-8"
        >
          <nav
            aria-label="Execution stages"
            className="space-y-1.5 rounded-[1.5rem] border border-default-200/70 bg-content1/55 p-2.5 dark:border-default-400/15 dark:bg-brand-blue/20"
          >
            {EXECUTION_SERVICES.map((service, index) => (
              <DesktopChapter
                key={service.id}
                service={service}
                index={index}
                active={index === activeIndex}
                onSelect={() => selectManualStage(index)}
              />
            ))}
          </nav>

          <div className="sticky top-24 space-y-4 rounded-[1.75rem] border border-default-200/80 bg-content1/95 p-4 shadow-lg shadow-obaol-500/5 dark:border-obaol-400/20 dark:bg-brand-abyssal/95 xl:p-5">
            <IndiaTradeNetworkMap
              activeIndex={activeIndex}
              prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
              isAutoPlaying={isAutoPlaying}
              onToggleAutoPlay={handleToggleAutoPlay}
              onReplay={handleReplay}
              onSelectChapter={selectManualStage}
            />
            <ResponsibilityFlow
              service={active}
              activeIndex={activeIndex}
              prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
