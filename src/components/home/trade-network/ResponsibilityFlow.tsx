"use client";

import { useEffect, useId, useState } from "react";
import { FiArrowRight, FiChevronDown } from "react-icons/fi";
import type { ServiceChapter } from "@/components/home/trade-network/executionChapters";

function FlowArrow({ label }: { label: string }) {
  return <div aria-hidden="true" className="flex shrink-0 items-center justify-center gap-2 px-1 text-obaol-700 dark:text-obaol-300">
    <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.12em] sm:inline">{label}</span>
    <FiArrowRight className="rotate-90 sm:rotate-0" size={20} />
  </div>;
}

export default function ResponsibilityFlow({ service, compact = false }: { service: ServiceChapter; compact?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  const Icon = service.icon;

  useEffect(() => setExpanded(false), [service.id]);

  return <div data-responsibility-flow={service.id} className={`relative overflow-hidden rounded-2xl border border-default-200/80 bg-background/55 ${compact ? "p-3.5" : "p-5 xl:p-6"}`}>
    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-obaol-500 via-obaol-400 to-transparent" />
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <p className="font-mono text-[10px] font-black uppercase tracking-[0.18em] text-obaol-700 dark:text-obaol-300">Responsibility handoff</p>
        <p className="mt-1 text-xs font-semibold text-foreground/60">Who acts, what they provide, and who receives the result.</p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand-abyssal" style={{ backgroundColor: service.accent }}><Icon size={18} /></span>
    </div>

    <div className="grid items-stretch gap-2 sm:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.2fr)_auto_minmax(0,1fr)] sm:gap-3">
      <article className="rounded-xl border border-default-200/80 bg-content1/85 p-3.5 dark:border-default-400/15 dark:bg-brand-blue/25">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/45">Responsible actor</p>
        <h4 className="mt-1.5 text-base font-black text-foreground">{service.responsibleActor}</h4>
      </article>
      <FlowArrow label="provides" />
      <article className="rounded-xl border border-obaol-500/35 bg-obaol-500/10 p-3.5">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-obaol-700 dark:text-obaol-300">Responsibility</p>
        <p className="mt-1.5 text-sm font-extrabold leading-snug text-foreground">{service.responsibility}</p>
      </article>
      <FlowArrow label="hands off" />
      <article className="rounded-xl border border-default-200/80 bg-content1/85 p-3.5 dark:border-default-400/15 dark:bg-brand-blue/25">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/45">Handoff outcome</p>
        <p className="mt-1.5 text-sm font-extrabold leading-snug text-foreground">{service.handoffOutcome}</p>
        <p className="mt-2 text-xs font-bold text-foreground/55">Received by {service.receivingActor}</p>
      </article>
    </div>

    <button type="button" aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded((value) => !value)} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-extrabold text-obaol-700 transition hover:bg-obaol-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 dark:text-obaol-300">
      {expanded ? "Hide supporting detail" : "Show supporting detail"}
      <FiChevronDown className={`transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
    </button>
    <div id={detailId} hidden={!expanded} className="rounded-xl border border-default-200/70 bg-content1/70 p-3 text-sm font-medium leading-relaxed text-foreground/70 dark:border-default-400/15 dark:bg-brand-blue/20">
      {service.supportingDetail}
    </div>
  </div>;
}
