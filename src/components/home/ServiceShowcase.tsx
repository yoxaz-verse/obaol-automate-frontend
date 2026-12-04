"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefCallback } from "react";
import { homeTitleStyles } from "@/components/home/homeTitleStyles";
import { useAdaptiveMotion } from "@/hooks/useAdaptiveMotion";
import {
  CHAPTER_NETWORK_CONFIG,
  EXECUTION_SERVICES,
  type ServiceChapter,
} from "@/components/home/trade-network/executionChapters";
import IndiaTradeNetworkMap from "@/components/home/trade-network/IndiaTradeNetworkMap";
import ServiceIllustrationFrame from "@/components/home/trade-network/ServiceIllustrationFrame";
import {
  getChapterModelLabel,
  MobileTabletServiceViews,
  ParticipantLegendStrip,
  ServiceRoleBadges,
} from "@/components/home/trade-network/MobileTabletServiceViews";

export type { ServiceChapter };

function DesktopChapter({
  service,
  index,
  active,
  chapterRef,
  onSelect,
}: {
  service: ServiceChapter;
  index: number;
  active: boolean;
  chapterRef: RefCallback<HTMLElement>;
  onSelect: () => void;
}) {
  const Icon = service.icon;

  return (
    <article
      ref={chapterRef}
      data-service-chapter={service.id}
      data-service-active={active ? "true" : "false"}
      className="relative"
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? "step" : undefined}
        className={`group relative w-full rounded-2xl border p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 ${
          active
            ? "border-obaol-500/60 bg-content1 opacity-100 shadow-sm dark:border-obaol-400/50 dark:bg-brand-blue/35"
            : "border-default-200/40 bg-transparent opacity-55 hover:border-default-300/70 hover:bg-content1/40 hover:opacity-90 dark:border-default-400/10"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full transition-colors ${
            active ? "bg-obaol-500" : "bg-transparent group-hover:bg-obaol-500/35"
          }`}
        />

        <div className="flex items-center gap-2.5 pl-2">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-brand-abyssal transition-transform duration-300 group-hover:scale-105"
            style={{ backgroundColor: active ? service.accent : "var(--brand-oatmeal)" }}
          >
            <Icon size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-black text-obaol-700 dark:text-obaol-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                {service.role}
              </span>
            </div>
            <h3 className="text-lg font-black tracking-tight text-foreground">{service.title}</h3>
          </div>
        </div>

        <p className="mt-2 pl-2 text-xs font-medium leading-relaxed text-foreground/70 sm:text-sm">
          {service.description}
        </p>

        <p className={`mt-2 pl-2 text-xs font-bold transition-colors ${active ? "text-obaol-700 dark:text-obaol-300" : "text-foreground/55"}`}>
          Outcome: {service.outcome}
        </p>
      </button>
    </article>
  );
}

