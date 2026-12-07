import HeroCTA from "@/components/home/HeroCTA";
import HeroStageExplorer, { type HeroStage } from "@/components/home/HeroStageExplorer";

export const HERO_STAGES = [
  { id: "discovery", label: "Discovery", message: "Discover verified products and reliable origin suppliers.", src: "/images/execution-flow/01-discovery.webp", deliverable: "Product Coverage & Origin Sourcing", phase: "Plan" },
  { id: "sampling", label: "Sampling", message: "Review physical samples before committing to a trade.", src: "/images/execution-flow/02-sampling.webp", deliverable: "Physical Lab & Quality Sample Test", phase: "Plan" },
  { id: "coordination", label: "Coordination", message: "Keep every trade partner aligned in real-time.", src: "/images/execution-flow/03-coordination.webp", deliverable: "Counterparty Deal Terms Alignment", phase: "Plan" },
  { id: "documentation", label: "Documentation", message: "Prepare digital trade documents that move trade forward.", src: "/images/execution-flow/04-documentation.webp", deliverable: "Commercial Contracts & Customs Docs", phase: "Verify" },
  { id: "inspection", label: "Inspection Visit", message: "Verify goods and operations on the ground.", src: "/images/execution-flow/05-inspection-visit.webp", deliverable: "On-Site Warehouse & Stock Audit", phase: "Verify" },
  { id: "quality", label: "Quality Testing", message: "Test quality against your exact specs & requirements.", src: "/images/execution-flow/06-quality-testing.webp", deliverable: "Independent Lab COA Certificate", phase: "Verify" },
  { id: "packaging", label: "Packaging", message: "Prepare goods for safe, compliant shipment.", src: "/images/execution-flow/07-packaging.webp", deliverable: "Standard Export Packaging & Fumigation", phase: "Move" },
  { id: "procurement", label: "Procurement", message: "Get on-ground procurement assistance & execution.", src: "/images/execution-flow/08-procurement.webp", deliverable: "Batch Sourcing & Purchase Lock", phase: "Move" },
  { id: "transport-freight", label: "Transport & Freight", message: "Coordinate inland movement, customs, and international freight milestones.", src: "/images/execution-flow/09-inland-transportation.webp", deliverable: "Tracking, Customs & Bill of Lading", phase: "Move" },
  { id: "buyer-approval", label: "Buyer Receipt & Approval", message: "The overseas buyer receives the delivered commodity, confirms specifications, and approves the import handoff.", src: "/images/hero-bulk-execution-v7.webp", deliverable: "Destination Acceptance & Delivery Record", phase: "Receive & Approve" },
] as const satisfies readonly HeroStage[];

export default function HeroSectionServer() {
  return (
    <section data-natural-scroll-hero="true" className="relative overflow-hidden border-b border-[var(--public-border)] bg-[var(--public-bg)] pb-12 pt-10 sm:pt-12 xl:py-14">
      <div aria-hidden="true" className="execution-grid pointer-events-none absolute inset-0" />
      <div className="public-layout-container relative z-30 mx-auto w-full max-w-[96rem] px-6 sm:px-12">
        <div
          data-hero-centered-layout="true"
          className="mx-auto grid w-full max-w-[90rem] gap-10 xl:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] xl:items-center xl:gap-14"
        >
          <div className="max-w-3xl space-y-5 xl:max-w-none xl:py-2">
            <div className="inline-flex items-center gap-2.5 border-y border-[var(--public-border)] py-2">
              <span aria-hidden="true" className="font-mono text-sm font-black text-[var(--public-accent)]">[01]</span>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--public-muted)] sm:text-xs">
                One platform. Every trade role.
              </span>
            </div>

            {/* Main Title */}
            <div className="space-y-3.5">
              <h1 className="max-w-[16ch] text-4xl font-black leading-[1.02] tracking-[-0.045em] text-brand-abyssal dark:text-brand-palladian sm:text-5xl md:text-[3.35rem] xl:text-[3.65rem]">
                Bulk trade, coordinated from requirement to receipt.
              </h1>
              <p className="text-lg font-bold tracking-tight text-foreground/90 sm:text-xl lg:text-[1.35rem] leading-snug">
                The B2B bulk trade execution platform for agricultural commodities across{" "}
                <span className="text-obaol-600 dark:text-obaol-400 font-extrabold">
                  India & global export markets
                </span>
                .
              </p>
            </div>

            <p className="max-w-xl text-base font-medium leading-relaxed text-foreground/80 sm:text-lg lg:text-[1.05rem]">Buyers, bulk suppliers, and independent execution partners coordinate domestic and international commodity trade through shared technology, clear handoffs, and visible progress.</p>

            <HeroCTA />
          </div>

          <HeroStageExplorer />
        </div>

      </div>
    </section>
  );
}
