"use client";

export type HeroAsciiPhase = "Plan" | "Verify" | "Move" | "Receive & Approve";

type HeroAsciiScenesProps = {
  activePhase: HeroAsciiPhase;
  reducedMotion: boolean;
};

const sceneMeta: Record<HeroAsciiPhase, { slug: string; label: string; description: string }> = {
  Plan: {
    slug: "plan",
    label: "Plan",
    description: "Buyer and supplier review the commodity requirement, origins, quantity, specification, and sample plan.",
  },
  Verify: {
    slug: "verify",
    label: "Verify",
    description: "An independent inspector samples warehouse stock while quality evidence and the certificate of analysis are checked.",
  },
  Move: {
    slug: "move",
    label: "Move",
    description: "Export-ready commodity bags are loaded into a container while clearance, tracking, and shipping documents progress.",
  },
  "Receive & Approve": {
    slug: "receive-and-approve",
    label: "Receive & approve",
    description: "The destination buyer checks delivered cargo, confirms quantity and condition, and records acceptance.",
  },
};

function Person({ x, y, flip = false, accent = false }: { x: number; y: number; flip?: boolean; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="0" cy="-38" r="11" className={accent ? "ascii-fill-accent" : "ascii-fill-ink"} />
      <path d="M-13-23 Q0-31 13-23 L17 17 L-16 17 Z" className="ascii-fill-glyph" />
      <path d="M-8 17 L-11 53 M9 17 L14 53 M-12-12 L-38 8 M13-10 L37 2" className="ascii-stroke-ink" />
      <path d="M-8-44 Q0-52 9-44" className="ascii-stroke-accent" />
    </g>
  );
}

function CommodityBags({ x, y, count = 4 }: { x: number; y: number; count?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: count }).map((_, index) => {
        const row = index > 2 ? 1 : 0;
        const column = row ? index - 3 : index;
        return (
          <g key={index} transform={`translate(${column * 45 + row * 22} ${row * -43})`}>
            <path d="M4 0 Q20-8 36 0 L41 33 Q38 45 20 47 Q2 45-1 33 Z" className="ascii-fill-glyph-light ascii-stroke-ink" />
            <path d="M7 7 Q20 12 34 7 M6 31 Q20 36 35 31" className="ascii-stroke-muted" />
            <text x="20" y="25" textAnchor="middle" className="ascii-tiny-label">•••</text>
          </g>
        );
      })}
    </g>
  );
}

function DocumentCard({ x, y, title, lines, stamp }: { x: number; y: number; title: string; lines: string[]; stamp?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="170" height="116" rx="8" className="ascii-paper" />
      <path d="M0 27 H170" className="ascii-stroke-muted" />
      <text x="12" y="18" className="ascii-doc-title">{title}</text>
      {lines.map((line, index) => (
        <g key={line} transform={`translate(12 ${43 + index * 18})`}>
          <rect width="7" height="7" rx="1" className={index < 2 ? "ascii-fill-accent" : "ascii-fill-muted"} />
          <text x="14" y="7" className="ascii-doc-line">{line}</text>
        </g>
      ))}
      {stamp && (
        <g transform="translate(124 85) rotate(-8)">
          <rect width="34" height="18" rx="3" className="ascii-stamp" />
          <text x="17" y="12" textAnchor="middle" className="ascii-stamp-text">{stamp}</text>
        </g>
      )}
    </g>
  );
}

function PlanScene() {
  return (
    <g>
      <path d="M35 270 H765" className="ascii-stroke-ground" />
      <path d="M58 244 V92 H346 V244 M58 122 H346 M89 92 V244 M315 92 V244" className="ascii-stroke-muted" />
      <text x="76" y="111" className="ascii-location-label">ORIGIN DESK / INDIA</text>
      <CommodityBags x={74} y={221} count={5} />
      <Person x={334} y={211} accent />
      <Person x={442} y={211} flip />
      <path d="M365 199 H413 L428 226 H350 Z" className="ascii-fill-surface ascii-stroke-ink" />
      <text x="388" y="214" textAnchor="middle" className="ascii-tiny-label">TRADE FILE</text>
      <DocumentCard x={566} y={91} title="REQUIREMENT / 01" lines={["BLACK PEPPER", "18 MT / FAQ", "ORIGIN SHORTLIST"]} stamp="PLAN" />
      <path d="M494 155 C525 139 539 138 565 143" className="ascii-stroke-accent ascii-dash" />
      <circle cx="494" cy="155" r="5" className="ascii-fill-accent" />
      <text x="366" y="78" className="ascii-scene-kicker">BUYER + SUPPLIER ALIGNMENT</text>
      <text x="366" y="101" className="ascii-scene-title">REQUIREMENT → SOURCING → SAMPLE</text>
    </g>
  );
}

