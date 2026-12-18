"use client";

import Link from "next/link";
import Image from "next/image";
import { PublicContainer, PublicLinkButton } from "@/components/public/PublicUI";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { FiVolume2, FiVolumeX, FiChevronDown, FiGrid, FiUsers, FiShoppingBag, FiBookOpen, FiShield, FiMenu, FiX } from "react-icons/fi";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { usePublicAuthStatus } from "@/hooks/usePublicAuthStatus";
import { useSoundEffect } from "@/context/SoundContext";
import { primaryPublicLinks, publicNavigation } from "@/data/publicNavigation";
import NavigationActionLink from "@/components/ui/NavigationActionLink";

const groupIcons = { platform: FiGrid, roles: FiUsers, trade: FiShoppingBag, resources: FiBookOpen, trust: FiShield };

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const desktopTrigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedByHoverRef = useRef(false);
  const pathname = usePathname();
  const { isAuthenticated, loading } = usePublicAuthStatus();
  const { soundEnabled, setSoundEnabled } = useSoundEffect();
  const signedIn = !loading && isAuthenticated;

  const cancelHoverClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const closeMenu = (restoreFocus = false) => {
    cancelHoverClose();
    openedByHoverRef.current = false;
    setOpen(false);
    if (restoreFocus) (desktop ? desktopTrigger : mobileTrigger).current?.focus();
  };

  const openFromHover = () => {
    if (!desktop) return;
    cancelHoverClose();
    if (!open) openedByHoverRef.current = true;
    setOpen(true);
  };

  const scheduleHoverClose = () => {
    if (!desktop) return;
    cancelHoverClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (openedByHoverRef.current) {
        openedByHoverRef.current = false;
        setOpen(false);
      }
    }, 140);
  };

  useEffect(() => () => cancelHoverClose(), []);

  useEffect(() => {
    let frame = 0;
    let lastState = window.scrollY > 20;
    setScrolled(lastState);

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const nextState = window.scrollY > 20;
        if (nextState !== lastState) {
          lastState = nextState;
          setScrolled(nextState);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const update = () => {
      cancelHoverClose();
      openedByHoverRef.current = false;
      setDesktop(media.matches);
      setOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    cancelHoverClose();
    openedByHoverRef.current = false;
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        (desktop ? desktopTrigger : mobileTrigger).current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, desktop]);

  useEffect(() => {
    if (!open || desktop) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open, desktop]);

  const soundButton = (
    <button type="button" role="switch" aria-checked={soundEnabled}
      aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
      onClick={() => setSoundEnabled(!soundEnabled)}
      className="touch-target inline-flex items-center justify-center rounded-xl border border-foreground/10 bg-foreground/[0.03] text-foreground/60 hover:bg-obaol-500/10 hover:text-obaol-600 dark:hover:text-obaol-300">
      {soundEnabled ? <FiVolume2 size={16} /> : <FiVolumeX size={16} />}
    </button>
  );

  return (
    <>
      {open && !desktop && <div aria-hidden="true" onClick={() => closeMenu(true)} className="fixed inset-0 z-[99] bg-black/30 xl:hidden" />}
      <header ref={headerRef} onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }} className="public-site-header sticky top-0 z-[100] safe-pt py-2.5">
        <PublicContainer className="relative">
          <div className={`public-header-shell calm-interaction flex h-16 items-center justify-between gap-3 rounded-2xl border bg-background/92 px-4 backdrop-blur-xl md:px-6 ${scrolled ? "border-obaol-500/45 shadow-[0_10px_24px_-20px_rgba(27,38,50,0.35)]" : "border-foreground/15"}`}>
            <Link href="/" aria-label="OBAOL home" onClick={() => closeMenu()} className="relative flex-shrink-0 flex items-center">
              <Image
                src="/logo-dark.png"
                alt="OBAOL"
                width={100}
                height={27}
                priority
                className="hidden dark:block h-7 w-auto object-contain"
              />
              <Image
                src="/logo-light.png"
                alt="OBAOL"
                width={100}
                height={27}
                priority
                className="block dark:hidden h-7 w-auto object-contain"
              />
            </Link>
            <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5">
              {primaryPublicLinks.map((link) => (
                <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}
                  onClick={() => closeMenu()} className="px-3.5 py-2 text-sm font-semibold text-foreground/75 hover:text-foreground rounded-xl hover:bg-obaol-500/10 aria-[current=page]:text-obaol-600 dark:aria-[current=page]:text-obaol-300 aria-[current=page]:bg-obaol-500/10 transition-colors">
                  {link.label}
                </Link>
              ))}
              <button ref={desktopTrigger} type="button" aria-expanded={open} aria-controls="public-page-directory"
                onMouseEnter={openFromHover}
                onMouseLeave={scheduleHoverClose}
                onClick={() => {
                  cancelHoverClose();
                  if (open && openedByHoverRef.current) {
                    openedByHoverRef.current = false;
                    return;
                  }
                  openedByHoverRef.current = false;
                  setOpen((value) => !value);
                }}
                className="group inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-foreground/75 hover:bg-obaol-500/12 hover:text-obaol-600 dark:hover:text-obaol-300 aria-expanded:bg-obaol-500/12 aria-expanded:text-obaol-600 dark:aria-expanded:text-obaol-300 transition-colors duration-200">
                More <FiChevronDown aria-hidden="true" className={`transition-transform duration-200 group-hover:translate-y-0.5 ${open ? "rotate-180 group-hover:translate-y-0" : ""}`} />
              </button>
            </nav>
            <div className="flex shrink-0 items-center gap-2 xl:gap-3">
              <div className="hidden xl:block"><ThemeSwitcher /></div>
              <div className="hidden sm:flex">{soundButton}</div>
              {!signedIn && (
                <Link href="/auth?view=signin" className="hidden sm:inline-flex min-h-11 items-center px-3 text-sm font-bold text-foreground/80 hover:text-obaol-600 dark:hover:text-obaol-300 transition-colors">
                  Sign In
                </Link>
              )}
              <NavigationActionLink href={signedIn ? "/dashboard" : "/auth"} loadingText={signedIn ? "Opening workspace…" : "Opening registration…"} className="calm-interaction inline-flex min-w-[9.5rem] items-center justify-center gap-2 rounded-xl border border-obaol-700/20 bg-obaol-500 px-4 py-2.5 text-sm font-extrabold text-obaol-950 transition-colors hover:bg-obaol-400">
                {signedIn ? "Open workspace" : "Join Platform"}
              </NavigationActionLink>
              <button ref={mobileTrigger} type="button" onClick={() => setOpen((value) => !value)}
                className="xl:hidden touch-target inline-flex items-center justify-center rounded-lg border border-foreground/10 bg-foreground/[0.04]"
                aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="public-page-directory">
                {open ? <FiX aria-hidden="true" size={20} /> : <FiMenu aria-hidden="true" size={20} />}
              </button>
            </div>
          </div>
          {open && (
            <div
              onMouseEnter={() => { if (desktop) cancelHoverClose(); }}
              onMouseLeave={scheduleHoverClose}
              className="absolute left-4 right-4 top-full z-[100] pt-2"
            >
              <div
                id="public-page-directory"
                className="max-h-[calc(100dvh-var(--safe-top)-var(--safe-bottom)-4.5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-obaol-500/20 bg-content1 p-4 shadow-[0_24px_70px_-24px_rgba(27,38,50,0.55)] dark:bg-brand-blue sm:max-h-[calc(100dvh-var(--safe-top)-var(--safe-bottom)-5.125rem)] xl:p-6"
              >
              <nav aria-label="All public pages" className="columns-1 gap-6 xl:columns-3">
                {publicNavigation.map((group) => {
                  const Icon = groupIcons[group.icon];
                  return (
                    <section key={group.label} aria-label={group.label} className="mb-5 break-inside-avoid">
                      <h2 className="mb-2 flex items-center gap-2 border-b border-foreground/10 px-3 pb-2 text-xs font-bold uppercase tracking-widest text-obaol-700 dark:text-obaol-300">
                        <Icon aria-hidden="true" size={16} />{group.label}
                      </h2>
                      <ul>
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link href={link.href} prefetch={false} aria-current={pathname === link.href ? "page" : undefined}
                              onClick={() => closeMenu(true)}
                              className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-foreground/75 hover:bg-obaol-500/10 hover:text-foreground aria-[current=page]:bg-obaol-500/10 aria-[current=page]:font-semibold aria-[current=page]:text-obaol-700 dark:aria-[current=page]:text-obaol-300">
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </nav>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3 border-t border-foreground/10 pt-4 xl:hidden">
                {!signedIn && <Link href="/auth?view=signin" onClick={() => closeMenu(true)} className="min-h-11 rounded-xl border border-foreground/10 px-4 py-3 text-sm font-semibold">Sign In</Link>}
                <NavigationActionLink href={signedIn ? "/dashboard" : "/auth"} loadingText={signedIn ? "Opening workspace…" : "Getting started…"} onClick={() => closeMenu(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 py-3 text-sm font-bold text-obaol-950">{signedIn ? "Open workspace" : "Get Started"}</NavigationActionLink>
                {soundButton}
              </div>
              <div className="mt-4 flex justify-center border-t border-foreground/10 pt-4 xl:hidden"><ThemeSwitcher /></div>
              </div>
            </div>
          )}
        </PublicContainer>
      </header>
    </>
  );
}
