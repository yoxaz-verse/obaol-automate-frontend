"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  INDIA_DOTS,
  INDIA_OUTLINE_PATH,
  WORLD_DOTS,
  WORLD_OUTLINE_PATHS,
  type MapCamera,
} from "@/components/home/trade-network/indiaGeoData";
import { TRADE_NODES, TRADE_NODES_BY_ID, type TradeNode } from "@/components/home/trade-network/tradeNodesData";
import MapNodeMarker from "@/components/home/trade-network/MapNodeMarker";
import {
  CHAPTER_NETWORK_CONFIG,
  EXECUTION_SERVICES,
  type NetworkConnection,
  type PacketKind,
} from "@/components/home/trade-network/executionChapters";

type IndiaTradeNetworkMapProps = {
  activeIndex: number;
  prefersReducedMotion: boolean;
  compact?: boolean;
};

type CurveGeometry = {
  path: string;
};

function buildQuadraticCurve(from: TradeNode, to: TradeNode, curveOffset: number): CurveGeometry {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (from.x + to.x) / 2 + nx * curveOffset;
  const cy = (from.y + to.y) / 2 + ny * curveOffset;
  return {
    path: `M ${from.x} ${from.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x} ${to.y}`,
  };
}

function getConnectionStrokeClass(kind: PacketKind): string {
  if (kind === "maritime-inbound") return "text-brand-blue dark:text-obaol-200";
  if (kind === "sample") return "text-emerald-600 dark:text-emerald-400";
  return "text-obaol-600 dark:text-obaol-400";
}