function VerifyScene() {
  return (
    <g>
      <path d="M35 270 H765" className="ascii-stroke-ground" />
      <path d="M54 232 V76 H430 V232 M54 108 H430 M88 76 V232 M397 76 V232" className="ascii-stroke-muted" />
      <text x="73" y="96" className="ascii-location-label">WAREHOUSE / STOCK LOT 04</text>
      <CommodityBags x={78} y={226} count={6} />
      <Person x={355} y={215} flip accent />
      <path d="M322 190 L294 211" className="ascii-stroke-accent" />
      <path d="M288 211 l8 14 l8-14 z" className="ascii-fill-accent" />
      <g transform="translate(446 178)">
        <path d="M0 47 H112 L96 0 H18 Z" className="ascii-fill-surface ascii-stroke-ink" />
        <path d="M28 17 H84 M25 27 H88" className="ascii-stroke-muted" />
        <circle cx="57" cy="37" r="6" className="ascii-fill-accent" />
        <text x="56" y="66" textAnchor="middle" className="ascii-tiny-label">SAMPLE / BP-042</text>
      </g>
      <DocumentCard x={594} y={86} title="QUALITY / 04—06" lines={["STOCK AUDIT", "LAB RESULT", "COA MATCH"]} stamp="PASS" />
      <path d="M552 156 C571 140 580 138 593 140" className="ascii-stroke-accent ascii-dash" />
      <text x="455" y="72" className="ascii-scene-kicker">INDEPENDENT VERIFICATION</text>
      <text x="455" y="95" className="ascii-scene-title">INSPECT → TEST → CONFIRM</text>
    </g>
  );
}

function MoveScene() {
  return (
    <g>
      <path d="M32 270 H768" className="ascii-stroke-ground" />
      <g transform="translate(388 126)">
        <rect width="330" height="128" rx="4" className="ascii-fill-glyph-light ascii-stroke-ink" />
        <path d="M14 0 V128 M44 0 V128 M300 0 V128 M316 0 V128 M58 17 H286 M58 33 H286" className="ascii-stroke-muted" />
        <text x="178" y="69" textAnchor="middle" className="ascii-container-label">OBAOL / EXPORT LOT 042</text>
        <text x="178" y="90" textAnchor="middle" className="ascii-tiny-label">PACKED · CLEARED · TRACKED</text>
      </g>
      <g transform="translate(242 192)">
        <path d="M0 33 H139 V83 H0 Z M92 0 H139 V33 H92 Z" className="ascii-fill-surface ascii-stroke-ink" />
        <circle cx="28" cy="86" r="14" className="ascii-fill-ink" />
        <circle cx="112" cy="86" r="14" className="ascii-fill-ink" />
        <path d="M139 23 H185 M170 23 V62 M147 62 H194" className="ascii-stroke-ink" />
        <path d="M181 57 V-13 H205" className="ascii-stroke-accent" />
      </g>
      <CommodityBags x={430} y={247} count={5} />
      <Person x={185} y={222} accent />
      <DocumentCard x={42} y={83} title="SHIPMENT / 07—11" lines={["PACKING READY", "CUSTOMS CLEAR", "B/L ISSUED"]} stamp="MOVE" />
      <path d="M214 154 C250 130 286 119 329 116" className="ascii-stroke-accent ascii-dash" />
      <path d="M321 110 l14 5 l-12 8 z" className="ascii-fill-accent" />
      <text x="252" y="77" className="ascii-scene-kicker">ORIGIN → PORT → DESTINATION</text>
      <text x="252" y="100" className="ascii-scene-title">PACK → CLEAR → SHIP</text>
    </g>
  );
}

