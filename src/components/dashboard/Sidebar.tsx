"use client";

import React, { useContext, useState } from "react";
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiLoader } from "react-icons/fi";
import { usePathname } from "next/navigation";
import AuthContext from "@/context/AuthContext";
import { sidebarOptions } from "@/utils/utils";
import { getDashboardSidebarSections, getRoleFilteredSidebarOptions, isComingSoonDashboardNavigation } from "@/utils/dashboardNav";
import { getPausedPartnerService, isDashboardRouteActive } from "@/utils/dashboardAccess";
import Image from "next/image";
import { Button, Tooltip } from "@nextui-org/react";
import { useSoundEffect } from "@/context/SoundContext";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { notificationRoutes, supportChatRoutes } from "@/core/api/apiRoutes";
import { useSidebarGovernance } from "@/hooks/useSidebarGovernance";
import { useDashboardNavigation } from "@/context/DashboardNavigationContext";
import { importReservationsQueryOptions, importsQueryOptions } from "@/core/data/useImports";
import { warmDashboardRoute } from "@/core/navigation/dashboardRouteWarmup";

interface SidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (value: boolean) => void;
    isOnboardingLocked?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed, isOnboardingLocked = false }) => {
    const pathname = usePathname();
    const { user } = useContext(AuthContext);
    const { pendingPath, navigate, prefetch } = useDashboardNavigation();
    const queryClient = useQueryClient();
    const [openNavigationGroup, setOpenNavigationGroup] = useState<string | null>(null);
    const governance = useSidebarGovernance();
    const governedPages = governance.isAssociate ? governance.resolved : undefined;

    const filteredOptions = React.useMemo(() => getRoleFilteredSidebarOptions(
        sidebarOptions as any[],
        String(user?.role || ""),
        [...(user?.providedCapabilities || []), ...(user?.soughtCapabilities || [])],
        governedPages,
    ), [governedPages, user?.providedCapabilities, user?.role, user?.soughtCapabilities]);
    const capabilities = React.useMemo(
        () => [...(user?.providedCapabilities || []), ...(user?.soughtCapabilities || [])],
        [user?.providedCapabilities, user?.soughtCapabilities],
    );
    const optionMap = React.useMemo(() => new Map(filteredOptions.map((option) => [option.link, option])), [filteredOptions]);
    const sidebarSections = React.useMemo(() => getDashboardSidebarSections(
        filteredOptions as any[],
        String(user?.role || ""),
        capabilities,
        user?.providedCapabilities || [],
        user?.soughtCapabilities || [],
        governedPages,
    ), [capabilities, filteredOptions, governedPages, user?.providedCapabilities, user?.role, user?.soughtCapabilities]);
    type NavigationRow = { kind: "group" | "section" | "paused"; label: string; links: string[] };
    const navigationRows = sidebarSections.flatMap<NavigationRow>((section) => {
        if (!section.groups) return [{ kind: "section", label: section.label, links: section.links }];

        const activeGroups: NavigationRow[] = [];
        const pausedGroups: NavigationRow[] = [];
        for (const group of section.groups) {
            if (group.links.length > 0 && group.links.every(getPausedPartnerService)) {
                pausedGroups.push({ ...group, kind: "paused" });
            } else {
                activeGroups.push({ ...group, kind: "group" });
            }
        }
        return [...activeGroups, ...pausedGroups];
    });
    const activeNavigationGroup = navigationRows.find((row) => (
        row.kind === "group" && row.links.some((link) => isDashboardRouteActive(pathname, link))
    ));

    const { play } = useSoundEffect();
    const warmDestination = React.useCallback((path: string) => {
        prefetch(path);
        warmDashboardRoute(path, { queryClient, role: user?.role });
        if (path === "/dashboard/imports") {
            void queryClient.prefetchQuery(importsQueryOptions({ mine: false, limit: 20 }));
        } else if (path === "/dashboard/imports/my-listings") {
            void queryClient.prefetchQuery(importsQueryOptions({ mine: true, limit: 20 }));
        } else if (path === "/dashboard/imports/reservations") {
            void queryClient.prefetchQuery(importReservationsQueryOptions({ mine: true, listingId: undefined, limit: 20 }));
        }
    }, [prefetch, queryClient, user?.role]);

    const { data: unreadSummaryData } = useQuery({
        queryKey: ["notifications", "unread-summary"],
        queryFn: async () => {
            const res: any = await getData(notificationRoutes.unreadSummary);
            return res?.data?.data || {};
        },
        enabled: Boolean(user?.id),
        staleTime: 60 * 1000,
        refetchInterval: () => typeof document !== "undefined" && document.visibilityState === "visible" ? 60 * 1000 : false,
        refetchIntervalInBackground: false,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });
    const unreadSummary = unreadSummaryData || {};
    const { data: supportAvailability } = useQuery({
        queryKey: ["support", "availability", "sidebar"],
        queryFn: async () => (await getData(supportChatRoutes.availability, {}, { cacheMode: "bypass" }))?.data?.data || {},
        enabled: Boolean(user?.id),
        refetchInterval: () => typeof document !== "undefined" && document.visibilityState === "visible" ? 30 * 1000 : false,
        refetchIntervalInBackground: false,
        staleTime: 20 * 1000,
    });
    const isSupportStaff = ["admin", "customersupport", "customer-support"].includes(String(user?.role || "").toLowerCase());
    const dotMap: Record<string, number> = {
        "/dashboard/notifications": Number(unreadSummary.notifications || 0),
        "/dashboard/approvals": Number(unreadSummary.approvals || 0),
        "/dashboard/catalog-requests": Number(unreadSummary.approvals || 0),
        "/dashboard/enquiries": Number(unreadSummary.enquiries || 0),
        "/dashboard/orders": Number(unreadSummary.orders || 0),
        "/dashboard/inventory": Number(unreadSummary.inventory || 0),
        "/dashboard/execution-enquiries": Number(unreadSummary.execution || 0) + Number(unreadSummary.bidding || 0),
        "/dashboard/customer-support": isSupportStaff ? Number(supportAvailability?.waitingCount || 0) : Number(unreadSummary.support || 0),
    };

    const handleOptionClick = (e: React.MouseEvent, optionLink: string) => {
        e.preventDefault();
        if (isOnboardingLocked) return;
        if (isComingSoonDashboardNavigation(optionLink, user?.role, capabilities, governedPages)) return;
        if (pathname === optionLink) return;

        play("nav");
        navigate(optionLink);
    };

    const activeNavigationGroupLabel = activeNavigationGroup?.label;
    React.useEffect(() => {
        if (activeNavigationGroupLabel) setOpenNavigationGroup(activeNavigationGroupLabel);
    }, [activeNavigationGroupLabel]);

    const renderOption = (opt: (typeof filteredOptions)[number], nested = false) => {
        const isComingSoon = isComingSoonDashboardNavigation(opt.link, user?.role, capabilities, governedPages);
        const isActive = !isComingSoon && isDashboardRouteActive(pathname, opt.link);
        const badgeCount = Number(dotMap[opt.link] || 0);
        const isDisabled = isOnboardingLocked || isComingSoon;
        const showSupportOnline = opt.link === "/dashboard/customer-support" && Boolean(supportAvailability?.online);
        const isPending = pendingPath === opt.link;

        return (
            <button
                key={opt.name}
                data-navigation-target={opt.link}
                onClick={(e) => handleOptionClick(e, opt.link)}
                onMouseEnter={() => !isDisabled && warmDestination(opt.link)}
                onFocus={() => !isDisabled && warmDestination(opt.link)}
                onTouchStart={() => !isDisabled && warmDestination(opt.link)}
                disabled={isDisabled}
                title={isCollapsed ? (getPausedPartnerService(opt.link) ? `${opt.name} · Paused` : isComingSoon ? `${opt.name} — Coming soon` : opt.name) : undefined}
                className={`w-full group relative flex items-center h-10 rounded-xl border border-transparent outline-none ring-0 transition-all duration-300 ${
                    isActive
                    ? "border-obaol-500/25 db-selected text-[var(--brand-truffle)] dark:text-[var(--brand-flame)] font-bold"
                    : "text-default-500 hover:border-obaol-500/20 hover:text-foreground hover:db-inset"
                } ${isCollapsed ? "justify-center" : `${nested ? "pl-6 pr-3" : "px-3"} gap-3`} ${isDisabled ? "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-default-500" : ""}`}
                aria-disabled={isDisabled}
                aria-current={isActive ? "page" : undefined}
                aria-busy={isPending || undefined}
                aria-label={getPausedPartnerService(opt.link) ? `${opt.name}, paused` : isComingSoon ? `${opt.name}, coming soon` : opt.name}
            >
                {isActive && (
                    <div className="absolute left-0 h-5 w-[3px] rounded-r-full bg-[var(--brand-flame)]" />
                )}
                <div className={`text-[18px] transition-all duration-500 ${isActive ? "scale-110 text-[var(--brand-truffle)] dark:text-[var(--brand-flame)]" : !isDisabled ? "group-hover:scale-110 group-hover:text-obaol-500" : ""}`}>
                    {isPending ? <FiLoader className="animate-spin" aria-hidden="true" /> : opt.icon}
                </div>
                {!isCollapsed && (
                    <span className="truncate text-[12px] font-semibold tabular-nums">
                        {opt.name}
                    </span>
                )}
                {!isCollapsed && isComingSoon && (
                    <span className="ml-auto shrink-0 rounded-full border border-obaol-500/25 bg-obaol-500/10 px-2 py-0.5 text-[7px] font-black  tracking-[0.12em] text-obaol-700 dark:text-obaol-300">
                        Coming soon
                    </span>
                )}
                {!isCollapsed && !isComingSoon && badgeCount > 0 && (
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-danger-500 text-white text-[9px] font-black tracking-widest">
                        {badgeCount > 99 ? "99+" : badgeCount}
                    </span>
                )}
                {!isCollapsed && !isComingSoon && badgeCount === 0 && showSupportOnline && (
                    <span className="ml-auto h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" title="Customer support online" />
                )}
                {isCollapsed && !isComingSoon && badgeCount > 0 && (
                    <span className="absolute right-2 top-2 w-2 h-2 rounded-full bg-danger-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                )}
                {isCollapsed && !isComingSoon && badgeCount === 0 && showSupportOnline && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                )}
                {isCollapsed && isComingSoon && (
                    <span aria-hidden="true" className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-obaol-500" />
                )}
                {isCollapsed && isActive && (
                    <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-obaol-400" />
                )}
            </button>
        );
    };

    return (
        <div
            data-sidebar
            aria-label="Workspace navigation"
            className={`fixed left-0 top-0 h-full min-h-0 z-50 transition-all duration-500 ease-in-out db-shell border-r db-border-subtle hidden xl:flex flex-col backdrop-blur-[22px] ${isCollapsed ? "w-[84px]" : "w-[280px]"}`}
        >
            {/* Structural Accents */}
            <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-obaol-500/10 to-transparent opacity-30" />
            
            {/* Toggle System */}
            <button
                type="button"
                aria-label={isCollapsed ? "Expand navigation" : "Collapse navigation"}
                onClick={() => { play("toggle"); setIsCollapsed(!isCollapsed); }}
                className="absolute -right-4 top-[84px] z-50 h-8 w-8 items-center justify-center rounded-xl border db-border-strong db-panel db-muted outline-none ring-0 shadow-lg transition-all hover:border-obaol-500/50 hover:text-obaol-700 dark:hover:text-obaol-300 group flex"
            >
                {isCollapsed ? <FiChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" /> : <FiChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />}
            </button>

            {/* Console Header */}
            <button
                type="button"
                aria-label="Go to dashboard"
                disabled={isOnboardingLocked}
                className={`relative flex min-h-[72px] w-full items-center px-4 py-4 outline-none ring-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-obaol-500/50 group ${isCollapsed ? "justify-center" : "justify-start"} ${isOnboardingLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                onClick={() => {
                    if (isOnboardingLocked) return;
                    navigate("/dashboard");
                }}
            >
                <Image
                    src="/logo-dark.png"
                    width={100}
                    height={28}
                    alt="OBAOL"
                    priority
                    className={`hidden dark:block h-auto object-contain transition-all duration-300 group-hover:scale-105 ${isCollapsed ? "w-[38px]" : "w-[100px]"}`}
                />
                <Image
                    src="/logo-light.png"
                    width={100}
                    height={28}
                    alt="OBAOL"
                    priority
                    className={`block dark:hidden h-auto object-contain transition-all duration-300 group-hover:scale-105 ${isCollapsed ? "w-[38px]" : "w-[100px]"}`}
                />
            </button>

            {/* Navigation Array */}
            <div className="flex-1 min-h-0 px-4 space-y-0.5 overflow-y-auto overscroll-contain no-scrollbar pb-10">
                {isOnboardingLocked && !isCollapsed && (
                    <div className="mx-2 mb-2 rounded-xl border border-obaol-500/20 bg-obaol-500/10 px-3 py-2">
                        <p className="text-[10px] font-semibold text-obaol-700 dark:text-obaol-300">
                            Complete onboarding to unlock navigation
                        </p>
                    </div>
                )}
                {navigationRows.map((row, idx) => {
                    const rowOptions = row.links.map((link) => optionMap.get(link)).filter(Boolean) as typeof filteredOptions;
                    if (rowOptions.length === 0) return null;

                    if (row.kind === "paused") {
                        const label = `${row.label} · Paused`;
                        return (
                            <div
                                key={row.label}
                                title={isCollapsed ? label : undefined}
                                className={`flex h-9 items-center text-[11px] font-semibold text-red-700 dark:text-red-300 ${isCollapsed ? "justify-center" : "px-3"}`}
                            >
                                {isCollapsed && (
                                    <span aria-hidden="true" className="text-[18px]">{rowOptions[0].icon}</span>
                                )}
                                <span className={isCollapsed ? "sr-only" : "truncate"}>{label}</span>
                            </div>
                        );
                    }

                    if (row.kind === "group" && !isCollapsed) {
                        const isOpen = openNavigationGroup === row.label;
                        const hasActiveLink = row.links.some((link) => isDashboardRouteActive(pathname, link));
                        return (
                            <div key={row.label} className="space-y-0.5">
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenNavigationGroup(isOpen ? null : row.label)}
                                    className={`flex h-9 w-full items-center justify-between rounded-xl border border-transparent px-3 text-[11px] font-semibold outline-none ring-0 transition-colors ${hasActiveLink ? "border-obaol-500/20 text-[var(--brand-truffle)] dark:text-[var(--brand-flame)]" : "db-muted hover:border-obaol-500/20 hover:text-foreground hover:db-inset"}`}
                                >
                                    <span className="truncate">{row.label}</span>
                                    <FiChevronDown size={13} className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                                </button>
                                {isOpen && (
                                    <div className="space-y-0.5 border-l border-default-200/70 dark:border-white/10 ml-3 pl-1">
                                        {rowOptions.map((opt) => renderOption(opt, true))}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                        <div key={`${row.label}-${idx}`} className={`${isCollapsed ? "" : "pt-5"} space-y-2`}>
                            {!isCollapsed && row.label && (
                                <div className="px-3 flex items-center gap-3">
                                    <span className="text-[11px] font-semibold text-default-500">{row.label}</span>
                                    <div className="flex-1 h-[1px] bg-gradient-to-r from-default-200 dark:from-white/5 to-transparent" />
                                </div>
                            )}
                            <div className="space-y-0.5">
                                {rowOptions.map((opt) => renderOption(opt))}
                            </div>
                        </div>
                    );
                })}
            </div>

        </div>
    );
};

export default Sidebar;