export default function ServiceShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const adaptiveMotion = useAdaptiveMotion();
  const desktopStoryRef = useRef<HTMLDivElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const chapterNodesRef = useRef<Array<HTMLElement | null>>([]);
  const manualOverrideRef = useRef<{ active: boolean; anchorY: number; lockUntil: number }>({
    active: false,
    anchorY: 0,
    lockUntil: 0,
  });

  const active = EXECUTION_SERVICES[activeIndex] || EXECUTION_SERVICES[0];
  const activeConfig = CHAPTER_NETWORK_CONFIG[active.id] || CHAPTER_NETWORK_CONFIG.discovery;
  const ActiveIcon = active.icon;

  const chapterRefSetters = useMemo(
    () =>
      EXECUTION_SERVICES.map(
        (_, index): RefCallback<HTMLElement> =>
          (node) => {
            chapterNodesRef.current[index] = node;
          },
      ),
    [],
  );

  const handleSelectChapter = useCallback((index: number, shouldPause = true) => {
    const clamped = Math.max(0, Math.min(EXECUTION_SERVICES.length - 1, index));
    if (shouldPause) setIsPlaying(false);
    manualOverrideRef.current = {
      active: true,
      anchorY: typeof window !== "undefined" ? window.scrollY : 0,
      lockUntil: Date.now() + 400,
    };
    setActiveIndex(clamped);
  }, []);

  const handlePrev = useCallback(() => {
    handleSelectChapter((activeIndex - 1 + EXECUTION_SERVICES.length) % EXECUTION_SERVICES.length, true);
  }, [activeIndex, handleSelectChapter]);

  const handleNext = useCallback(() => {
    handleSelectChapter((activeIndex + 1) % EXECUTION_SERVICES.length, true);
  }, [activeIndex, handleSelectChapter]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && activeIndex >= EXECUTION_SERVICES.length - 1) {
        setActiveIndex(0);
      }
      return !prev;
    });
  }, [activeIndex]);

  const handleReplay = useCallback(() => {
    manualOverrideRef.current = {
      active: true,
      anchorY: typeof window !== "undefined" ? window.scrollY : 0,
      lockUntil: Date.now() + 400,
    };
    setActiveIndex(0);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = adaptiveMotion.prefersReducedMotion ? 4200 : 3400;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        if (current >= EXECUTION_SERVICES.length - 1) {
          setIsPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, adaptiveMotion.prefersReducedMotion]);

  useEffect(() => {
    if (adaptiveMotion.isMobile || isPlaying) return;
    const story = desktopStoryRef.current;
    if (!story) return;

    let frameId = 0;
    let tracking = false;

    const update = () => {
      frameId = 0;
      if (manualOverrideRef.current.active) {
        if (Date.now() < manualOverrideRef.current.lockUntil) {
          manualOverrideRef.current.anchorY = window.scrollY;
          return;
        }
        if (Math.abs(window.scrollY - manualOverrideRef.current.anchorY) < 120) {
          return;
        }
        manualOverrideRef.current.active = false;
      }

      const nodes = chapterNodesRef.current.filter((node): node is HTMLElement => node !== null);
      if (nodes.length !== EXECUTION_SERVICES.length) return;

      const vh = window.innerHeight || 900;
      const storyRect = story.getBoundingClientRect();
      const firstRect = nodes[0].getBoundingClientRect();
      const lastRect = nodes[nodes.length - 1].getBoundingClientRect();

      let nextIndex = 0;
      if (firstRect.top >= -16) {
        nextIndex = 0;
      } else if (lastRect.bottom <= vh + 16) {
        nextIndex = EXECUTION_SERVICES.length - 1;
      } else {
        const scrollableSpan = Math.max(1, storyRect.height - vh);
        const rawProgress = Math.max(0, Math.min(1, -storyRect.top / scrollableSpan));
        nextIndex = Math.min(
          EXECUTION_SERVICES.length - 1,
          Math.max(0, Math.round(rawProgress * (EXECUTION_SERVICES.length - 1))),
        );
      }

      setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
    };

    const schedule = () => {
      if (tracking && !frameId) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    const start = () => {
      if (tracking) return;
      tracking = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      schedule();
    };

    const stop = () => {
      if (!tracking) return;
      tracking = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: "120px 0px" },
    );
    observer.observe(story);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [adaptiveMotion.isMobile, isPlaying]);

  useEffect(() => {
    if (!adaptiveMotion.isMobile) return;
    const rail = mobileRailRef.current;
    if (!rail) return;
    const activeButton = rail.querySelector<HTMLElement>(`[data-service-piece="${active.id}"]`);
    if (!activeButton) return;

    const targetLeft = activeButton.offsetLeft - rail.clientWidth / 2 + activeButton.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: adaptiveMotion.prefersReducedMotion ? "auto" : "smooth",
    });
  }, [active.id, adaptiveMotion.isMobile, adaptiveMotion.prefersReducedMotion]);

  return (
    <section
      data-service-showcase="true"
      aria-labelledby="service-showcase-title"
      className="relative scroll-mt-24 overflow-x-clip border-y border-default-200/60 bg-background py-14 md:py-20 public-standard-section"
    >
      <div className="container relative z-30 mx-auto max-w-6xl px-4 sm:px-8 lg:px-12 xl:max-w-7xl public-layout-container">
        <div className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end lg:gap-12">
          <div>
            <p className={homeTitleStyles.sectionKicker}>Connected Execution Network</p>
            <h2 id="service-showcase-title" className={`${homeTitleStyles.sectionTitle} mt-3`}>
              Different specialists. One connected trade.
            </h2>
          </div>
          <p className="max-w-2xl text-sm font-medium leading-relaxed text-foreground/65 sm:text-base">
            Explore how independent buyers, suppliers, Operators, Associates, and service facilities connect across India and international trade corridors. OBAOL connects the work without replacing the people performing it.
          </p>
        </div>

        <MobileTabletServiceViews
          active={active}
          activeIndex={activeIndex}
          isPlaying={isPlaying}
          prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
          mobileRailRef={mobileRailRef}
          onSelectChapter={(idx) => handleSelectChapter(idx, true)}
          onPrev={handlePrev}
          onNext={handleNext}
          onTogglePlay={handleTogglePlay}
          onReplay={handleReplay}
        />

        <div
          ref={desktopStoryRef}
          data-service-desktop-story="true"
          className="hidden items-start gap-8 lg:grid lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] xl:gap-10"
        >
          <div className="space-y-3">
            {EXECUTION_SERVICES.map((service, index) => (
              <DesktopChapter
                key={service.id}
                service={service}
                index={index}
                active={index === activeIndex}
                chapterRef={chapterRefSetters[index]}
                onSelect={() => handleSelectChapter(index, true)}
              />
            ))}
          </div>

          <div className="sticky top-24">
            <div className="flex max-h-[calc(100svh-6.75rem)] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-default-200/80 bg-content1/95 p-4 shadow-sm dark:border-default-400/20 dark:bg-brand-abyssal/95 xl:p-5">
              <IndiaTradeNetworkMap
                activeIndex={activeIndex}
                onSelectChapter={(idx) => handleSelectChapter(idx, true)}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onReplay={handleReplay}
                prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
              />

              <div className="mt-3 grid grid-cols-[190px_minmax(0,1fr)] items-center gap-4 border-t border-default-200/70 pt-3 dark:border-default-400/15 xl:grid-cols-[215px_minmax(0,1fr)]">
                <ServiceIllustrationFrame
                  service={active}
                  prefersReducedMotion={adaptiveMotion.prefersReducedMotion}
                  className="h-[118px] w-full xl:h-[130px]"
                  sizes="220px"
                  priority={activeIndex === 0}
                />

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-brand-abyssal"
                        style={{ backgroundColor: active.accent }}
                      >
                        <ActiveIcon size={13} />
                      </span>
                      <h3 className="truncate text-base font-black text-foreground xl:text-lg">{active.title}</h3>
                    </div>
                    <span className="rounded-full border border-default-300/70 px-2.5 py-0.5 text-[10px] font-bold text-foreground/70">
                      {getChapterModelLabel(active.id)}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs font-medium leading-relaxed text-foreground/70">
                    {activeConfig.obaolLayerNote}
                  </p>

                  <ServiceRoleBadges chapterId={active.id} />
                  <ParticipantLegendStrip />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
