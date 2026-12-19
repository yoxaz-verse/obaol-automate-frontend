import Image from "next/image";
import HeroCTA from "@/components/home/HeroCTA";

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

export default function HeroSectionServer() {
  return (
    <section className="home-hero border-b border-[var(--public-border)] bg-[var(--public-bg)]">
      <div className="public-layout-container grid gap-10 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(28rem,1.08fr)] lg:items-center lg:gap-16 lg:py-20">
        <div className="max-w-3xl">
          <p className="home-kicker">One platform · every trade role</p>
          <h1 className="mt-5 max-w-[14ch] text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-brand-abyssal dark:text-brand-palladian sm:text-5xl lg:text-[4rem]">
            The B2B Bulk Trade Execution Platform.
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-foreground/75 sm:text-xl">
            OBAOL gives buyers, suppliers, and execution partners one shared system for domestic and international agricultural commodity trade.
          </p>
          <HeroCTA />
        </div>

        <figure className="relative overflow-hidden rounded-2xl border border-[var(--public-border)] bg-brand-abyssal">
          <div className="relative aspect-[5/4] sm:aspect-[4/3]">
            <Image src="/images/hero-bulk-execution-v7.webp" alt="Bulk commodity trade operations coordinated across sourcing, verification, and logistics" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <figcaption className="grid gap-2 border-t border-white/15 bg-brand-abyssal px-5 py-4 text-brand-palladian sm:grid-cols-[1fr_auto] sm:items-center">
            <span className="text-sm font-bold">A visible operating record from requirement to receipt</span>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-palladian/60">India-first · export-ready</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
