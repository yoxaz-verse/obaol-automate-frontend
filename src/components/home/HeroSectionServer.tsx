import Image from "next/image";
import HeroCTA from "@/components/home/HeroCTA";
import HeroTradeScene from "./HeroTradeScene";
import styles from "./TradeHero.module.css";

export type HeroStage = {
  id: string;
  label: string;
  message: string;
  evidence: { title: string; fields: readonly (readonly [string, string])[] };
  deliverable: string;
  phase: "Plan" | "Verify" | "Move" | "Receive";
};

export const HERO_STAGES = [
  { id: "discovery", label: "Discovery", message: "Discover verified products and reliable origin suppliers.", evidence: { title: "Sourcing shortlist", fields: [["Commodity", "Whole black pepper"], ["Supplier review", "Two verified leads"], ["Origin", "Kerala, India"]] }, deliverable: "Product coverage and origin sourcing", phase: "Plan" },
  { id: "sampling", label: "Sampling", message: "Review physical samples before committing to a trade.", evidence: { title: "Sample review", fields: [["Sample ID", "PL-082"], ["Sample condition", "Sealed on receipt"], ["Buyer decision", "Proceed to lab testing"]] }, deliverable: "Physical lab and quality sample test", phase: "Plan" },
  { id: "coordination", label: "Coordination", message: "Keep every trade participant aligned on terms and responsibilities.", evidence: { title: "Trade terms summary", fields: [["Quantity", "10,000 kg"], ["Buyer action", "Confirm grade and tolerance"], ["Supplier action", "Confirm dispatch window"]] }, deliverable: "Counterparty deal terms alignment", phase: "Plan" },
  { id: "documentation", label: "Documentation", message: "Prepare the commercial and customs documents that move trade forward.", evidence: { title: "Document checklist", fields: [["Commercial invoice", "Draft reviewed"], ["Packing list", "Ready for final weights"], ["Certificate of origin", "Requested"]] }, deliverable: "Commercial contracts and customs documents", phase: "Verify" },
  { id: "inspection", label: "Inspection Visit", message: "Verify goods and operations on the ground.", evidence: { title: "Inspection findings", fields: [["Lot checked", "BP-082"], ["Stock count", "400 bags counted"], ["Storage condition", "Dry pallets, clear of floor"]] }, deliverable: "On-site warehouse and stock audit", phase: "Verify" },
  { id: "quality", label: "Quality Testing", message: "Test quality against the agreed specifications.", evidence: { title: "Lab result summary", fields: [["Sample ID", "PL-082"], ["Moisture", "10.8% measured"], ["Buyer specification", "12% maximum moisture"]] }, deliverable: "Independent laboratory certificate", phase: "Verify" },
  { id: "packaging", label: "Packaging", message: "Prepare goods for safe, compliant shipment.", evidence: { title: "Packing specification", fields: [["Pack format", "25 kg lined woven bags"], ["Seal", "Stitched closure"], ["Label check", "Product, lot, net weight, origin"]] }, deliverable: "Export packaging and fumigation", phase: "Move" },
  { id: "procurement", label: "Procurement", message: "Coordinate on-ground procurement and purchase execution.", evidence: { title: "Purchase confirmation", fields: [["Assigned lot", "BP-082"], ["Committed quantity", "400 × 25 kg bags"], ["Pickup", "Confirmed with supplier"]] }, deliverable: "Batch sourcing and purchase lock", phase: "Move" },
  { id: "transport-freight", label: "Transport & Freight", message: "Coordinate inland movement, customs, and international freight milestones.", evidence: { title: "Shipment milestones", fields: [["Inland pickup", "Completed"], ["Customs release", "Recorded"], ["Bill of lading", "Issued"]] }, deliverable: "Tracking, customs, and bill of lading", phase: "Move" },
  { id: "buyer-approval", label: "Buyer Receipt & Approval", message: "The buyer receives the commodity, confirms specifications, and completes the handoff.", evidence: { title: "Goods receipt", fields: [["Received", "400 bags at destination"], ["Condition", "Seals intact"], ["Buyer decision", "Accepted and recorded"]] }, deliverable: "Destination acceptance and delivery record", phase: "Receive" },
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
              src="/images/trade-hero/globe-loading.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 29vw, 55vw"
              className={styles.scenePoster}
            />
          }>
            <svg
              className={styles.dock}
              viewBox="0 0 1600 533"
              preserveAspectRatio="xMidYMax meet"
              role="img"
              aria-label="A lit dock platform displaying grain and green cardamom, with stacked shipping containers, a port crane, and a cargo ship."
            >
              <defs>
                <image id="trade-dock-source" href="/images/trade-hero/freight-foreground-cardamom.webp" width="1600" height="533" />
                <path id="trade-dock-spices" d="M66 361 124 356 102 332 103 287 116 272 117 208 169 208 204 231 210 107 250 74 348 30 415 36 493 84 501 145 488 184 539 151 605 151 676 188 687 238 689 279 744 280 772 298 773 329 785 346 810 334 811 357 795 385 772 403 777 417 626 428 443 426 300 414 82 410Z" />
                <path id="trade-dock-containers" d="M770 205 924 184 1048 202 1168 212 1167 405 1057 414 777 417 772 403 795 385 811 357 810 334 785 346 773 329Z" />
                <path id="trade-dock-crane" d="M1058 184 1238 85 1280 86 1449 174 1450 203 1300 204 1302 353 1308 390 1177 390 1177 351 1189 204 1058 204Z" />
                <path id="trade-dock-ship" d="M1307 303 1320 258 1371 220 1434 273 1500 280 1510 244 1534 246 1542 294 1580 302 1557 356 1560 398 1300 396 1302 349Z" />
                <clipPath id="trade-dock-spices-clip"><use href="#trade-dock-spices" /></clipPath>
                <clipPath id="trade-dock-containers-clip"><use href="#trade-dock-containers" /></clipPath>
                <clipPath id="trade-dock-crane-clip"><use href="#trade-dock-crane" /></clipPath>
                <clipPath id="trade-dock-ship-clip"><use href="#trade-dock-ship" /></clipPath>
                <mask id="trade-dock-platform-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="533">
                  <rect width="1600" height="533" fill="white" />
                  <g fill="black">
                    <use href="#trade-dock-spices" />
                    <use href="#trade-dock-containers" />
                    <use href="#trade-dock-crane" />
                    <use href="#trade-dock-ship" />
                  </g>
                </mask>
              </defs>
              <use data-dock-layer="platform" href="#trade-dock-source" mask="url(#trade-dock-platform-mask)" />
              <g data-dock-layer="spices" className={styles.dockItem}>
                <use className={styles.dockItemImage} href="#trade-dock-source" clipPath="url(#trade-dock-spices-clip)" />
                <use className={styles.dockHitArea} href="#trade-dock-spices" fill="transparent" />
              </g>
              <g data-dock-layer="containers" className={styles.dockItem}>
                <use className={styles.dockItemImage} href="#trade-dock-source" clipPath="url(#trade-dock-containers-clip)" />
                <use className={styles.dockHitArea} href="#trade-dock-containers" fill="transparent" />
              </g>
              <g data-dock-layer="crane" className={styles.dockItem}>
                <use className={styles.dockItemImage} href="#trade-dock-source" clipPath="url(#trade-dock-crane-clip)" />
                <use className={styles.dockHitArea} href="#trade-dock-crane" fill="transparent" />
              </g>
              <g data-dock-layer="ship" className={styles.dockItem}>
                <use className={styles.dockItemImage} href="#trade-dock-source" clipPath="url(#trade-dock-ship-clip)" />
                <use className={styles.dockHitArea} href="#trade-dock-ship" fill="transparent" />
              </g>
            </svg>
          </HeroTradeScene>
        </figure>
      </div>
    </section>
  );
}
