"use client";

import { Suspense, useContext, useState, useEffect } from "react";
import AuthContext from "@/context/AuthContext"; // Adjust the import path as necessary
import TopBar from "@/components/dashboard/TopBar";
import Sidebar from "@/components/dashboard/Sidebar";
import BottomNav from "@/components/dashboard/BottomNav";
import PrivateRoute from "@/components/Login/private-route";
import { usePathname, useRouter } from "next/navigation";
import BrandedLoader from "@/components/ui/BrandedLoader";
import { postData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { ACTION_ROUTES, loadShortcuts, ShortcutAction } from "@/utils/shortcutConfig";
import dynamic from "next/dynamic";
import { AuthenticatedProviders } from "@/app/authenticated-provider";
import { canAccessDashboardRoute } from "@/utils/dashboardAccess";
import { isComingSoonDashboardNavigation } from "@/utils/dashboardNav";
import DashboardContextBar from "@/components/dashboard/DashboardContextBar";
import CompanyApprovalBanner from "@/components/dashboard/CompanyApprovalBanner";
import AccountVerificationBanner from "@/components/dashboard/AccountVerificationBanner";
import LiveNotificationSubscriber from "@/components/dashboard/LiveNotificationSubscriber";
import { SidebarGovernanceProvider, useSidebarGovernance } from "@/hooks/useSidebarGovernance";
import { DashboardNavigationProvider, useDashboardNavigation } from "@/context/DashboardNavigationContext";
import DashboardNavigationProgress from "@/components/dashboard/DashboardNavigationProgress";
import DashboardContentReady from "@/components/dashboard/DashboardContentReady";
import DashboardPerformanceObserver from "@/components/dashboard/DashboardPerformanceObserver";
import { OperatorCompanyCapabilitiesProvider } from "@/hooks/useOperatorCompanyCapabilities";
import DashboardShellErrorBoundary from "@/components/dashboard/DashboardShellErrorBoundary";

const DashboardEnhancements = dynamic(() => import("@/components/dashboard/DashboardEnhancements"), {
  ssr: false,
});

// export const routeRoles: { [key: string]: string[] } = {
//   "/dashboard": [
//     "Admin",
//     "Customer",
//     "ActivityManager",
//     "ProjectManager",
//     "Worker",
//   ],
//   "/dashboard/projects": [
//     "Admin",
//     "Customer",
//     "ActivityManager",
//     "ProjectManager",
//     "Worker",
//   ],
//   "/dashboard/essentials": ["Admin"],
//   "/dashboard/activity": [],
//   "/dashboard/users": ["Admin"],
// };
function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isWideTablet, setIsWideTablet] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  // The dashboard scrolls inside its own container, so Next.js cannot restore
  // its position when routes change. Always start a newly opened page at the top.
  useEffect(() => {
    const scrollContainer = document.querySelector<HTMLElement>("[data-dashboard-scroll]");
    scrollContainer?.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  // Load state on mount
  useEffect(() => {
    const wideTabletQuery = window.matchMedia("(min-width: 1024px) and (max-width: 1279px)");
    const syncTabletMode = () => setIsWideTablet(wideTabletQuery.matches);
    const savedState = localStorage.getItem("sidebarCollapsed");
    if (savedState !== null) {
      setIsCollapsed(savedState === "true");
    }
    syncTabletMode();
    setIsMounted(true);
    wideTabletQuery.addEventListener("change", syncTabletMode);
    return () => wideTabletQuery.removeEventListener("change", syncTabletMode);
  }, []);

  // Sync state to localStorage
  const toggleSidebar = (value: boolean) => {
    if (isWideTablet) return;
    setIsCollapsed(value);
    localStorage.setItem("sidebarCollapsed", String(value));
  };

  const isNavigationCollapsed = isWideTablet ? false : isCollapsed;

  const { user, loading } = useContext(AuthContext);
  const governance = useSidebarGovernance();
  const { isNavigating, navigate, failedNavigation } = useDashboardNavigation();
  const roleLower = String(user?.role || "").toLowerCase();
  const isOperatorFamily = roleLower === "operator" || roleLower === "team";
  const isAssociate = roleLower === "associate";
  const profileComplete = Boolean(user?.name && user?.email && (user as any)?.phone);
  const hasAssociateCompany = Boolean(user?.associateCompanyId);
  const canBypassAssociateOnboarding = isAssociate && profileComplete && hasAssociateCompany;
  const registrationStatus = String(user?.registrationStatus || "").toUpperCase();
  const isRejected = ["associate", "operator", "team"].includes(roleLower)
    && registrationStatus === "REJECTED";
  const isOnboardingLocked =
    (isOperatorFamily && user?.onboardingComplete === false) ||
    (isAssociate && user?.onboardingComplete === false && !canBypassAssociateOnboarding);
  const isApprovalPending = ["associate", "operator", "team"].includes(roleLower)
    && !isRejected
    && user?.onboardingComplete === true
    && String(user?.registrationStatus || "APPROVED").toUpperCase() !== "APPROVED";
  const isWorkspaceLocked = isOnboardingLocked || isApprovalPending || isRejected;

  useEffect(() => {
    if (!user?.id) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    let mounted = true;

    const pingPresence = async () => {
      if (!mounted || document.visibilityState !== "visible") return;
      try {
        await postData(apiRoutes.presence.ping, {});
      } catch {
        // Presence ping is best effort; ignore transient failures.
      }
    };

    void pingPresence();
    timer = setInterval(() => {
      void pingPresence();
    }, 60 * 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void pingPresence();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [user?.id]);

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    const isOnboardingRoute = pathname.startsWith("/dashboard/onboarding");
    const isPendingRoute = pathname.startsWith("/dashboard/pending-approval");
    if (isRejected && !pathname.startsWith("/dashboard/rejected")) {
      router.replace("/dashboard/rejected");
      return;
    }
    if (isOnboardingLocked && !isOnboardingRoute) {
      router.replace("/dashboard/onboarding");
      return;
    }
    if (isApprovalPending && !isPendingRoute) {
      router.replace("/dashboard/pending-approval");
      return;
    }
    if (!isApprovalPending && isPendingRoute) {
      router.replace("/dashboard?approval=approved");
      return;
    }
    if (!isOnboardingLocked && isOnboardingRoute) {
      router.replace("/dashboard");
    }
  }, [isOnboardingLocked, isApprovalPending, isRejected, loading, pathname, router, user]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (event: KeyboardEvent) => {
      const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
      const metaPressed = isMac ? event.metaKey : event.ctrlKey;
      if (!metaPressed) return;
      const key = String(event.key || "").toUpperCase();
      if (!key) return;

      const shortcuts = loadShortcuts();
      const entries = Object.entries(shortcuts) as [ShortcutAction, string][];
      const match = entries.find(([, value]) => String(value || "").toUpperCase() === key);
      if (!match) return;

      const [action] = match;
      const route = ACTION_ROUTES[action];
      const capabilities = [...(user?.providedCapabilities || []), ...(user?.soughtCapabilities || [])];
      if (!route || !canAccessDashboardRoute({ path: route, role: user?.role }) || isComingSoonDashboardNavigation(route, user?.role, capabilities, governance.isAssociate ? governance.resolved : undefined)) return;

      event.preventDefault();
      navigate(route);
    };

    window.addEventListener("keydown", handler, { capture: true });
    return () => window.removeEventListener("keydown", handler, { capture: true } as any);
  }, [navigate, user?.providedCapabilities, user?.role, user?.soughtCapabilities, governance.isAssociate, governance.resolved]);

  if (!isMounted || loading) {
    return (
      <section className="db-bg min-h-screen">
        <BrandedLoader fullScreen showReload message="Loading your workspace" variant="compact" />
      </section>
    );
  }

  return (
    <section data-dashboard-shell className="w-full min-w-0 h-[100dvh] max-h-[100dvh] flex overflow-hidden db-bg relative">
      <DashboardNavigationProgress />
      <Suspense fallback={null}>
        <DashboardContentReady />
      </Suspense>
      <DashboardPerformanceObserver />
      <PrivateRoute pathname={pathname}>
        <LiveNotificationSubscriber userId={user?.id} />
        <DashboardEnhancements />
        {!isWorkspaceLocked && (
          <Sidebar isCollapsed={isNavigationCollapsed} setIsCollapsed={toggleSidebar} isWideTablet={isWideTablet} isOnboardingLocked={isOnboardingLocked} />
        )}

        <div data-dashboard-main data-navigation-mode={isWideTablet ? "tablet-labeled" : isNavigationCollapsed ? "collapsed" : "expanded"} className={`flex-1 min-w-0 min-h-0 flex flex-col transition-all duration-300 ease-in-out h-full ${!isWorkspaceLocked ? (isWideTablet ? "lg:ml-[240px]" : isNavigationCollapsed ? "lg:ml-[84px]" : "lg:ml-[280px]") : "lg:ml-0"}`}>
          <div className="w-full h-full min-h-0 overflow-hidden flex flex-col relative">
            {/* Check if user data is available before rendering TopBar */}
            {user && !isWorkspaceLocked && (
              <TopBar
                username={user.email} // Assuming user.email exists
                role={user.role} // Assuming user.role is a string
                isOnboardingLocked={isOnboardingLocked}
              />
            )}

            {failedNavigation && (
              <div className="mx-3 mb-3 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-warning-500/30 bg-warning-500/10 px-4 py-3 text-sm">
                <p role="status">The requested page didn’t open. You can retry or choose another page.</p>
                {/* A plain link bypasses a stalled request in the client router. */}
                <a
                  href={failedNavigation.path}
                  className="font-semibold underline underline-offset-2"
                  onClick={(event) => {
                    if (!failedNavigation.replace || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    window.location.replace(failedNavigation.path);
                  }}
                >
                  Retry opening page
                </a>
              </div>
            )}

            <div
              data-dashboard-scroll
              className="flex-1 min-h-0 w-full min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain scroll-touch px-1 md:px-0"
              style={{
                paddingBottom: "var(--mobile-app-bottom-space)"
              }}
            >
              <div data-dashboard-content className="max-w-[var(--db-content-width)] mx-auto w-full min-w-0 px-3 pb-4 pt-1 md:p-4 xl:p-6">
                <DashboardContextBar />
                <AccountVerificationBanner />
                <CompanyApprovalBanner />
                <div data-dashboard-navigation-region className="relative" aria-busy={isNavigating || undefined}>
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
        {!isWorkspaceLocked && <BottomNav isOnboardingLocked={isOnboardingLocked} />}
      </PrivateRoute>
    </section>
  );
}

export default function DashboardClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellErrorBoundary>
      <AuthenticatedProviders>
        <DashboardNavigationProvider>
          <SidebarGovernanceProvider>
            <OperatorCompanyCapabilitiesProvider>
              <DashboardLayoutContent>{children}</DashboardLayoutContent>
            </OperatorCompanyCapabilitiesProvider>
          </SidebarGovernanceProvider>
        </DashboardNavigationProvider>
      </AuthenticatedProviders>
    </DashboardShellErrorBoundary>
  );
}
