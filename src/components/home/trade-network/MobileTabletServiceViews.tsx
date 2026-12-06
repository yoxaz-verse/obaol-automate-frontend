"use client";

import type { RefObject } from "react";
import { CHAPTER_NETWORK_CONFIG, EXECUTION_SERVICES, ROLE_TAXONOMY, type ServiceChapter } from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ResponsibilityFlow from "@/components/home/trade-network/ResponsibilityFlow";

const ROLE_LABELS_BY_ID = Object.fromEntries(ROLE_TAXONOMY.map((item) => [item.id, item]));

export function ServiceRoleBadges({ chapterId }: { chapterId: string }) {
  const cfg = CHAPTER_NETWORK_CONFIG[chapterId] || CHAPTER_NETWORK_CONFIG.discovery;
  return <div className="flex flex-wrap items-center gap-1.5" aria-label="Participants in this stage">{cfg.activeRoles.map((roleId) => {
    const roleItem = ROLE_LABELS_BY_ID[roleId];
    if (!roleItem) return null;
    return <span key={roleId} className={`rounded-md px-2 py-1 text-[10px] font-bold ${roleId === "operator" ? "border border-obaol-600/30 bg-background/80 text-foreground/80 dark:border-obaol-300/30" : roleId === "lab" ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-obaol-500/12 text-obaol-700 dark:text-obaol-300"}`}>{roleItem.label}</span>;
  })}</div>;
}

export function ActiveStepSummary({ active, activeIndex }: { active: ServiceChapter; activeIndex: number }) {
  const Icon = active.icon;
  return <article data-active-step-summary="true" aria-live="polite" className="grid gap-3 border-t border-default-200/70 pt-4 dark:border-default-400/15 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
    <div className="min-w-0">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-brand-abyssal" style={{ backgroundColor: active.accent }}><Icon size={15} /></span>
        <div>
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-obaol-700 dark:text-obaol-300">Step {String(activeIndex + 1).padStart(2, "0")} of {String(EXECUTION_SERVICES.length).padStart(2, "0")}</p>
          <h3 className="text-lg font-black tracking-tight text-foreground sm:text-xl">{active.title}</h3>
        </div>
      </div>
      <p className="mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-foreground/80"><span className="font-black">{active.responsibleActor}</span> — {active.responsibility}</p>
      <p className="mt-2 text-xs font-extrabold text-obaol-700 dark:text-obaol-300">Handoff: {active.handoffOutcome}</p>
    </div>
    <ServiceRoleBadges chapterId={active.id} />
  </article>;
}

function ResponsiveStageSelector({ activeIndex, railRef, onSelectChapter }: { activeIndex: number; railRef: RefObject<HTMLDivElement>; onSelectChapter: (index: number) => void }) {
  return <div ref={railRef} data-service-mobile-selector="true" role="tablist" aria-label="Execution stages" className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {EXECUTION_SERVICES.map((service, index) => {
      const selected = index === activeIndex;
      return <button key={service.id} type="button" role="tab" data-service-piece={service.id} data-service-selected={selected ? "true" : "false"} aria-selected={selected} aria-controls="responsive-network-panel" onClick={() => onSelectChapter(index)} className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 ${selected ? "border-obaol-500 bg-obaol-500/12 text-foreground shadow-sm dark:border-obaol-400" : "border-default-200/80 bg-content1/65 text-foreground/65"}`}>
        <span className="font-mono text-[10px] font-black text-obaol-700 dark:text-obaol-300">{String(index + 1).padStart(2, "0")}</span>
        <span className="whitespace-nowrap text-xs font-extrabold">{service.title}</span>
      </button>;
    })}
  </div>;
}

type ResponsiveViewsProps = { active: ServiceChapter; activeIndex: number; prefersReducedMotion: boolean; mobileRailRef: RefObject<HTMLDivElement>; onSelectChapter: (index: number) => void };

export function MobileTabletServiceViews({ active, activeIndex, prefersReducedMotion, mobileRailRef, onSelectChapter }: ResponsiveViewsProps) {
  return <div data-service-mobile-network="true" data-service-tablet-network="true" className="space-y-3 lg:hidden">
    <ResponsiveStageSelector activeIndex={activeIndex} railRef={mobileRailRef} onSelectChapter={onSelectChapter} />
    <div id="responsive-network-panel" className="rounded-[1.5rem] border border-default-200/80 bg-content1/95 p-3.5 shadow-sm dark:border-default-400/20 dark:bg-brand-abyssal/95 sm:p-4">
      {active.visualMode === "responsibility-flow"
        ? <ResponsibilityFlow service={active} compact />
        : <IndiaTradeNetworkMap activeIndex={activeIndex} prefersReducedMotion={prefersReducedMotion} compact />}
      <div className="mt-4"><ActiveStepSummary active={active} activeIndex={activeIndex} /></div>
    </div>
  </div>;
}
