"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { HeroStage } from "@/components/home/HeroSectionServer";

const phases = ["Plan", "Verify", "Move", "Receive"] as const;

export default function WorkflowExplorer({ stages }: { stages: readonly HeroStage[] }) {
  const [activePhase, setActivePhase] = useState<(typeof phases)[number]>("Plan");
  const [activeStageId, setActiveStageId] = useState(stages[0]?.id ?? "");
  const phaseStages = useMemo(() => stages.filter((stage) => stage.phase === activePhase), [activePhase, stages]);
  const activeStage = phaseStages.find((stage) => stage.id === activeStageId) ?? phaseStages[0];

  const selectPhase = (phase: (typeof phases)[number]) => {
    setActivePhase(phase);
    setActiveStageId(stages.find((stage) => stage.phase === phase)?.id ?? "");
  };

  return (
    <div className="mt-10">
      <div className="hidden border-y border-[var(--public-border)] md:grid md:grid-cols-4" role="tablist" aria-label="Trade workflow phases">
        {phases.map((phase, index) => {
          const selected = phase === activePhase;
          const count = stages.filter((stage) => stage.phase === phase).length;
          return (
            <button key={phase} type="button" role="tab" aria-selected={selected} aria-controls="workflow-phase-panel" onClick={() => selectPhase(phase)} className={`min-h-20 border-r border-[var(--public-border)] px-5 py-4 text-left last:border-r-0 ${selected ? "bg-brand-abyssal text-brand-palladian dark:bg-brand-flame dark:text-brand-abyssal" : "bg-[var(--public-surface)] text-foreground hover:bg-default-100"}`}>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] opacity-60">0{index + 1} · {count} {count === 1 ? "stage" : "stages"}</span>
              <span className="mt-1 block text-lg font-extrabold">{phase}</span>
            </button>
          );
        })}
      </div>

      {activeStage && (
        <div id="workflow-phase-panel" role="tabpanel" className="hidden border-x border-b border-[var(--public-border)] bg-[var(--public-surface)] md:grid md:grid-cols-[18rem_1fr]">
          <div className="border-r border-[var(--public-border)] p-4">
            {phaseStages.map((stage, index) => (
              <button key={stage.id} type="button" onClick={() => setActiveStageId(stage.id)} className={`flex min-h-12 w-full items-center gap-3 border-b border-[var(--public-border)] px-3 py-3 text-left text-sm font-bold last:border-b-0 ${stage.id === activeStage.id ? "text-brand-truffle dark:text-brand-flame" : "text-foreground/65 hover:text-foreground"}`}>
                <span className="text-xs tabular-nums opacity-50">{String(index + 1).padStart(2, "0")}</span>
                {stage.label}
              </button>
            ))}
          </div>
          <article className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)]">
            <div className="flex flex-col justify-center p-8 lg:p-10">
              <p className="home-kicker">{activeStage.phase} · {activeStage.label}</p>
              <h3 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-foreground">{activeStage.message}</h3>
              <p className="mt-8 border-l-2 border-brand-truffle pl-4 text-sm font-semibold leading-relaxed text-foreground/65 dark:border-brand-flame">Deliverable: {activeStage.deliverable}</p>
            </div>
            <div className="relative min-h-80 border-l border-[var(--public-border)]">
              <Image src={activeStage.src} alt="" fill sizes="40vw" className="object-cover" />
            </div>
          </article>
        </div>
      )}

      <div className="space-y-3 md:hidden">
        {phases.map((phase, phaseIndex) => (
          <details key={phase} className="group border border-[var(--public-border)] bg-[var(--public-surface)]" open={phaseIndex === 0}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 py-3 font-extrabold marker:hidden">
              <span><span className="mr-3 text-xs text-foreground/40">0{phaseIndex + 1}</span>{phase}</span>
              <span aria-hidden="true" className="text-xl font-light group-open:rotate-45">+</span>
            </summary>
            <div className="border-t border-[var(--public-border)]">
              {stages.filter((stage) => stage.phase === phase).map((stage) => (
                <article key={stage.id} className="border-b border-[var(--public-border)] p-5 last:border-b-0">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-truffle dark:text-brand-flame">{stage.label}</p>
                  <h3 className="mt-2 text-lg font-extrabold text-foreground">{stage.message}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/65">Deliverable: {stage.deliverable}</p>
                </article>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
