"use client";

import Image from "next/image";

export type HeroAsciiPhase = "Plan" | "Verify" | "Move" | "Receive & Approve";
type Props = { activePhase: HeroAsciiPhase; reducedMotion: boolean };

const phaseMeta: Record<HeroAsciiPhase, { slug: string; label: string; description: string }> = {
  Plan: { slug: "plan", label: "Plan", description: "Procurement and sourcing activity on the left of the shared warehouse panorama." },
  Verify: { slug: "verify", label: "Verify", description: "Inspection and quality activity near the center-left of the shared warehouse panorama." },
  Move: { slug: "move", label: "Move", description: "Loading, forklift, container, and transport activity through the center-right of the shared warehouse panorama." },
  "Receive & Approve": { slug: "receive-and-approve", label: "Receive and approve", description: "Destination receiving and approval activity on the right of the shared warehouse panorama." },
};

const overlays = Object.values(phaseMeta);

export default function HeroAsciiScenes({ activePhase, reducedMotion }: Props) {
  const active = phaseMeta[activePhase];
  return (
    <figure
      className="hero-halftone-panorama"
      data-hero-ascii-canvas="true"
      data-renderer="fixed-grid-halftone"
      data-active-scene={active.slug}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <figcaption className="sr-only" aria-live="polite">
        {active.label}: {active.description}
      </figcaption>
      <Image
        src="/images/hero-bulk-execution-v7.webp"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="(min-width: 1280px) 58vw, (min-width: 768px) 88vw, 94vw"
        className="hero-halftone-photo"
      />
      <Image
        src="/images/hero-halftone/base.webp"
        alt=""
        aria-hidden="true"
        fill
        priority
        unoptimized
        sizes="(min-width: 1280px) 58vw, (min-width: 768px) 88vw, 94vw"
        className="hero-halftone-base"
      />
      {overlays.map((phase) => (
        <Image
          key={phase.slug}
          src={`/images/hero-halftone/${phase.slug}.webp`}
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="(min-width: 1280px) 58vw, (min-width: 768px) 88vw, 94vw"
          data-phase-overlay={phase.slug}
          data-active={active.slug === phase.slug ? "true" : "false"}
          className="hero-halftone-overlay"
        />
      ))}
    </figure>
  );
}
