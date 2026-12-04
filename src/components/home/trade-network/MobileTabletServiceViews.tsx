"use client";

import type { RefObject } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  CHAPTER_NETWORK_CONFIG,
  EXECUTION_SERVICES,
  ROLE_TAXONOMY,
  type ServiceChapter,
} from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ServiceIllustrationFrame from "@/components/home/trade-network/ServiceIllustrationFrame";

const ROLE_LABELS_BY_ID = Object.fromEntries(ROLE_TAXONOMY.map((item) => [item.id, item]));

export function getChapterModelLabel(chapterId: string): string {
  const cfg = CHAPTER_NETWORK_CONFIG[chapterId];
  if (!cfg) return "Associate Entities";
  const hasOperator = cfg.activeRoles.includes("operator");
  const hasLab = cfg.activeRoles.includes("lab");
  if (hasLab && hasOperator) return "Independent Lab & Field Operator";
  if (hasLab) return "Independent Lab & Associates";
  if (hasOperator) return "Field Operators & Associates";
  return "Associate Entities";
}

export function ParticipantLegendStrip() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-foreground/70">
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rotate-45 border border-obaol-600 bg-obaol-500/40 dark:border-obaol-400" />
        Buyers
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-obaol-500" />
        Suppliers
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-[3px] border border-obaol-600 bg-obaol-500/35 dark:border-obaol-400" />
        Associates
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-0 w-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-obaol-700 dark:border-b-obaol-300" />
        Operators
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-emerald-600 bg-emerald-500/30 dark:border-emerald-400" />
        Independent Labs
      </span>
    </div>
  );
}

