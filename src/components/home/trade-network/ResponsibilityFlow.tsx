"use client";

import { useEffect, useId, useState } from "react";
import { FiArrowRight, FiChevronDown } from "react-icons/fi";
import { EXECUTION_SERVICES, ROLE_TAXONOMY, CHAPTER_NETWORK_CONFIG, type ServiceChapter } from "@/components/home/trade-network/executionChapters";
import ServiceIllustrationFrame from "@/components/home/trade-network/ServiceIllustrationFrame";

const ROLE_LABELS_BY_ID = Object.fromEntries(ROLE_TAXONOMY.map((item) => [item.id, item]));

export function ServiceRoleBadges({ chapterId }: { chapterId: string }) {
  const cfg = CHAPTER_NETWORK_CONFIG[chapterId] || CHAPTER_NETWORK_CONFIG.discovery;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Participants in this stage">
      {cfg.activeRoles.map((roleId) => {
        const roleItem = ROLE_LABELS_BY_ID[roleId];
        if (!roleItem) return null;
        return (
          <span
            key={roleId}
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
              roleId === "operator"
                ? "border border-obaol-600/30 bg-background/80 text-foreground/85 dark:border-obaol-300/30"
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

export default function ResponsibilityFlow({
  service,
  activeIndex,
  prefersReducedMotion,
  compact = false,
}: {
  service: ServiceChapter;
  activeIndex: number;
  prefersReducedMotion: boolean;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  const Icon = service.icon;

  useEffect(() => setExpanded(false), [service.id]);

  return (
    <article
      data-responsibility-flow={service.id}
      data-active-step-summary="true"
      aria-live="polite"
      className={`rounded-2xl border border-default-200/80 bg-background/60 dark:border-default-400/15 dark:bg-brand-blue/20 ${
        compact ? "p-3.5" : "p-4 xl:p-5"
      }`}
    >
      <div className="grid gap-4 md:grid-cols-[13.5rem_minmax(0,1fr)] md:items-stretch">
        {/* Restored stage illustration artwork */}
        <ServiceIllustrationFrame
          service={service}
          prefersReducedMotion={prefersReducedMotion}
          className={compact ? "h-44 w-full md:h-full md:min-h-[11.5rem]" : "h-44 w-full md:h-full md:min-h-[12.5rem]"}
          sizes={compact ? "(max-width: 767px) 100vw, 220px" : "240px"}
          priority={activeIndex === 0}
        />

        {/* Active stage summary + Responsibility Handoff */}
        <div className="flex min-w-0 flex-col justify-between gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-brand-abyssal"
                style={{ backgroundColor: service.accent }}
              >
                <Icon size={15} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-obaol-700 dark:text-obaol-300">
                  Step {String(activeIndex + 1).padStart(2, "0")} of {String(EXECUTION_SERVICES.length).padStart(2, "0")} · {service.role}
                </p>
                <h3 className="truncate text-lg font-black tracking-tight text-foreground">
                  {service.title}
                </h3>
              </div>
            </div>
            <ServiceRoleBadges chapterId={service.id} />
          </div>

          <div className="grid items-stretch gap-2 sm:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.15fr)_auto_minmax(0,1fr)]">
            <div className="rounded-xl border border-default-200/80 bg-content1/85 p-2.5 dark:border-default-400/15 dark:bg-brand-abyssal/60">
              <p className="text-[9.5px] font-black uppercase tracking-[0.12em] text-foreground/45">Responsible actor</p>
              <p className="mt-1 text-xs font-black text-foreground">{service.responsibleActor}</p>
            </div>
            <div aria-hidden="true" className="flex items-center justify-center text-obaol-600 dark:text-obaol-400">
              <FiArrowRight className="rotate-90 sm:rotate-0" size={16} />
            </div>
            <div className="rounded-xl border border-obaol-500/35 bg-obaol-500/10 p-2.5">
              <p className="text-[9.5px] font-black uppercase tracking-[0.12em] text-obaol-700 dark:text-obaol-300">Responsibility</p>
              <p className="mt-1 text-xs font-bold leading-snug text-foreground">{service.responsibility}</p>
            </div>
            <div aria-hidden="true" className="flex items-center justify-center text-obaol-600 dark:text-obaol-400">
              <FiArrowRight className="rotate-90 sm:rotate-0" size={16} />
            </div>
            <div className="rounded-xl border border-default-200/80 bg-content1/85 p-2.5 dark:border-default-400/15 dark:bg-brand-abyssal/60">
              <p className="text-[9.5px] font-black uppercase tracking-[0.12em] text-foreground/45">Handoff outcome</p>
              <p className="mt-1 text-xs font-bold leading-snug text-foreground">{service.handoffOutcome}</p>
              <p className="mt-1 text-[10px] font-semibold text-foreground/55">Received by {service.receivingActor}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-obaol-700 dark:text-obaol-300">
              {service.outcome}
            </p>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={detailId}
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-extrabold text-obaol-700 transition hover:bg-obaol-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 dark:text-obaol-300"
            >
              <span>{expanded ? "Hide supporting detail" : "Show supporting detail"}</span>
              <FiChevronDown className={`transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </div>

          <div
            id={detailId}
            hidden={!expanded}
            className="rounded-xl border border-default-200/70 bg-content1/75 p-3 text-xs font-medium leading-relaxed text-foreground/75 dark:border-default-400/15 dark:bg-brand-abyssal/50"
          >
            {service.supportingDetail}
          </div>
        </div>
      </div>
    </article>
  );
}