function ReceiveScene() {
  return (
    <g>
      <path d="M32 270 H768" className="ascii-stroke-ground" />
      <path d="M48 238 V84 H376 V238 M48 116 H376 M82 84 V238 M343 84 V238" className="ascii-stroke-muted" />
      <text x="68" y="104" className="ascii-location-label">DESTINATION RECEIVING BAY</text>
      <CommodityBags x={69} y={230} count={6} />
      <g transform="translate(300 203)">
        <rect x="0" y="0" width="116" height="48" rx="4" className="ascii-fill-surface ascii-stroke-ink" />
        <path d="M15 0 L25-26 H91 L101 0" className="ascii-stroke-ink" />
        <text x="58" y="20" textAnchor="middle" className="ascii-tiny-label">18,020 KG</text>
        <text x="58" y="36" textAnchor="middle" className="ascii-doc-line">WEIGHT CONFIRMED</text>
      </g>
      <Person x={470} y={217} accent />
      <Person x={558} y={217} flip />
      <path d="M496 198 H530 L541 224 H485 Z" className="ascii-fill-surface ascii-stroke-ink" />
      <DocumentCard x={594} y={82} title="RECEIPT / 12" lines={["QUANTITY OK", "CONDITION OK", "BUYER ACCEPTED"]} stamp="APPROVED" />
      <path d="M550 151 C567 138 578 136 593 139" className="ascii-stroke-accent ascii-dash" />
      <circle cx="550" cy="151" r="5" className="ascii-fill-accent" />
      <text x="404" y="75" className="ascii-scene-kicker">DESTINATION HANDOFF</text>
      <text x="404" y="98" className="ascii-scene-title">CHECK → RECEIVE → APPROVE</text>
    </g>
  );
}

const scenes: Array<{ phase: HeroAsciiPhase; Scene: () => JSX.Element }> = [
  { phase: "Plan", Scene: PlanScene },
  { phase: "Verify", Scene: VerifyScene },
  { phase: "Move", Scene: MoveScene },
  { phase: "Receive & Approve", Scene: ReceiveScene },
];

export default function HeroAsciiScenes({ activePhase, reducedMotion }: HeroAsciiScenesProps) {
  return (
    <div className="hero-ascii-canvas" data-hero-ascii-canvas="true" data-reduced-motion={reducedMotion ? "true" : "false"}>
      <p className="sr-only" aria-live="polite">{sceneMeta[activePhase].description}</p>
      <svg
        viewBox="0 0 800 300"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${sceneMeta[activePhase].label}: ${sceneMeta[activePhase].description}`}
        className="hero-ascii-svg"
      >
        <defs>
          <pattern id="ascii-glyph-dense" width="10" height="10" patternUnits="userSpaceOnUse">
            <text x="1" y="8" className="ascii-pattern-text">#</text>
          </pattern>
          <pattern id="ascii-glyph-light" width="13" height="13" patternUnits="userSpaceOnUse">
            <text x="1" y="10" className="ascii-pattern-text-light">·</text>
          </pattern>
          <linearGradient id="ascii-ground-fade" x1="0" x2="1">
            <stop offset="0" stopColor="var(--public-border)" stopOpacity="0" />
            <stop offset=".15" stopColor="var(--public-border)" stopOpacity="1" />
            <stop offset=".85" stopColor="var(--public-border)" stopOpacity="1" />
            <stop offset="1" stopColor="var(--public-border)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="800" height="300" rx="12" className="ascii-scene-background" />
        <g aria-hidden="true" opacity=".5">
          {Array.from({ length: 9 }).map((_, index) => <path key={`v-${index}`} d={`M${index * 100} 0 V300`} className="ascii-grid-line" />)}
          {Array.from({ length: 4 }).map((_, index) => <path key={`h-${index}`} d={`M0 ${index * 100} H800`} className="ascii-grid-line" />)}
        </g>
        {scenes.map(({ phase, Scene }) => (
          <g
            key={phase}
            data-ascii-scene={sceneMeta[phase].slug}
            data-active={activePhase === phase ? "true" : "false"}
            aria-hidden={activePhase !== phase}
            className="hero-ascii-scene"
          >
            <Scene />
          </g>
        ))}
      </svg>
    </div>
  );
}
