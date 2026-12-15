"use client";

import { TopbarProps } from "@/data/interface-data";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  User,
  Button,
  Divider
} from "@nextui-org/react";
import React, { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CiMenuBurger } from "react-icons/ci";
import { ThemeSwitcher } from "../ThemeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import AuthContext from "@/context/AuthContext";
import { sidebarOptions } from "@/utils/utils";
import { getDashboardSidebarSections, getRoleFilteredSidebarOptions, isComingSoonDashboardNavigation } from "@/utils/dashboardNav";
import { isDashboardRouteActive } from "@/utils/dashboardAccess";
import Image from "next/image";
import { FiBell, FiChevronDown, FiRefreshCw, FiSettings, FiVolume2, FiVolumeX, FiX, FiUser, FiGlobe, FiLogOut } from "react-icons/fi";
import NotificationPanel from "./NotificationPanel";
import { useQuery } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { notificationRoutes } from "@/core/api/apiRoutes";
import { AnimatePresence, motion } from "framer-motion";
import { useSoundEffect } from "@/context/SoundContext";
import { useSidebarGovernance } from "@/hooks/useSidebarGovernance";
import { useDashboardNavigation } from "@/context/DashboardNavigationContext";
import UserAvatar from "@/components/profile/UserAvatar";

const TopBar = ({ username, role, isOnboardingLocked = false }: TopbarProps) => {
  const { logout, user } = useContext(AuthContext);
  const router = useRouter();
  const { navigate, pendingPath, prefetch } = useDashboardNavigation();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMobileNavigationGroup, setOpenMobileNavigationGroup] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuReturnFocusRef = useRef<HTMLElement | null>(null);
  const { soundEnabled, setSoundEnabled } = useSoundEffect();
  const [currentTime, setCurrentTime] = useState("");
  const governance = useSidebarGovernance();
  const governedPages = governance.isAssociate ? governance.resolved : undefined;

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString("en-GB", { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const normalizedRole = String(role || "").toLowerCase();
  const displayRole = (normalizedRole === "operator" || normalizedRole === "team")
    ? "Operator"
    : (role?.charAt(0).toUpperCase() + role.slice(1));

  const { data: unreadData } = useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const res: any = await getData(notificationRoutes.unreadCount);
      return Number(res?.data?.data?.unreadCount || 0);
    },
    refetchInterval: 25000,
  });

  const unreadCount = Number(unreadData || 0);
  const unreadBadge = unreadCount > 99 ? "99+" : String(unreadCount);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (!notificationRef.current) return;
      if (!notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    if (isNotificationOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [isNotificationOpen]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = previousOverflow;
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const openNavigation = () => {
      mobileMenuReturnFocusRef.current = document.activeElement as HTMLElement | null;
      setIsMobileMenuOpen(true);
    };
    window.addEventListener("obaol:open-navigation", openNavigation);
    return () => window.removeEventListener("obaol:open-navigation", openNavigation);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const drawer = mobileMenuRef.current;
    const fallbackTrigger = mobileMenuTriggerRef.current;
    const focusable = () => Array.from(drawer?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])") || []);
    focusable()[0]?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      (mobileMenuReturnFocusRef.current || fallbackTrigger)?.focus();
      mobileMenuReturnFocusRef.current = null;
    };
  }, [isMobileMenuOpen]);

  // Swipe-to-open / swipe-to-close gesture (ChatGPT-style)
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    const EDGE_ZONE = 40;     // px from left edge to trigger open
    const SWIPE_THRESHOLD = 60; // min horizontal distance to register swipe
    const ANGLE_LIMIT = 45;   // max vertical angle to be considered horizontal

    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      // Only treat as horizontal swipe if angle is mostly horizontal
      if (Math.abs(dy) > Math.abs(dx) * Math.tan((ANGLE_LIMIT * Math.PI) / 180)) return;

      if (!isMobileMenuOpen && touchStartX <= EDGE_ZONE && dx > SWIPE_THRESHOLD) {
        // Swipe right from left edge → open
        setIsMobileMenuOpen(true);
      } else if (isMobileMenuOpen && dx < -SWIPE_THRESHOLD) {
        // Swipe left anywhere → close
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [isMobileMenuOpen]);

  // Filter options based on the user's role
  const filteredOptions = getRoleFilteredSidebarOptions(
    sidebarOptions as any[],
    String(role || ""),
    [...(user?.providedCapabilities || []), ...(user?.soughtCapabilities || [])],
    governedPages,
  );
  const capabilities = [...(user?.providedCapabilities || []), ...(user?.soughtCapabilities || [])];
  const pathname = usePathname();
  const optionMap = new Map(filteredOptions.map((o) => [o.link, o]));
  const mobileSections = getDashboardSidebarSections(
    filteredOptions as any[],
    String(role || ""),
    capabilities,
    user?.providedCapabilities || [],
    user?.soughtCapabilities || [],
    governedPages,
  );
  const activeMobileNavigationGroup = mobileSections
    .flatMap((section) => section.groups || [])
    .find((group) => group.links.some((link) => isDashboardRouteActive(pathname, link)));

  const activeMobileNavigationGroupLabel = activeMobileNavigationGroup?.label;
  useEffect(() => {
    if (activeMobileNavigationGroupLabel) setOpenMobileNavigationGroup(activeMobileNavigationGroupLabel);
  }, [activeMobileNavigationGroupLabel]);

  return (
    <div
      data-topbar
      className="relative z-50 mx-2 my-2 flex items-center justify-between gap-2 overflow-visible rounded-2xl border px-3 py-2 text-foreground db-shell db-border-subtle backdrop-blur-[24px] transition-all duration-500 md:mx-3 md:px-4 xl:mx-4 xl:px-6 xl:py-3"
    >
      {/* Structural Accents */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-obaol-500/20 to-transparent opacity-40 dark:opacity-50" />
      <div className="absolute -bottom-[1px] left-12 right-12 h-[1px] bg-gradient-to-r from-transparent via-default-200/50 dark:via-white/5 to-transparent" />

      {/* Left Section: Mission Telemetry & Identity */}
      <div className="flex min-w-0 items-center gap-2 xl:gap-6 xl:divide-x xl:divide-default-200/60 dark:xl:divide-white/5">
        <div className="flex gap-1 md:gap-4 items-center">
          {/* Labeled navigation drawer for mobile and compact tablets. */}
          <div className="lg:hidden">
            <button
              ref={mobileMenuTriggerRef}
              aria-label="Open workspace navigation"
              onClick={() => {
                if (isOnboardingLocked) return;
                mobileMenuReturnFocusRef.current = mobileMenuTriggerRef.current;
                setIsMobileMenuOpen(true);
              }}
              className={`calm-interaction group flex h-10 items-center justify-center gap-2 rounded-xl bg-default-100/80 px-3 hover:bg-obaol-500/10 hover:text-obaol-700 dark:hover:text-obaol-300 ${isOnboardingLocked ? "cursor-not-allowed opacity-50 hover:bg-default-100/80 hover:text-current" : ""}`}
            >
              <CiMenuBurger size={20} />
              <span className="hidden text-sm font-bold sm:inline">Workspace</span>
            </button>

            {mounted && !isOnboardingLocked && createPortal(
              <AnimatePresence>
                {isMobileMenuOpen && (
                  <div className="fixed inset-0 z-[999999]">
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="absolute inset-0 db-overlay backdrop-blur-md"
                    />
                    <motion.div
                      ref={mobileMenuRef}
                      role="dialog"
                      aria-modal="true"
                      aria-label="Workspace navigation"
                      initial={{ x: "-100%" }}
                      animate={{ x: 0 }}
                      exit={{ x: "-100%" }}
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                      className="absolute top-0 left-0 bottom-0 w-[min(21rem,calc(100vw-2rem))] max-w-[calc(100vw-var(--safe-right)-1rem)] db-panel border-r db-border-subtle flex flex-col safe-pt"
                    >
                      {/* Drawer content */}
                      <div className="p-5 sm:p-8 border-b db-border-subtle flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Image src="/logo-dark.png" width={28} height={28} alt="Logo" className="hidden dark:block object-contain" />
                          <Image src="/logo-light.png" width={28} height={28} alt="Logo" className="block dark:hidden object-contain" />
                          <div>
                            <p className="font-black text-xs tracking-widest ">OBAOL</p>
                            <p className="text-[9px] font-bold text-obaol-700  tracking-widest dark:text-obaol-300">Supreme</p>
                          </div>
                        </div>
                        <button aria-label="Close Menu" onClick={() => setIsMobileMenuOpen(false)} className="touch-target rounded-full bg-default-100 flex items-center justify-center">
                          <FiX size={14} />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto scroll-touch p-4 pb-[calc(1rem+var(--safe-bottom))] space-y-6">
                        {mobileSections.map((sec) => (
                           <div key={sec.label}>
                             <p className="text-[10px] font-black text-default-400  tracking-[0.2em] mb-3 px-3">{sec.label}</p>
                             <div className="space-y-1">
                               {sec.groups ? sec.groups.map((group) => {
                                 const isOpen = openMobileNavigationGroup === group.label;
                                 const hasActiveLink = group.links.some((link) => isDashboardRouteActive(pathname, link));
                                 return (
                                   <div key={group.label} className="space-y-1">
                                     <button
                                       type="button"
                                       aria-expanded={isOpen}
                                       onClick={() => setOpenMobileNavigationGroup(isOpen ? null : group.label)}
                                       className={`w-full min-h-11 flex items-center justify-between px-4 py-2.5 rounded-xl text-[10px] font-black  tracking-[0.16em] transition-all ${hasActiveLink ? "text-obaol-700 dark:text-obaol-300 bg-obaol-500/5" : "text-default-500 hover:db-inset"}`}
                                     >
                                       <span>{group.label}</span>
                                       <FiChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                                     </button>
                                     {isOpen && (
                                       <div className="ml-3 pl-2 border-l border-default-200/70 dark:border-white/10 space-y-1">
                                         {group.links.map(l => optionMap.get(l)).filter(Boolean).map((opt: any) => (
                                           <button
                                             key={opt.name}
                                             data-navigation-target={opt.link}
                                             onClick={() => { if (!isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages)) { navigate(opt.link); setIsMobileMenuOpen(false); } }}
                                             onMouseEnter={() => prefetch(opt.link)}
                                             onFocus={() => prefetch(opt.link)}
                                             onTouchStart={() => prefetch(opt.link)}
                                             disabled={isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages)}
                                             aria-label={isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? `${opt.name}, coming soon` : opt.name}
                                             aria-current={isDashboardRouteActive(pathname, opt.link) && !isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? "page" : undefined}
                                             aria-busy={pendingPath === opt.link || undefined}
                                             className={`w-full min-h-11 flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? "cursor-not-allowed text-default-400 opacity-55" : isDashboardRouteActive(pathname, opt.link) ? "bg-obaol-500/10 text-obaol-700 dark:text-obaol-300 font-bold" : "text-default-600 hover:db-inset"}`}
                                           >
                                             <span className="text-lg">{opt.icon}</span>
                                             <span className="text-sm">{opt.name}</span>
                                             {isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) && (
                                               <span className="ml-auto shrink-0 rounded-full border border-obaol-500/25 bg-obaol-500/10 px-2 py-0.5 text-[7px] font-black  tracking-[0.12em] text-obaol-700 dark:text-obaol-300">Coming soon</span>
                                             )}
                                           </button>
                                         ))}
                                       </div>
                                     )}
                                   </div>
                                 );
                               }) : sec.links.map(l => optionMap.get(l)).filter(Boolean).map((opt: any) => (
                                 <button
                                   key={opt.name}
                                   data-navigation-target={opt.link}
                                   onClick={() => { if (!isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages)) { navigate(opt.link); setIsMobileMenuOpen(false); } }}
                                   onMouseEnter={() => prefetch(opt.link)}
                                   onFocus={() => prefetch(opt.link)}
                                   onTouchStart={() => prefetch(opt.link)}
                                   disabled={isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages)}
                                   aria-label={isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? `${opt.name}, coming soon` : opt.name}
                                   aria-current={isDashboardRouteActive(pathname, opt.link) && !isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? "page" : undefined}
                                   aria-busy={pendingPath === opt.link || undefined}
                                   className={`w-full min-h-11 flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) ? "cursor-not-allowed text-default-400 opacity-55" : isDashboardRouteActive(pathname, opt.link) ? "bg-obaol-500/10 text-obaol-700 dark:text-obaol-300 font-bold" : "text-default-600 hover:db-inset"}`}
                                 >
                                   <span className="text-lg">{opt.icon}</span>
                                   <span className="text-sm">{opt.name}</span>
                                   {isComingSoonDashboardNavigation(opt.link, role, capabilities, governedPages) && (
                                     <span className="ml-auto shrink-0 rounded-full border border-obaol-500/25 bg-obaol-500/10 px-2 py-0.5 text-[7px] font-black  tracking-[0.12em] text-obaol-700 dark:text-obaol-300">Coming soon</span>
                                   )}
                                 </button>
                                 ))}
                             </div>
                           </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>,
              document.body
            )}
          </div>

        </div>

        {/* Telemetry Group: Global Synchronization */}
        <div className="hidden h-12 shrink-0 items-center gap-6 xl:flex xl:gap-8">
           <div className="flex flex-col justify-center">
              <span className="text-[12px] font-black text-foreground tracking-[0.12em] tabular-nums flex items-center gap-1.5">
                <span className="w-1 h-3 bg-obaol-500/50 rounded-full shadow-[0_0_8px_rgba(207,152,60,0.25)]" />
                {mounted ? (currentTime || "--:--:--") : "--:--:--"}
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-obaol-700/80 dark:text-obaol-300/80">Local time</span>
           </div>
           
           <div className="hidden xl:flex flex-col justify-center border-l border-default-200/60 dark:border-white/10 pl-6 h-full opacity-60 hover:opacity-100 transition-opacity">
              <span className="text-[11px] font-bold text-default-600 dark:text-white/40 tracking-[0.12em] tabular-nums">
                {mounted ? (new Date().toLocaleTimeString("en-GB", { timeZone: "UTC", hour12: false })) : "--:--:--"}
              </span>
              <span className="mt-0.5 text-[10px] font-medium db-muted">UTC</span>
           </div>
        </div>
      </div>

      {/* Right Section: Command Bar */}
      <div className="flex shrink-0 items-center gap-2 md:gap-4">
        {isOnboardingLocked ? (
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl border border-warning-500/30 bg-warning-500/10">
              <span className="text-[10px] font-black  tracking-[0.25em] text-warning-600">Onboarding Locked</span>
            </div>
            <Button
              size="sm"
              variant="flat"
              color="danger"
              onPress={async () => { await logout(); router.push("/auth"); }}
              className="font-bold"
            >
              Sign Out
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1 rounded-2xl border p-1 db-subtle db-border-subtle">
              <button
                type="button"
                aria-label="Reload dashboard"
                title="Reload dashboard"
                onClick={() => window.location.reload()}
                className="relative hidden h-9 w-9 items-center justify-center rounded-xl text-default-500 transition-all duration-300 hover:db-inset hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500 xl:flex"
              >
                <FiRefreshCw aria-hidden="true" size={17} />
              </button>
              <div className="mx-1 hidden h-4 w-px bg-default-300/50 dark:bg-white/10 xl:block" />
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="relative hidden h-9 w-9 items-center justify-center rounded-xl text-default-500 transition-all duration-300 hover:db-inset hover:text-foreground xl:flex"
              >
                {soundEnabled ? <FiVolume2 size={17} /> : <FiVolumeX size={17} />}
              </button>
              <div className="mx-1 hidden h-4 w-px bg-default-300/50 dark:bg-white/10 xl:block" />
              
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-500 ${
                    unreadCount > 0 ? "bg-obaol-500/15 text-obaol-700 dark:text-obaol-300" : "text-default-500 hover:db-inset hover:text-foreground"
                  }`}
                >
                  <FiBell size={18} />
                  {unreadCount > 0 && (
                    <>
                      <span className="absolute -top-1.5 -right-1.5 z-10 h-5 min-w-[20px] px-1.5 rounded-full bg-danger-500 text-white text-[10px] font-black leading-5 text-center border-2 border-[var(--db-panel)]">
                        {unreadBadge}
                      </span>
                    </>
                  )}
                </button>
                <AnimatePresence>
                  {isNotificationOpen && (
                    <div className="fixed left-3 right-3 top-[calc(5rem+var(--safe-top))] z-[1000] sm:left-auto sm:right-6 sm:top-[88px]">
                      <NotificationPanel onClose={() => setIsNotificationOpen(false)} />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Profile Command */}
            {/* Profile Command Center */}
            <Dropdown 
              {...({ placement: "bottom-end", className: "p-0" } as any)}
            >
              <DropdownTrigger>
                <button aria-label="Open profile menu" className="group flex items-center gap-3 rounded-2xl border border-obaol-500/25 bg-gradient-to-br from-obaol-500/10 to-black/[0.02] p-1.5 outline-none ring-0 transition-all hover:border-obaol-500/50 dark:to-white/5 xl:pr-4">
                  <UserAvatar name={username} src={user?.profilePictureUrl} className="h-9 w-9 rounded-xl text-xs" />
                  <div className="flex flex-col items-start sr-only xl:not-sr-only">
                    <span className="mb-1 text-[11px] font-bold leading-none text-foreground">{username?.split('@')[0]}</span>
                    <span className="text-[9px] font-semibold leading-none text-obaol-700 opacity-80 dark:text-obaol-300">{displayRole}</span>
                  </div>
                </button>
              </DropdownTrigger>
              <DropdownMenu 
                {...({ 
                  "aria-label": "Tactical Profile Options", 
                  className: "w-80 p-2 db-panel backdrop-blur-2xl border db-border-subtle rounded-[1.5rem]", 
                  itemClasses: { 
                    base: "rounded-xl border border-transparent py-3 px-4 outline-none ring-0 transition-all duration-300 data-[focus=true]:border-obaol-500/30 data-[focus=true]:bg-obaol-500/5 data-[focus-visible=true]:outline-none data-[focus-visible=true]:ring-0",
                    title: "text-sm font-bold text-default-700 dark:text-default-200",
                    description: "text-[10px] text-default-400 font-medium"
                  } 
                } as any)}
              >
                <DropdownItem 
                  key="user-info" 
                  isReadOnly 
                  className="px-4 py-6 border-b border-default-100 dark:border-white/5 cursor-default mb-2"
                  textValue="User Profile Header"
                >
                  <div className="flex items-center gap-4">
                    <UserAvatar name={username} src={user?.profilePictureUrl} className="h-12 w-12 rounded-2xl text-lg" />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-foreground">{username?.split('@')[0]}</span>
                      <span className="mt-1 text-[10px] font-semibold text-obaol-700 dark:text-obaol-300">{displayRole}</span>
                    </div>
                  </div>
                </DropdownItem>

                <DropdownItem 
                  key="profile" 
                  startContent={<FiUser size={16} className="text-obaol-600 dark:text-obaol-300" />}
                  onClick={() => navigate("/dashboard/profile")}
                  className="text-[rgb(var(--foreground-rgb))] data-[hover=true]:bg-obaol-500/10 data-[hover=true]:text-obaol-700 dark:data-[hover=true]:text-obaol-300"
                  textValue="Profile"
                >
                   <span className="font-bold text-[rgb(var(--foreground-rgb))]">Profile</span>
                </DropdownItem>

                <DropdownItem key="lang" isReadOnly closeOnSelect={false} textValue="Language">
                   <div className="flex items-center justify-between gap-4 py-1">
                     <div className="flex items-center gap-2">
                       <FiGlobe size={16} className="text-primary-500" />
                       <span className="text-xs font-semibold text-[rgb(var(--foreground-rgb))]">Language</span>
                     </div>
                     <LanguageSwitcher />
                   </div>
                </DropdownItem>

                <DropdownItem key="appearance" isReadOnly closeOnSelect={false} textValue="Theme">
                   <div className="flex items-center justify-between gap-4 py-1">
                     <div className="flex items-center gap-2">
                       <FiSettings size={16} className="text-success-500" />
                       <span className="text-xs font-semibold text-[rgb(var(--foreground-rgb))]">Theme</span>
                     </div>
                     <ThemeSwitcher />
                   </div>
                </DropdownItem>

                <DropdownItem 
                   key="logout" 
                   className="group mt-4 bg-danger-500/10 text-[rgb(var(--foreground-rgb))] transition-all data-[hover=true]:bg-danger-500 data-[hover=true]:text-white" 
                   onClick={async () => { await logout(); router.push("/auth"); }}
                   textValue="Sign out"
                   startContent={<FiLogOut size={16} className="group-hover:translate-x-0.5 transition-transform" />}
                >
                   <span className="text-[12px] font-semibold text-[rgb(var(--foreground-rgb))] group-data-[hover=true]:text-white">Sign out</span>
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </>
        )}
      </div>
    </div>

  );
};

export default TopBar;