export function ServiceRoleBadges({ chapterId }: { chapterId: string }) {
  const cfg = CHAPTER_NETWORK_CONFIG[chapterId] || CHAPTER_NETWORK_CONFIG.discovery;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {cfg.activeRoles.map((roleId) => {
        const roleItem = ROLE_LABELS_BY_ID[roleId];
        if (!roleItem) return null;
        return (
          <span
            key={roleId}
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
              roleId === "operator"
                ? "border border-obaol-600/30 bg-background/80 text-foreground/80 dark:border-obaol-300/30"
                : roleId === "lab"
                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                  : "bg-obaol-500/12 text-obaol-700 dark:text-obaol-300"
            }`}
          >
            {roleItem.label}
          </span>
        );
      })}
    </div>
  );
}

type ResponsiveViewsProps = {
  active: ServiceChapter;
  activeIndex: number;
  isPlaying: boolean;
  prefersReducedMotion: boolean;
  mobileRailRef: RefObject<HTMLDivElement>;
  onSelectChapter: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReplay: () => void;
};

export function MobileTabletServiceViews({
  active,
  activeIndex,
  isPlaying,
  prefersReducedMotion,
  mobileRailRef,
  onSelectChapter,
  onPrev,
  onNext,
  onTogglePlay,
  onReplay,
}: ResponsiveViewsProps) {
  return (
    <>
      <div data-service-mobile-network="true" className="space-y-4 md:hidden">
        <div className="rounded-[1.5rem] border border-default-200/80 bg-content1/95 p-3.5 shadow-sm dark:border-default-400/20 dark:bg-brand-abyssal/95">
          <IndiaTradeNetworkMap
            activeIndex={activeIndex}
            onSelectChapter={onSelectChapter}
            isPlaying={isPlaying}
            onTogglePlay={onTogglePlay}
            onReplay={onReplay}
            prefersReducedMotion={prefersReducedMotion}
            compact
            showProgressBar={false}
          />

          <div className="mt-3 grid gap-3">
            <ServiceIllustrationFrame
              service={active}
              prefersReducedMotion={prefersReducedMotion}
              className="h-44 w-full"
              sizes="100vw"
              priority
            />

            <article id="service-mobile-details" className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-obaol-700 dark:text-obaol-300">
                    {String(activeIndex + 1).padStart(2, "0")} · {active.role}
                  </p>
                  <h3 className="text-xl font-black tracking-tight text-foreground">{active.title}</h3>
                </div>
                <span className="rounded-full border border-default-300/70 px-2.5 py-0.5 text-[10px] font-bold text-foreground/70">
                  {getChapterModelLabel(active.id)}
                </span>
              </div>

              <p className="text-sm font-medium leading-relaxed text-foreground/75">{active.description}</p>

              <div className="rounded-xl border border-obaol-500/25 bg-obaol-500/10 px-3 py-2 text-xs font-bold text-obaol-700 dark:text-obaol-300">
                Outcome: {active.outcome}
              </div>

              <ServiceRoleBadges chapterId={active.id} />
            </article>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-default-200/70 pt-3 dark:border-default-400/15">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous service"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-default-300/80 bg-background/80 px-3 text-xs font-bold text-foreground"
            >
              <FiChevronLeft size={16} />
              <span>Prev</span>
            </button>

            <div className="flex flex-1 items-center justify-center gap-0.5" aria-label="Service progress">
              {EXECUTION_SERVICES.map((service, index) => (
                <button
                  key={service.id}
                  type="button"
                  aria-label={`Select ${service.title}`}
                  onClick={() => onSelectChapter(index)}
                  className="flex min-h-[44px] items-center justify-center px-0.5"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      index === activeIndex ? "w-5 bg-obaol-500" : "w-2 bg-default-300/70 dark:bg-default-400/25"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next service"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-default-300/80 bg-background/80 px-3 text-xs font-bold text-foreground"
            >
              <span>Next</span>
              <FiChevronRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={mobileRailRef}
          data-service-mobile-selector="true"
          role="tablist"
          aria-label="Execution network services"
          className="flex snap-x gap-2 overflow-x-auto pb-1.5"
        >
          {EXECUTION_SERVICES.map((service, index) => {
            const isSelected = index === activeIndex;
            const Icon = service.icon;
            return (
              <button
                key={service.id}
                type="button"
                role="tab"
                data-service-piece={service.id}
                data-service-selected={isSelected ? "true" : "false"}
                aria-selected={isSelected}
                aria-controls="service-mobile-details"
                onClick={() => onSelectChapter(index)}
                className={`inline-flex shrink-0 snap-start items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                  isSelected
                    ? "border-obaol-500 bg-obaol-500/12 text-foreground shadow-sm dark:border-obaol-400"
                    : "border-default-200/80 bg-content1/70 text-foreground/70"
                }`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-brand-abyssal"
                  style={{ backgroundColor: isSelected ? service.accent : "var(--brand-oatmeal)" }}
                >
                  <Icon size={12} />
                </span>
                <span className="font-mono text-[10px] font-black text-obaol-700 dark:text-obaol-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="whitespace-nowrap text-xs font-extrabold">{service.title}</span>
              </button>
            );
          })}
        </div>
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          Selected service: {active.title}. {active.description} Outcome: {active.outcome}.
        </p>
      </div>

      <div data-service-tablet-network="true" className="hidden space-y-4 md:block lg:hidden">
        <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Tablet service selector">
          {EXECUTION_SERVICES.map((service, index) => {
            const isSelected = index === activeIndex;
            const Icon = service.icon;
            return (
              <button
                key={service.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectChapter(index)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition ${
                  isSelected
                    ? "border-obaol-500 bg-content1 shadow-sm dark:border-obaol-400"
                    : "border-default-200/60 bg-content1/45 opacity-75 hover:opacity-100"
                }`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-brand-abyssal"
                  style={{ backgroundColor: isSelected ? service.accent : "var(--brand-oatmeal)" }}
                >
                  <Icon size={12} />
                </span>
                <span className="truncate text-xs font-extrabold text-foreground">
                  {String(index + 1).padStart(2, "0")} {service.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-[1.75rem] border border-default-200/80 bg-content1/95 p-4 shadow-sm dark:border-default-400/20 dark:bg-brand-abyssal/95">
          <div className="grid grid-cols-[1.35fr_0.95fr] gap-5 items-stretch">
            <IndiaTradeNetworkMap
              activeIndex={activeIndex}
              onSelectChapter={onSelectChapter}
              isPlaying={isPlaying}
              onTogglePlay={onTogglePlay}
              onReplay={onReplay}
              prefersReducedMotion={prefersReducedMotion}
            />

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-default-200/70 bg-background/60 p-4 dark:border-default-400/15">
              <ServiceIllustrationFrame
                service={active}
                prefersReducedMotion={prefersReducedMotion}
                className="h-48 w-full"
                sizes="340px"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-black uppercase tracking-wider text-obaol-700 dark:text-obaol-300">
                    {active.role}
                  </span>
                  <span className="rounded-full border border-default-300/70 px-2 py-0.5 text-[10px] font-bold text-foreground/65">
                    {getChapterModelLabel(active.id)}
                  </span>
                </div>
                <h3 className="text-xl font-black tracking-tight text-foreground">{active.title}</h3>
                <p className="text-xs font-medium leading-relaxed text-foreground/75">{active.description}</p>
                <div className="rounded-xl border border-obaol-500/25 bg-obaol-500/10 px-3 py-2 text-xs font-bold text-obaol-700 dark:text-obaol-300">
                  Outcome: {active.outcome}
                </div>
              </div>

              <ParticipantLegendStrip />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
