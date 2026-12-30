import Image from "next/image";
import HeroCTA from "@/components/home/HeroCTA";
import HeroTradeScene from "./HeroTradeScene";
import styles from "./TradeHero.module.css";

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
    <section className={`home-hero relative overflow-hidden border-b border-[var(--public-border)] ${styles.hero}`}>
      <div className="home-hero-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="public-layout-container relative grid gap-6 px-6 pb-8 pt-12 sm:px-12 sm:py-14 lg:grid-cols-[minmax(0,0.81fr)_minmax(0,1.19fr)] lg:items-center lg:gap-8 lg:py-14 xl:gap-12">
        <div className="max-w-3xl lg:py-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-truffle dark:bg-brand-flame" aria-hidden="true" />
            <p className="home-kicker">One platform · every trade role</p>
          </div>
          <h1 className="mt-6 max-w-[14ch] text-4xl font-extrabold leading-[1.01] tracking-[-0.05em] text-brand-abyssal dark:text-brand-palladian sm:text-5xl lg:text-[4rem] xl:text-[4.45rem]">
            The <span className="text-brand-truffle dark:text-brand-flame">Agro Bulk Trade</span> Execution Platform.
          </h1>
          <p className="mt-6 max-w-[38rem] text-lg font-medium leading-relaxed text-foreground/72 sm:text-xl">
            OBAOL connects buyers, suppliers, and execution partners across agro sourcing, quality verification, documentation, and logistics—so every handoff moves through one accountable workflow.
          </p>
          <HeroCTA />
        </div>

        <figure className={styles.scene}>
          <HeroTradeScene poster={
            <Image
              src="/images/trade-hero/global-export-globe-still.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 29vw, 55vw"
              className={styles.scenePoster}
            />
          }>
            <div className={styles.dock}>
              <div className={styles.dockPlatform}>
                <Image
                  src="/images/trade-hero/dock-platform.webp"
                  alt="A lit dock platform displaying grain, green cardamom, and bowls of spices."
                  fill
                  priority
                  sizes="(min-width: 1024px) 44vw, 80vw"
                />
              </div>
              <div className={styles.dockContainers}>
                <Image
                  src="/images/trade-hero/dock-containers.webp"
                  alt="Stacked shipping containers"
                  fill
                  priority
                  sizes="(min-width: 1024px) 12vw, 22vw"
                />
              </div>
              <div className={styles.dockCrane}>
                <Image
                  src="/images/trade-hero/dock-crane.webp"
                  alt="Port crane"
                  fill
                  priority
                  sizes="(min-width: 1024px) 12vw, 21vw"
                />
              </div>
              <div className={styles.dockShip}>
                <Image
                  src="/images/trade-hero/dock-ship.webp"
                  alt="Cargo ship in the water beside the dock"
                  fill
                  priority
                  sizes="(min-width: 1024px) 17vw, 30vw"
                />
              </div>
            </div>
          </HeroTradeScene>
        </figure>
      </div>
    </section>
  );
}
