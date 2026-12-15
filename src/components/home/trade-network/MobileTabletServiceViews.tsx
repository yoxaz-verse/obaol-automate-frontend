"use client";

import type { RefObject } from "react";
import { EXECUTION_SERVICES, type ServiceChapter } from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ResponsibilityFlow from "@/components/home/trade-network/ResponsibilityFlow";

function ResponsiveStageSelector({
  activeIndex,
  railRef,
  onSelectChapter,
}: {
  activeIndex: number;
  railRef: RefObject<HTMLDivElement>;
  onSelectChapter: (index: number) => void;
}) {
  return (
    <div
      ref={railRef}
      data-service-mobile-selector="true"
      role="tablist"
      aria-label="Execution stages"
      className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible md:pb-0"
    >
      {EXECUTION_SERVICES.map((service, index) => {
        const selected = index === activeIndex;
        const Icon = service.icon;
        return (
          <button
            key={service.id}
            type="button"
            role="tab"
            data-service-piece={service.id}
            data-service-selected={selected ? "true" : "false"}
            aria-selected={selected}
            aria-controls="responsive-network-panel"
            onClick={() => onSelectChapter(index)}
            className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 ${
              selected
                ? "border-obaol-500 bg-obaol-500/14 text-foreground shadow-sm dark:border-obaol-400"
                : "border-default-200/80 bg-content1/65 text-foreground/65 hover:border-default-300 dark:border-default-400/15 dark:bg-brand-blue/20"
            }`}
          >
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-brand-abyssal"
              style={{ backgroundColor: selected ? service.accent : "var(--brand-oatmeal)" }}
            >
              <Icon size={12} />
            </span>
            <span className="font-mono text-[10px] font-black text-obaol-700 dark:text-obaol-300">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="truncate whitespace-nowrap text-xs font-extrabold">{service.title}</span>
          </button>
        );
      })}
    </div>
  );
}

type ResponsiveViewsProps = {
  active: ServiceChapter;
  activeIndex: number;
  prefersReducedMotion: boolean;
  isAutoPlaying: boolean;
  onToggleAutoPlay: () => void;
  onReplay: () => void;
  mobileRailRef: RefObject<HTMLDivElement>;
  onSelectChapter: (index: number) => void;
};

export function MobileTabletServiceViews({
  active,
  activeIndex,
  prefersReducedMotion,
  isAutoPlaying,
  onToggleAutoPlay,
  onReplay,
  mobileRailRef,
  onSelectChapter,
}: ResponsiveViewsProps) {
  return (
    <div data-service-mobile-network="true" data-service-tablet-network="true" className="space-y-3 lg:hidden">
      <ResponsiveStageSelector activeIndex={activeIndex} railRef={mobileRailRef} onSelectChapter={onSelectChapter} />

      <div
        id="responsive-network-panel"
        className="space-y-3 rounded-[1.5rem] border border-default-200/80 bg-content1/95 p-3.5 shadow-sm dark:border-obaol-400/20 dark:bg-brand-abyssal/95 sm:p-4"
      >
        <IndiaTradeNetworkMap
          activeIndex={activeIndex}
          prefersReducedMotion={prefersReducedMotion}
          compact
          isAutoPlaying={isAutoPlaying}
          onToggleAutoPlay={onToggleAutoPlay}
          onReplay={onReplay}
          onSelectChapter={onSelectChapter}
        />

        <div id="service-mobile-details">
          <ResponsibilityFlow
            service={active}
            activeIndex={activeIndex}
            prefersReducedMotion={prefersReducedMotion}
            compact
          />
        </div>

        {/* Touch-friendly progress dot strip */}
        <div className="flex items-center justify-center gap-1 md:hidden" aria-label="Service progress">
          {EXECUTION_SERVICES.map((service, index) => (
            <button
              key={service.id}
              type="button"
              aria-label={`Jump to ${service.title}`}
              onClick={() => onSelectChapter(index)}
              className="flex min-h-11 min-w-6 items-center justify-center px-0.5"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  index === activeIndex ? "w-5 bg-obaol-500" : "w-2 bg-default-300/60 dark:bg-default-400/25"
                }`}
              />
            </button>
          ))}
        </div>

        <p aria-live="polite" className="sr-only">
          Selected service: {active.title}
        </p>
      </div>
    </div>
  );
}
