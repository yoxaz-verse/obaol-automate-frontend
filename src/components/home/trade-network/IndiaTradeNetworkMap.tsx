"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay, FiRotateCcw } from "react-icons/fi";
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
  isAutoPlaying?: boolean;
  onToggleAutoPlay?: () => void;
  onReplay?: () => void;
  onSelectChapter?: (index: number) => void;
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

function RoleLegendBar({ isWorldView }: { isWorldView: boolean }) {
  if (isWorldView) {
    return (
      <div className="pointer-events-none flex flex-wrap items-center gap-3 rounded-full border border-default-300/70 bg-content1/90 px-3 py-1 text-[10px] font-bold backdrop-blur-sm dark:border-default-400/20 dark:bg-brand-abyssal/90">
        <span className="inline-flex items-center gap-1.5 text-obaol-700 dark:text-obaol-300">
          <span className="h-2 w-2 rounded-full bg-obaol-500" />
          Outbound (Export)
        </span>
        <span className="inline-flex items-center gap-1.5 text-brand-blue dark:text-obaol-200">
          <span className="h-2 w-2 rounded-full bg-brand-blue dark:bg-obaol-200" />
          Inbound (Import)
        </span>
      </div>
    );
  }

  return (
    <div className="pointer-events-none hidden flex-wrap items-center gap-2.5 rounded-full border border-default-300/65 bg-content1/88 px-3 py-1 text-[9.5px] font-bold text-foreground/75 backdrop-blur-sm dark:border-default-400/20 dark:bg-brand-abyssal/88 sm:inline-flex">
      <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rotate-45 bg-obaol-500" />Buyer</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-obaol-500" />Supplier</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-sm bg-obaol-600 dark:bg-obaol-400" />Associate</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-obaol-700 dark:border-b-obaol-300" />Operator</span>
      <span className="inline-flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />Independent Lab</span>
    </div>
  );
}

