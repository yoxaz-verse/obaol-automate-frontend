"use client";

import type { ParticipantCategory } from "@/components/home/trade-network/indiaGeoData";
import type { TradeNode } from "@/components/home/trade-network/tradeNodesData";

function getRoleShape(category: ParticipantCategory): "buyer" | "supplier" | "operator" | "lab" | "maritime" | "associate" {
  if (category === "buyer") return "buyer";
  if (category === "supplier") return "supplier";
  if (category === "operator") return "operator";
  if (category === "lab") return "lab";
  if (category === "maritime") return "maritime";
  return "associate";
}

export default function MapNodeMarker({
  node,
  isActive,
  isSecondary,
  showLabel,
  isInspected,
  markerScale,
  prefersReducedMotion,
  onInspectNode,
}: {
  node: TradeNode;
  isActive: boolean;
  isSecondary: boolean;
  showLabel: boolean;
  isInspected?: boolean;
  markerScale: number;
  prefersReducedMotion: boolean;
  onInspectNode?: (node: TradeNode | null) => void;
}) {
  if (!isActive && !isSecondary) return null;

  const shape = getRoleShape(node.category);
  const labelAnchor = node.labelOffset?.anchor || "start";
  const labelDx = node.labelOffset?.dx ?? 10;
  const labelDy = node.labelOffset?.dy ?? 4;

  return (
    <g
      role="button"
      tabIndex={isActive ? 0 : -1}
      aria-label={`${node.label}${node.regionLabel ? `, ${node.regionLabel}` : ""} (${node.participationModel})`}
      data-map-node={node.id}
      data-map-label-visible={showLabel ? "true" : "false"}
      data-node-active={isActive ? "true" : "false"}
      data-node-inspected={isInspected ? "true" : "false"}
      data-node-category={node.category}
      transform={`translate(${node.x}, ${node.y}) scale(${markerScale})`}
      opacity={isActive || isInspected ? 1 : 0.42}
      onMouseEnter={() => onInspectNode?.(node)}
      onMouseLeave={() => onInspectNode?.(null)}
      onFocus={() => onInspectNode?.(node)}
      onBlur={() => onInspectNode?.(null)}
      onClick={() => onInspectNode?.(isInspected ? null : node)}
      className="cursor-pointer outline-none transition-opacity duration-300"
    >
      <title>{node.label}{node.regionLabel ? ` — ${node.regionLabel}` : ""}</title>
      <circle r={13} fill="transparent" />
      {isInspected && (
        <circle
          r={13.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeDasharray="3 2"
          className={shape === "lab" ? "text-emerald-500" : "text-obaol-400"}
        />
      )}
      {isActive && !prefersReducedMotion && (
        <circle
          r={12}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
          className={
            shape === "lab"
              ? "animate-ping text-emerald-500/45"
              : shape === "operator"
                ? "animate-ping text-obaol-700/45 dark:text-obaol-300/45"
                : "animate-ping text-obaol-500/45"
          }
          style={{ animationDuration: "2.8s" }}
        />
      )}

      {shape === "buyer" && (
        <>
          <circle r={isActive ? 8.5 : 4.5} className="fill-obaol-500/18 stroke-obaol-600 dark:stroke-obaol-400" strokeWidth={1.5} />
          <polygon points="0,-4.8 4.8,0 0,4.8 -4.8,0" className="fill-obaol-600 stroke-content1 dark:fill-obaol-400" strokeWidth={1.1} />
        </>
      )}

      {shape === "supplier" && (
        <>
          <circle r={isActive ? 7.5 : 4.2} className="fill-obaol-500/20 stroke-obaol-500" strokeWidth={1.3} />
          <circle r={isActive ? 4.2 : 2.6} className="fill-obaol-500 stroke-content1" strokeWidth={1.1} />
        </>
      )}

      {shape === "operator" && (
        <>
          <circle r={isActive ? 8 : 4.2} className="fill-obaol-700/15 stroke-obaol-700 dark:fill-obaol-300/15 dark:stroke-obaol-300" strokeWidth={1.2} />
          <polygon points="0,-5 4.8,3.8 -4.8,3.8" className="fill-obaol-700 stroke-content1 dark:fill-obaol-300" strokeWidth={1.1} />
        </>
      )}

      {shape === "lab" && (
        <>
          <circle r={isActive ? 8.5 : 4.5} className="fill-emerald-500/18 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth={1.5} />
          <circle r={isActive ? 3.8 : 2.3} className="fill-emerald-600 stroke-content1 dark:fill-emerald-400" strokeWidth={1.1} />
        </>
      )}

      {shape === "maritime" && (
        <>
          <circle r={6.5} className="fill-content1/90 stroke-obaol-500" strokeWidth={1.4} strokeDasharray="2 2" />
          <circle r={2.8} className="fill-obaol-500" />
        </>
      )}

      {shape === "associate" && (
        <>
          <rect
            x={isActive ? -5.5 : -3.2}
            y={isActive ? -5.5 : -3.2}
            width={isActive ? 11 : 6.4}
            height={isActive ? 11 : 6.4}
            rx={2.8}
            className="fill-obaol-500/20 stroke-obaol-600 dark:stroke-obaol-400"
            strokeWidth={1.3}
          />
          <rect
            x={isActive ? -2.8 : -1.6}
            y={isActive ? -2.8 : -1.6}
            width={isActive ? 5.6 : 3.2}
            height={isActive ? 5.6 : 3.2}
            rx={1.4}
            className="fill-obaol-600 dark:fill-obaol-400"
          />
        </>
      )}

      {showLabel && (
        <g
          transform={`translate(${labelDx}, ${labelDy})`}
          className="pointer-events-none opacity-100"
        >
          <text
            textAnchor={labelAnchor}
            style={{ paintOrder: "stroke" }}
            className="fill-foreground stroke-content1 stroke-[3px] text-[9.5px] font-bold tracking-tight dark:stroke-brand-abyssal"
          >
            {node.label}
          </text>
          {node.regionLabel && (
            <text
              y={9.5}
              textAnchor={labelAnchor}
              style={{ paintOrder: "stroke" }}
              className="fill-foreground/70 stroke-content1 stroke-[2.5px] text-[7.5px] font-semibold uppercase tracking-wider dark:stroke-brand-abyssal"
            >
              {node.regionLabel}
            </text>
          )}
        </g>
      )}
    </g>
  );
}
