import Image from "next/image";
import HeroCTA from "@/components/home/HeroCTA";
import HeroDesktopPanel from "@/components/home/HeroDesktopPanel";

export type HeroStage = {
  id: string;
  label: string;
  message: string;
  src: string;
  deliverable: string;
  phase: "Plan" | "Verify" | "Move" | "Receive";
};

export const HERO_STAGES = [
  { id: "discovery", label: "Discovery", message: "Discover verified products and reliable origin suppliers.", src: "/images/execution-flow/01-discovery.webp", deliverable: "Product coverage and origin sourcing", phase: "Plan" },
  { id: "sampling", label: "Sampling", message: "Review physical samples before committing to a trade.", src: "/images/execution-flow/02-sampling.webp", deliverable: "Physical lab and quality sample test", phase: "Plan" },
  { id: "coordination", label: "Coordination", message: "Keep every trade participant aligned on terms and responsibilities.", src: "/images/execution-flow/03-coordination.webp", deliverable: "Counterparty deal terms alignment", phase: "Plan" },
  { id: "documentation", label: "Documentation", message: "Prepare the commercial and customs documents that move trade forward.", src: "/images/execution-flow/04-documentation.webp", deliverable: "Commercial contracts and customs documents", phase: "Verify" },
  { id: "inspection", label: "Inspection Visit", message: "Verify goods and operations on the ground.", src: "/images/execution-flow/05-inspection-visit.webp", deliverable: "On-site warehouse and stock audit", phase: "Verify" },
  { id: "quality", label: "Quality Testing", message: "Test quality against the agreed specifications.", src: "/images/execution-flow/06-quality-testing.webp", deliverable: "Independent laboratory certificate", phase: "Verify" },
  { id: "packaging", label: "Packaging", message: "Prepare goods for safe, compliant shipment.", src: "/images/execution-flow/07-packaging.webp", deliverable: "Export packaging and fumigation", phase: "Move" },
  { id: "procurement", label: "Procurement", message: "Coordinate on-ground procurement and purchase execution.", src: "/images/execution-flow/08-procurement.webp", deliverable: "Batch sourcing and purchase lock", phase: "Move" },
  { id: "transport-freight", label: "Transport & Freight", message: "Coordinate inland movement, customs, and international freight milestones.", src: "/images/execution-flow/09-inland-transportation.webp", deliverable: "Tracking, customs, and bill of lading", phase: "Move" },
  { id: "buyer-approval", label: "Buyer Receipt & Approval", message: "The buyer receives the commodity, confirms specifications, and completes the handoff.", src: "/images/hero-bulk-execution-v7.webp", deliverable: "Destination acceptance and delivery record", phase: "Receive" },
] as const satisfies readonly HeroStage[];

const heroCapabilities = [
  { title: "Agro commodities", detail: "Source, verify, document, and move bulk goods." },
  { title: "Domestic + export", detail: "India-first execution for local and international trade." },
  { title: "Web + desktop", detail: "Work online or use the Windows desktop beta." },
] as const;

const phaseSummary = [
  { number: "01", label: "Plan", detail: "Source & align" },
  { number: "02", label: "Verify", detail: "Inspect & document" },
  { number: "03", label: "Move", detail: "Prepare & transport" },
  { number: "04", label: "Receive", detail: "Accept & close" },
] as const;

export default function HeroSectionServer() {
  return (
    <section className="home-hero relative overflow-hidden border-b border-[var(--public-border)] bg-[var(--public-bg)]">
      <div className="home-hero-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="public-layout-container relative grid gap-12 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(30rem,1.14fr)] lg:items-center lg:gap-14 lg:py-20 xl:gap-20">
        <div className="max-w-3xl lg:py-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-truffle dark:bg-brand-flame" aria-hidden="true" />
            <p className="home-kicker">One platform · every trade role</p>
          </div>
          <h1 className="mt-6 max-w-[13ch] text-4xl font-extrabold leading-[1.01] tracking-[-0.05em] text-brand-abyssal dark:text-brand-palladian sm:text-5xl lg:text-[4rem] xl:text-[4.45rem]">
            The Agro Bulk Trade Execution Platform.
          </h1>
          <p className="mt-6 max-w-[38rem] text-lg font-medium leading-relaxed text-foreground/72 sm:text-xl">
            OBAOL connects buyers, suppliers, and execution partners across agro sourcing, quality verification, documentation, and logistics—so every handoff moves through one accountable workflow.
          </p>
          <HeroCTA />
          <HeroDesktopPanel />

          <dl className="mt-8 grid max-w-[42rem] border-y border-[var(--public-border)] sm:grid-cols-3">
            {heroCapabilities.map((item) => (
              <div key={item.title} className="border-b border-[var(--public-border)] py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:px-5 sm:py-5 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0">
                <dt className="text-xs font-extrabold tracking-tight text-foreground">{item.title}</dt>
                <dd className="mt-1.5 text-[11px] font-medium leading-relaxed text-foreground/55">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="relative lg:pl-5 lg:pt-5">
          <div className="absolute left-0 top-0 hidden h-[calc(100%-1.25rem)] w-[calc(100%-1.25rem)] border border-brand-truffle/35 lg:block dark:border-brand-flame/35" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-2xl border border-[var(--public-border)] bg-brand-abyssal shadow-[0_24px_60px_-40px_rgba(27,38,50,0.75)]">
            <div className="relative aspect-[5/4] sm:aspect-[16/11]">
              <Image src="/images/hero-bulk-execution-v7.webp" alt="Bulk commodity trade operations coordinated across sourcing, verification, and logistics" fill priority sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-brand-abyssal/85 to-transparent px-5 pb-14 pt-5 text-brand-palladian">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em]">OBAOL execution model</span>
                <span className="rounded-full border border-white/30 bg-brand-abyssal/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-sm">Agro commodity execution</span>
              </div>
              <div className="absolute bottom-4 left-4 max-w-[17rem] border-l-2 border-brand-flame bg-brand-abyssal/88 px-4 py-3 text-brand-palladian backdrop-blur-md sm:bottom-5 sm:left-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-flame">Shared execution record</p>
                <p className="mt-1 text-sm font-bold leading-snug">Every stage keeps its owner, evidence, and next handoff visible.</p>
              </div>
            </div>

            <figcaption className="grid grid-cols-2 border-t border-white/15 bg-brand-abyssal text-brand-palladian sm:grid-cols-4">
              {phaseSummary.map((phase) => (
                <div key={phase.label} className="border-b border-r border-white/15 px-4 py-4 even:border-r-0 sm:border-b-0 sm:even:border-r sm:last:border-r-0">
                  <span className="text-[9px] font-bold tabular-nums tracking-[0.16em] text-brand-flame">{phase.number}</span>
                  <p className="mt-1 text-sm font-extrabold">{phase.label}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-brand-palladian/55">{phase.detail}</p>
                </div>
              ))}
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