export default function IndiaTradeNetworkMap({
  activeIndex,
  prefersReducedMotion,
  compact = false,
  isAutoPlaying = false,
  onToggleAutoPlay,
  onReplay,
  onSelectChapter,
}: IndiaTradeNetworkMapProps) {
  const activeService = EXECUTION_SERVICES[activeIndex] || EXECUTION_SERVICES[0];
  const config = CHAPTER_NETWORK_CONFIG[activeService.id] || CHAPTER_NETWORK_CONFIG.discovery;
  const isWorldView = config.camera.mode === "world";

  const [inspectedNode, setInspectedNode] = useState<TradeNode | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const currentCameraRef = useRef<Pick<MapCamera, "x" | "y" | "width" | "height">>(config.camera);

  useEffect(() => {
    setInspectedNode(null);
  }, [activeService.id]);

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

  const indiaDotRadius = config.camera.mode === "regional" ? 0.72 : 0.96;
  const packetRadius = 2.6 * config.camera.markerScale;
  const canStep = typeof onSelectChapter === "function";

  return (
    <div
      data-india-network-map="true"
      data-active-service={activeService.id}
      data-map-view-mode={config.camera.mode}
      className="flex flex-col gap-2.5"
    >
      {/* Top interactive stage bar & guided playback controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-obaol-500/35 bg-obaol-500/12 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-obaol-700 dark:text-obaol-300">
            <span className="h-1.5 w-1.5 rounded-full bg-obaol-500" />
            {String(activeIndex + 1).padStart(2, "0")} / {String(EXECUTION_SERVICES.length).padStart(2, "0")} · {activeService.title}
          </span>
          <span className="hidden truncate text-[11px] font-semibold text-foreground/60 sm:inline">
            {config.camera.contextTag}
          </span>
        </div>

        {canStep && (
          <div data-network-controls="true" className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous service"
              disabled={activeIndex === 0}
              onClick={() => onSelectChapter(Math.max(0, activeIndex - 1))}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-default-200/80 bg-background/70 text-foreground/80 transition hover:border-obaol-500/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 dark:border-default-400/20"
            >
              <FiChevronLeft size={16} />
            </button>
            {onToggleAutoPlay && (
              <button
                type="button"
                aria-label={isAutoPlaying ? "Pause guided tour" : "Play guided tour"}
                onClick={onToggleAutoPlay}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition ${
                  isAutoPlaying
                    ? "border-obaol-500 bg-obaol-500/15 text-obaol-700 dark:text-obaol-300"
                    : "border-default-200/80 bg-background/70 text-foreground/85 hover:border-obaol-500/50 dark:border-default-400/20"
                }`}
              >
                {isAutoPlaying ? <FiPause size={13} /> : <FiPlay size={13} />}
                <span>{isAutoPlaying ? "Pause" : "Tour"}</span>
              </button>
            )}
            {onReplay && (
              <button
                type="button"
                aria-label="Replay execution sequence"
                onClick={onReplay}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-default-200/80 bg-background/70 text-foreground/75 transition hover:border-obaol-500/50 hover:text-foreground dark:border-default-400/20"
              >
                <FiRotateCcw size={14} />
              </button>
            )}
            <button
              type="button"
              aria-label="Next service"
              disabled={activeIndex === EXECUTION_SERVICES.length - 1}
              onClick={() => onSelectChapter(Math.min(EXECUTION_SERVICES.length - 1, activeIndex + 1))}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-default-200/80 bg-background/70 text-foreground/80 transition hover:border-obaol-500/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 dark:border-default-400/20"
            >
              <FiChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* 9-stage progress bar */}
      <div aria-hidden="true" className="grid grid-cols-9 gap-1">
        {EXECUTION_SERVICES.map((item, idx) => (
          <span
            key={item.id}
            className={`h-1 rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "bg-obaol-500"
                : idx < activeIndex
                  ? "bg-obaol-500/40"
                  : "bg-default-300/45 dark:bg-default-400/15"
            }`}
          />
        ))}
      </div>

      {/* Geographical Zoom Canvas (India -> Regional -> World) */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-default-200/80 bg-gradient-to-br from-background/95 via-content2/75 to-background/95 dark:border-obaol-400/20 dark:from-brand-abyssal dark:via-brand-blue/35 dark:to-brand-abyssal ${
          compact ? "aspect-[16/10]" : "h-[clamp(18.5rem,45vh,25.5rem)]"
        }`}
      >
        {/* Soft atmospheric focal aura & coordinate backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_52%_48%,rgba(255,177,98,0.16),transparent_62%)] dark:bg-[radial-gradient(circle_at_52%_48%,rgba(255,177,98,0.13),transparent_62%)]"
        />

        {/* Top-left subtle geographical camera label */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex max-w-[calc(100%-1.25rem)] items-center gap-1.5 rounded-full border border-default-300/70 bg-content1/90 px-2.5 py-1 backdrop-blur-sm dark:border-default-400/20 dark:bg-brand-abyssal/90">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-obaol-500" />
          <span className="truncate font-mono text-[9.5px] font-bold uppercase tracking-wider text-foreground/80">
            {config.camera.contextTag}
          </span>
        </div>

        {/* Bottom-left role or global corridor legend */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10">
          <RoleLegendBar isWorldView={isWorldView} />
        </div>

        {/* Bottom-right interactive node inspection or desktop platform layer clarifier */}
        {(inspectedNode || !compact) && (
          <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 max-w-[16rem] rounded-xl border border-default-300/65 bg-content1/92 px-2.5 py-1.5 text-right backdrop-blur-sm dark:border-obaol-400/25 dark:bg-brand-abyssal/90">
            {inspectedNode ? (
              <>
                <p className="truncate text-[10.5px] font-black text-foreground">
                  {inspectedNode.label}
                </p>
                <p className="truncate text-[9px] font-bold uppercase tracking-wider text-obaol-700 dark:text-obaol-300">
                  {inspectedNode.participationModel}{inspectedNode.regionLabel ? ` · ${inspectedNode.regionLabel}` : ""}
                </p>
              </>
            ) : (
              <p className="line-clamp-2 text-[9.5px] font-semibold leading-snug text-foreground/70">
                {config.obaolLayerNote}
              </p>
            )}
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
            opacity={isWorldView ? 1 : config.camera.mode === "india" ? 0.1 : 0}
          >
            {WORLD_OUTLINE_PATHS.map((path, index) => (
              <path
                key={`w-out-${index}`}
                d={path}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth={0.95}
                strokeOpacity={0.2}
                className="text-brand-blue dark:text-brand-oatmeal"
              />
            ))}
            {WORLD_DOTS.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.y}
                r={dot.isIndia && isWorldView ? 6.8 : 4.9}
                opacity={!isWorldView && dot.isIndia ? 0 : 1}
                className={
                  dot.isIndia && isWorldView
                    ? "fill-obaol-500 dark:fill-obaol-400"
                    : "fill-brand-blue/34 dark:fill-brand-oatmeal/34"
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
              strokeWidth={1.15}
              strokeOpacity={0.24}
              className="text-brand-blue dark:text-brand-oatmeal"
            />
            {INDIA_DOTS.map((dot) => {
              const isIlluminated = illuminatedIndiaDots.has(dot.id);
              return (
                <circle
                  key={dot.id}
                  cx={dot.x}
                  cy={dot.y}
                  r={isIlluminated ? indiaDotRadius * 1.38 : dot.isIsland ? indiaDotRadius : indiaDotRadius * 0.92}
                  className={
                    isIlluminated
                      ? "fill-obaol-500 transition-colors duration-300 dark:fill-obaol-400"
                      : "fill-brand-blue/30 transition-colors duration-300 dark:fill-brand-oatmeal/32"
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
                    strokeWidth={5}
                    strokeOpacity={0.14}
                    className={strokeClass}
                  />
                  <path
                    d={geometry.path}
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={2}
                    strokeOpacity={0.34}
                    className={strokeClass}
                  />
                  <path
                    d={geometry.path}
                    fill="none"
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={1.85}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    className={strokeClass}
                  />
                  {!prefersReducedMotion && (
                    <g className={strokeClass}>
                      {conn.packetKind === "document" || conn.packetKind === "packaging" ? (
                        <rect
                          x={-packetRadius * 1.15}
                          y={-packetRadius * 1.15}
                          width={packetRadius * 2.3}
                          height={packetRadius * 2.3}
                          rx={packetRadius * 0.45}
                          className="fill-obaol-500 stroke-content1"
                          vectorEffect="non-scaling-stroke"
                          strokeWidth={1.25}
                        >
                          <animateMotion dur={`${2.4 + idx * 0.22}s`} repeatCount="indefinite" path={geometry.path} />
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
                          strokeWidth={1.25}
                        >
                          <animateMotion dur={`${2.3 + idx * 0.22}s`} repeatCount="indefinite" path={geometry.path} />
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
                isInspected={inspectedNode?.id === node.id}
                markerScale={config.camera.markerScale}
                prefersReducedMotion={prefersReducedMotion}
                onInspectNode={setInspectedNode}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