const formatViewBox = (cam: Pick<MapCamera, "x" | "y" | "width" | "height">) =>
  `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.width.toFixed(1)} ${cam.height.toFixed(1)}`;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function IndiaTradeNetworkMap({
  activeIndex,
  prefersReducedMotion,
  compact = false,
}: IndiaTradeNetworkMapProps) {
  const activeService = EXECUTION_SERVICES[activeIndex] || EXECUTION_SERVICES[0];
  const config = CHAPTER_NETWORK_CONFIG[activeService.id] || CHAPTER_NETWORK_CONFIG.discovery;
  const isWorldView = config.camera.mode === "world";

  const svgRef = useRef<SVGSVGElement>(null);
  const currentCameraRef = useRef<Pick<MapCamera, "x" | "y" | "width" | "height">>(config.camera);

  // Smoothly interpolate SVG viewBox across National India, Regional Origin, and World views
  useEffect(() => {
    const svg = svgRef.current;
    const target = config.camera;
    if (!svg) return;

    if (prefersReducedMotion) {
      currentCameraRef.current = { x: target.x, y: target.y, width: target.width, height: target.height };
      svg.setAttribute("viewBox", formatViewBox(target));
      return;
    }

    const start = { ...currentCameraRef.current };
    const startTime = performance.now();
    const duration = 680;
    let frameId = 0;

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const eased = easeInOutCubic(raw);
      const next = {
        x: start.x + (target.x - start.x) * eased,
        y: start.y + (target.y - start.y) * eased,
        width: start.width + (target.width - start.width) * eased,
        height: start.height + (target.height - start.height) * eased,
      };
      currentCameraRef.current = next;
      svg.setAttribute("viewBox", formatViewBox(next));
      if (raw < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [config.camera, prefersReducedMotion]);

  const activeNodeSet = useMemo(() => new Set(config.activeNodeIds), [config.activeNodeIds]);
  const primaryLabelNodeSet = useMemo(() => new Set(config.primaryLabelNodeIds), [config.primaryLabelNodeIds]);
  const secondaryNodeSet = useMemo(() => new Set(config.secondaryNodeIds), [config.secondaryNodeIds]);

  const activeHotspotCoords = useMemo(
    () =>
      config.hotspots
        .map((spot) => {
          const node = TRADE_NODES_BY_ID[spot.nodeId];
          return node ? { x: node.x, y: node.y, radius: spot.radius } : null;
        })
        .filter((item): item is { x: number; y: number; radius: number } => item !== null),
    [config.hotspots],
  );

  const illuminatedIndiaDots = useMemo(() => {
    const activeIds = new Set<string>();
    if (isWorldView) return activeIds;
    INDIA_DOTS.forEach((dot) => {
      const hits = activeHotspotCoords.some((spot) => Math.hypot(dot.x - spot.x, dot.y - spot.y) <= spot.radius);
      if (hits) activeIds.add(dot.id);
    });
    return activeIds;
  }, [activeHotspotCoords, isWorldView]);

  const activeRoutes = useMemo(
    () =>
      config.connections
        .map((conn) => {
          const from = TRADE_NODES_BY_ID[conn.from];
          const to = TRADE_NODES_BY_ID[conn.to];
          if (!from || !to) return null;
          return { conn, geometry: buildQuadraticCurve(from, to, conn.curveOffset) };
        })
        .filter((item): item is { conn: NetworkConnection; geometry: CurveGeometry } => item !== null),
    [config.connections],
  );

  const indiaDotRadius = config.camera.mode === "regional" ? 0.68 : 0.92;
  const packetRadius = 2.5 * config.camera.markerScale;

  return (
    <div
      data-india-network-map="true"
      data-active-service={activeService.id}
      data-map-view-mode={config.camera.mode}
      className="flex flex-col"
    >
      {/* Geographical Zoom Canvas (India -> Regional -> World) */}
      <div
        className={`relative mt-2.5 w-full overflow-hidden rounded-2xl border border-default-200/70 bg-background/60 dark:border-default-400/15 dark:bg-brand-abyssal/75 ${
          compact ? "aspect-[16/10]" : "h-[clamp(19rem,48vh,25rem)]"
        }`}
      >
        {/* Top-left subtle geographical camera label */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-default-300/70 bg-content1/90 px-2.5 py-1 backdrop-blur-sm dark:border-default-400/20 dark:bg-brand-abyssal/85">
          <span className="h-1.5 w-1.5 rounded-full bg-obaol-500" />
          <span className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-foreground/75">
            {config.camera.contextTag}
          </span>
        </div>

        {/* Bottom-left Freight corridor indicator in World view */}
        {isWorldView && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex flex-wrap items-center gap-3 rounded-full border border-default-300/70 bg-content1/90 px-3 py-1 text-[10px] font-bold backdrop-blur-sm dark:border-default-400/20 dark:bg-brand-abyssal/85">
            <span className="inline-flex items-center gap-1.5 text-obaol-700 dark:text-obaol-300">
              <span className="h-2 w-2 rounded-full bg-obaol-500" />
              Outbound (Export)
            </span>
            <span className="inline-flex items-center gap-1.5 text-brand-blue dark:text-obaol-200">
              <span className="h-2 w-2 rounded-full bg-brand-blue dark:bg-obaol-200" />
              Inbound (Import)
            </span>
          </div>
        )}

        <svg
          ref={svgRef}
          viewBox={formatViewBox(config.camera)}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Geographical trade execution visualization for ${activeService.title}`}
          className="h-full w-full select-none"
        >
          {/* World continent outlines & dots */}
          <g
            data-world-dot-matrix="true"
            className="transition-opacity duration-500"
            opacity={isWorldView ? 1 : 0.14}
          >
            {WORLD_OUTLINE_PATHS.map((path, index) => (
              <path
                key={`w-out-${index}`}
                d={path}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth={0.9}
                strokeOpacity={0.18}
                className="text-brand-blue dark:text-brand-oatmeal"
              />
            ))}
            {WORLD_DOTS.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.y}
                r={dot.isIndia && isWorldView ? 6.4 : 4.8}
                opacity={!isWorldView && dot.isIndia ? 0 : 1}
                className={
                  dot.isIndia && isWorldView
                    ? "fill-obaol-500 dark:fill-obaol-400"
                    : "fill-brand-blue/32 dark:fill-brand-oatmeal/32"
                }
              />
            ))}
          </g>

          {/* High-resolution India outline & dot matrix */}
          <g
            data-india-dot-matrix="true"
            className="transition-opacity duration-500"
            opacity={isWorldView ? 0 : 1}
          >
            <path
              d={INDIA_OUTLINE_PATH}
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1.1}
              strokeOpacity={0.2}
              className="text-brand-blue dark:text-brand-oatmeal"
            />
            {INDIA_DOTS.map((dot) => {
              const isIlluminated = illuminatedIndiaDots.has(dot.id);
              return (
                <circle
                  key={dot.id}
                  cx={dot.x}
                  cy={dot.y}
                  r={isIlluminated ? indiaDotRadius * 1.32 : dot.isIsland ? indiaDotRadius : indiaDotRadius * 0.92}
                  className={
                    isIlluminated
                      ? "fill-obaol-500 transition-colors duration-300 dark:fill-obaol-400"
                      : "fill-brand-blue/28 transition-colors duration-300 dark:fill-brand-oatmeal/30"
                  }
                />
              );
            })}
          </g>

          {/* Active curved execution paths */}
          <g data-active-connections="true">
            {activeRoutes.map(({ conn, geometry }, idx) => {
              const strokeClass = getConnectionStrokeClass(conn.packetKind);
              return (
                <g key={conn.id}>
                  <path
                    d={geometry.path}
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={2}
                    strokeOpacity={0.28}
                    className={strokeClass}
                  />
                  <path
                    d={geometry.path}
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={1.8}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    className={strokeClass}
                  />
                  {!prefersReducedMotion && (
                    <g className={strokeClass}>
                      {conn.packetKind === "document" || conn.packetKind === "packaging" ? (
                        <rect
                          x={-packetRadius * 1.1}
                          y={-packetRadius * 1.1}
                          width={packetRadius * 2.2}
                          height={packetRadius * 2.2}
                          rx={packetRadius * 0.45}
                          className="fill-obaol-500 stroke-content1"
                          vectorEffect="non-scaling-stroke"
                          strokeWidth={1.2}
                        >
                          <animateMotion dur={`${2.5 + idx * 0.25}s`} repeatCount="indefinite" path={geometry.path} />
                        </rect>
                      ) : (
                        <circle
                          r={packetRadius}
                          className={
                            conn.packetKind === "sample"
                              ? "fill-emerald-500 stroke-content1"
                              : conn.packetKind === "maritime-inbound"
                                ? "fill-brand-blue stroke-content1 dark:fill-obaol-200"
                                : "fill-obaol-500 stroke-content1 dark:fill-obaol-400"
                          }
                          vectorEffect="non-scaling-stroke"
                          strokeWidth={1.2}
                        >
                          <animateMotion dur={`${2.4 + idx * 0.25}s`} repeatCount="indefinite" path={geometry.path} />
                        </circle>
                      )}
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Participant & facility markers scaled consistently for the current camera */}
          <g data-network-nodes="true">
            {TRADE_NODES.map((node) => (
              <MapNodeMarker
                key={node.id}
                node={node}
                isActive={activeNodeSet.has(node.id)}
                isSecondary={secondaryNodeSet.has(node.id)}
                showLabel={primaryLabelNodeSet.has(node.id)}
                markerScale={config.camera.markerScale}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </g>
        </svg>
      </div>

    </div>
  );
}
