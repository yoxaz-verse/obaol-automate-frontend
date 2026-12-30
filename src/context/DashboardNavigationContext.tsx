"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  classifyDashboardCommit,
  dashboardDestinationFromParts,
  normalizeDashboardDestination,
} from "@/core/navigation/dashboardDestination";

type DashboardNavigationContextValue = {
  pendingPath: string | null;
  failedNavigation: { path: string; replace?: boolean } | null;
  isNavigating: boolean;
  navigate: (path: string, options?: { replace?: boolean }) => void;
  prefetch: (path: string) => void;
  markContentReady: (path?: string) => void;
};

export type DashboardNavigationTiming = {
  from: string;
  to: string;
  prefetched: boolean;
  startedAt: number;
  routeCommittedAt?: number;
  contentReadyAt?: number;
};

type ActiveDashboardTransition = {
  id: number;
  from: string;
  to: string;
};

const DashboardNavigationContext = createContext<DashboardNavigationContextValue | null>(null);
const NAVIGATION_TIMEOUT_MS = 8000;

const browserDestination = () => dashboardDestinationFromParts(window.location.pathname, window.location.search);

export function DashboardNavigationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [failedNavigation, setFailedNavigation] = useState<DashboardNavigationContextValue["failedNavigation"]>(null);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefetchedPathsRef = useRef(new Set<string>());
  const supersededPathsRef = useRef(new Set<string>());
  const transitionSequenceRef = useRef(0);
  const activeTransitionRef = useRef<ActiveDashboardTransition | null>(null);
  const committedDestinationRef = useRef(pathname);
  const timingRef = useRef<DashboardNavigationTiming | null>(null);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current) clearTimeout(watchdogRef.current);
    watchdogRef.current = null;
  }, []);

  const clearPending = useCallback((transitionId?: number) => {
    if (transitionId !== undefined && activeTransitionRef.current?.id !== transitionId) return;
    clearWatchdog();
    activeTransitionRef.current = null;
    timingRef.current = null;
    supersededPathsRef.current.clear();
    setPendingPath(null);
  }, [clearWatchdog]);

  const beginTransition = useCallback((destination: string, from: string, replace?: boolean) => {
    const previous = activeTransitionRef.current;
    if (previous) supersededPathsRef.current.add(previous.to);

    const id = ++transitionSequenceRef.current;
    activeTransitionRef.current = { id, from, to: destination };
    setFailedNavigation(null);
    setPendingPath(destination);

    if (typeof performance !== "undefined") {
      timingRef.current = {
        from,
        to: destination,
        prefetched: prefetchedPathsRef.current.has(destination),
        startedAt: performance.now(),
      };
      performance.clearMarks("dashboard-navigation-start");
      performance.mark("dashboard-navigation-start", { detail: { from, to: destination } });
    }

    clearWatchdog();
    watchdogRef.current = setTimeout(() => {
      if (activeTransitionRef.current?.id !== id) return;
      if (browserDestination() === from) setFailedNavigation({ path: destination, replace });
      window.dispatchEvent(new CustomEvent("obaol:navigation-watchdog", { detail: { from, to: destination } }));
      clearPending(id);
    }, NAVIGATION_TIMEOUT_MS);

    return id;
  }, [clearPending, clearWatchdog]);

  const navigate = useCallback((path: string, options?: { replace?: boolean }) => {
    if (!path) {
      clearPending();
      return;
    }
    const destination = normalizeDashboardDestination(path, typeof window === "undefined" ? undefined : window.location.href);
    const current = typeof window === "undefined" ? pathname : browserDestination();
    if (destination === current) {
      clearPending();
      return;
    }
    if (activeTransitionRef.current?.to === destination) return;
    const transitionId = beginTransition(destination, current, options?.replace);
    // Keep feedback synchronous while allowing React to schedule the route tree.
    // A synchronous router failure must never leave the shell permanently busy.
    try {
      startTransition(() => {
        if (options?.replace) router.replace(destination);
        else router.push(destination);
      });
    } catch {
      clearPending(transitionId);
      setFailedNavigation({ path: destination, replace: options?.replace });
      window.dispatchEvent(new CustomEvent("obaol:navigation-error", { detail: { from: current, to: destination } }));
    }
  }, [beginTransition, clearPending, pathname, router]);

  const prefetch = useCallback((path: string) => {
    const destination = normalizeDashboardDestination(path, typeof window === "undefined" ? undefined : window.location.href);
    if (!destination || destination.split("?")[0] === pathname || prefetchedPathsRef.current.has(destination)) return;
    prefetchedPathsRef.current.add(destination);
    try {
      router.prefetch(destination);
    } catch {
      prefetchedPathsRef.current.delete(destination);
    }
  }, [pathname, router]);

  const markContentReady = useCallback((path = pathname) => {
    const destination = normalizeDashboardDestination(path, typeof window === "undefined" ? undefined : window.location.href);
    const active = activeTransitionRef.current;
    const timing = timingRef.current;
    if (!active) {
      if (destination !== committedDestinationRef.current) setFailedNavigation(null);
      committedDestinationRef.current = destination;
      return;
    }

    const kind = classifyDashboardCommit({
      committed: destination,
      origin: active.from,
      requested: active.to,
      superseded: supersededPathsRef.current,
    });
    if (kind === "origin" || kind === "superseded") return;

    if (kind === "redirect") {
      active.to = destination;
      setPendingPath(destination);
      if (timing) timing.to = destination;
    }

    if (timing && typeof performance !== "undefined") {
      timing.routeCommittedAt = performance.now();
      performance.mark("dashboard-navigation-ready", { detail: { path: destination } });
      try {
        const measure = performance.measure(
          "dashboard-navigation",
          "dashboard-navigation-start",
          "dashboard-navigation-ready",
        );
        if (process.env.NODE_ENV !== "production") console.debug(`[navigation] ${destination} committed in ${Math.round(measure.duration)}ms`);
      } catch {
        // Direct visits do not have a navigation start mark.
      }
    }

    committedDestinationRef.current = destination;
    if (!timing || typeof performance === "undefined") {
      clearPending(active.id);
      return;
    }
    timing.contentReadyAt = performance.now();
    performance.mark("dashboard-navigation-content-ready", { detail: { path: destination, prefetched: timing.prefetched } });
    try {
      performance.measure("dashboard-navigation-content", "dashboard-navigation-start", "dashboard-navigation-content-ready");
    } catch {
      // Direct visits do not have a navigation start mark.
    }
    window.dispatchEvent(new CustomEvent("obaol:navigation-timing", { detail: { ...timing } }));
    clearPending(active.id);
  }, [clearPending, pathname]);

  useEffect(() => () => {
    clearWatchdog();
  }, [clearWatchdog]);

  useEffect(() => {
    const startHistoryNavigation = () => {
      const destination = browserDestination();
      const from = committedDestinationRef.current;
      setFailedNavigation(null);
      if (destination === from) return;
      beginTransition(destination, from);
    };
    const clearOnPageHide = () => clearPending();
    const clearOnNavigationError = (event: Event) => {
      const active = activeTransitionRef.current;
      if (!active) return;
      const detail = (event as CustomEvent).detail || {};
      const failedDestination = detail.to || detail.route;
      if (failedDestination) {
        const normalizedFailure = normalizeDashboardDestination(String(failedDestination), window.location.href);
        if (normalizedFailure !== active.to && normalizedFailure !== committedDestinationRef.current) return;
      }
      clearPending(active.id);
    };
    window.addEventListener("popstate", startHistoryNavigation);
    window.addEventListener("pagehide", clearOnPageHide);
    window.addEventListener("obaol:navigation-error", clearOnNavigationError);
    return () => {
      window.removeEventListener("popstate", startHistoryNavigation);
      window.removeEventListener("pagehide", clearOnPageHide);
      window.removeEventListener("obaol:navigation-error", clearOnNavigationError);
    };
  }, [beginTransition, clearPending]);

  const value = useMemo(() => ({
    pendingPath,
    failedNavigation,
    isNavigating: Boolean(pendingPath),
    navigate,
    prefetch,
    markContentReady,
  }), [failedNavigation, markContentReady, navigate, pendingPath, prefetch]);

  return <DashboardNavigationContext.Provider value={value}>{children}</DashboardNavigationContext.Provider>;
}

export function useDashboardNavigation() {
  const value = useContext(DashboardNavigationContext);
  if (!value) throw new Error("useDashboardNavigation must be used within DashboardNavigationProvider");
  return value;
}
