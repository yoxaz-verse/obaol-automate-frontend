"use client";

import React from "react";
import Image from "next/image";
import { MotionConfig } from "framer-motion";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle, FiChevronDown } from "react-icons/fi";

type LeftPanelContent = {
    headline: string;
    highlight?: string;
    description?: string;
    points?: string[];
    guidanceSections?: Array<{
        title: string;
        body: string;
    }>;
    tags?: string[];
    footer?: string;
    knowMoreLink?: string;
};

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    topContent?: React.ReactNode;
    cardMaxWidthClass?: string;
    embedded?: boolean;
    leftPanel?: LeftPanelContent;
    roleIdentity?: {
        roleKey: "associate" | "operator";
        panelLabel: string;
        motifClassName: string;
        highlightClassName: string;
        audienceLabels?: string[];
    };
    onboarding?: boolean;
    stableContentTop?: boolean;
}

const TypewriterEffect = ({ words }: { words: string[] }) => {
    return <span translate="no">{words[0]}</span>;
};

const LeftPanelContentBlock = ({ leftPanel, roleIdentity, compact = false }: { leftPanel: LeftPanelContent; roleIdentity?: AuthLayoutProps["roleIdentity"]; compact?: boolean }) => (
    <div className={`${compact ? "space-y-4" : "space-y-7"} text-center lg:text-left`}>
        <div>
            {roleIdentity && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1">
                    <span className="h-2 w-2 rounded-full bg-obaol-500" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 dark:text-foreground/70">
                        {roleIdentity.panelLabel}
                    </span>
                </div>
            )}
            <p className={`${compact ? "text-2xl md:text-3xl" : "text-4xl xl:text-5xl"} mb-2 font-bold leading-[1.02] tracking-tight text-brand-abyssal dark:text-foreground`}>
                {leftPanel.headline} <br />
                <span className={`bg-clip-text text-transparent ${roleIdentity?.highlightClassName || "bg-gradient-to-r from-obaol-700 via-obaol-500 to-amber-500 dark:from-obaol-200 dark:via-obaol-400 dark:to-obaol-600"}`}>
                    {leftPanel.highlight || "TRADE WORKSPACE"}
                </span>
            </p>
        </div>

        <div className="max-w-lg mx-auto lg:mx-0 space-y-5">
            {leftPanel.description && (
                <p className="border-l-2 border-obaol-500/40 pl-4 text-sm font-medium leading-relaxed text-slate-600 dark:text-foreground/60 xl:text-base">
                    {leftPanel.description}
                </p>
            )}

            {!compact && !!leftPanel.guidanceSections?.length && (
                <div className={`grid ${compact ? "gap-2" : "gap-3"}`}>
                    {leftPanel.guidanceSections.map((section) => (
                        <div key={section.title} className={`text-left ${compact ? "flex gap-2.5 rounded-xl bg-slate-50/80 p-3 dark:bg-white/[0.04]" : "rounded-lg border border-obaol-200/70 bg-white/75 p-3 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"}`}>
                            {compact && <FiCheckCircle className="mt-0.5 shrink-0 text-obaol-600" aria-hidden />}
                            <div>
                            <p className={`${compact ? "text-xs tracking-normal" : "text-[10px] uppercase tracking-[0.22em]"} font-bold text-slate-800 dark:text-foreground`}>
                                {section.title}
                            </p>
                            <p className={`${compact ? "mt-0.5 text-sm leading-5" : "mt-1 text-xs leading-relaxed"} font-normal text-slate-600 dark:text-foreground/60`}>
                                {section.body}
                            </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!compact && !!leftPanel.points?.length && (
                <div className="grid gap-2 pt-1">
                    {leftPanel.points.map((point, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-foreground/50 uppercase tracking-widest group/point">
                            <div className="h-1.5 w-1.5 rounded-full bg-obaol-500/30 transition-colors group-hover/point:bg-obaol-500" />
                            {point}
                        </div>
                    ))}
                </div>
            )}

            {!compact && !!leftPanel.tags?.length && (
                <div className="flex flex-wrap gap-1.5 justify-center lg:justify-start">
                    {leftPanel.tags.map((tag, idx) => (
                        <span
                            key={`${tag}-${idx}`}
                            className="px-2.5 py-1 rounded-md border border-slate-200 bg-white/80 text-[9px] font-bold uppercase tracking-wide text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-foreground/70"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {!compact && !!roleIdentity?.audienceLabels?.length && (
                <div className="pt-1 space-y-2.5">
                    <p className="text-[9px] font-black uppercase tracking-[0.28em] text-slate-500 dark:text-default-400">
                        Primary Users
                    </p>
                    <div className="flex flex-wrap gap-1.5 justify-center lg:justify-start">
                        {roleIdentity.audienceLabels.map((tag, idx) => (
                            <span
                                key={`${tag}-${idx}`}
                                className="px-2.5 py-0.5 rounded-full border border-slate-200 bg-white/80 text-[9px] font-bold uppercase tracking-wide text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-foreground/70"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 justify-center lg:justify-start">
                {leftPanel.knowMoreLink && (
                    <Link
                        href={leftPanel.knowMoreLink}
                        className={`group inline-flex items-center justify-center gap-2 rounded-lg border border-obaol-200 bg-white px-5 py-2.5 text-[9px] font-bold uppercase tracking-[0.18em] transition-all hover:border-obaol-500/30 hover:bg-obaol-500/10 hover:text-obaol-700 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-obaol-500/20 dark:hover:text-obaol-300 ${compact ? "" : "shadow-sm"}`}
                    >
                        Learn about this role
                        <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                )}
                {leftPanel.footer && (
                    <span className="inline-flex items-center justify-center rounded-lg border border-transparent px-3 py-2 text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-foreground/40">
                        {leftPanel.footer}
                    </span>
                )}
            </div>
        </div>
    </div>
);

const MobileOnboardingGuidance = ({ leftPanel }: { leftPanel: LeftPanelContent }) => (
    <details className="onboarding-mobile-guidance">
        <summary>
            <span>Why we ask this</span>
            <FiChevronDown aria-hidden />
        </summary>
        {leftPanel.description && <p>{leftPanel.description}</p>}
        {!!leftPanel.guidanceSections?.length && (
            <ul>
                {leftPanel.guidanceSections.map((section) => <li key={section.title}><b>{section.title}:</b> {section.body}</li>)}
            </ul>
        )}
    </details>
);

const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children, topContent, cardMaxWidthClass = "max-w-[460px]", embedded = false, leftPanel, roleIdentity, onboarding = false, stableContentTop = false }) => {
    if (embedded) {
        return (
            <div data-auth-embedded className="w-full text-foreground">
                {topContent && <div className="mb-4">{topContent}</div>}
                <div className={leftPanel ? "onboarding-embedded-grid mx-auto grid w-full items-start" : `w-full ${cardMaxWidthClass} mx-auto`}>
                    {leftPanel && (
                        <aside className="onboarding-guidance-panel order-2 hidden lg:sticky lg:order-1 lg:block">
                            <LeftPanelContentBlock leftPanel={leftPanel} roleIdentity={roleIdentity} compact />
                        </aside>
                    )}
                    <main data-auth-form-card className={`onboarding-workspace-card min-w-0 ${leftPanel ? "order-1 lg:order-2" : ""}`}>
                        {onboarding && leftPanel && <MobileOnboardingGuidance leftPanel={leftPanel} />}
                        <div className="onboarding-workspace-header flex flex-col text-left">
                            <span className="onboarding-workspace-eyebrow">Account setup</span>
                            <h2 className="text-2xl font-bold tracking-tight text-brand-abyssal dark:text-foreground sm:text-[1.75rem]">
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="text-sm font-medium text-slate-500 dark:text-foreground/60">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                        <div className="space-y-4">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <MotionConfig reducedMotion="user">
        <div data-testid="auth-layout" className="relative flex min-h-screen min-h-[100dvh] w-full overflow-hidden bg-obaol-50/45 text-brand-abyssal selection:bg-obaol-500/30 dark:bg-brand-abyssal dark:text-foreground">
            {/* Branded background layer */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(207,152,60,0.08)_0%,_transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_50%,_rgba(207,152,60,0.03)_0%,_transparent_50%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:50px_50px]" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000005_1px,transparent_1px),linear-gradient(to_bottom,#00000005_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:10px_10px]" />
                
                {/* Ambient Glows */}
                <div className="absolute left-[-10%] top-[-10%] h-[50%] w-[50%] rounded-full bg-obaol-500/10 opacity-30 blur-[150px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary-500/10 rounded-full blur-[150px] opacity-20" />
            </div>

            <div className="relative z-10 flex min-h-screen min-h-[100dvh] w-full flex-col lg:flex-row">
                {/* Left Side: Tactical Branding */}
                <div
                className="relative hidden w-5/12 flex-col items-center justify-center overflow-hidden border-r border-obaol-200/70 bg-white/70 p-8 backdrop-blur-2xl dark:border-obaol-500/10 dark:bg-white/[0.01] lg:flex xl:p-10"
                >
                    {/* Background Scanline */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(27,38,50,0)_50%,rgba(27,38,50,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_4px,3px_100%] pointer-events-none opacity-20" />

                    <div className="relative z-20 w-full max-w-xl mx-auto">
                        <Link href="/" className="flex items-center gap-4 mb-8 group cursor-pointer justify-center lg:justify-start">
                            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-obaol-500/30 bg-obaol-500/10 transition-transform duration-500 group-hover:scale-110 p-1.5">
                                <Image src="/logo-dark.png" alt="OBAOL" width={34} height={34} className="hidden dark:block object-contain" />
                                <Image src="/logo-light.png" alt="OBAOL" width={34} height={34} className="block dark:hidden object-contain" />
                                <div className="absolute inset-0 bg-obaol-500/20 opacity-0 blur-xl transition-opacity group-hover:opacity-100" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-bold leading-none tracking-tight">OBAOL <span className="bg-gradient-to-r from-obaol-700 to-obaol-500 bg-clip-text text-transparent dark:from-obaol-200">SUPREME</span></span>
                                <span className="text-[9px] font-black tracking-[0.3em] text-slate-500 dark:text-default-400">AGRO TRADE EXECUTION PLATFORM</span>
                            </div>
                        </Link>

                        {leftPanel ? (
                            <LeftPanelContentBlock leftPanel={leftPanel} roleIdentity={roleIdentity} compact={onboarding} />
                        ) : (
                            <div className="space-y-8">
                                <p className="mb-4 text-5xl font-bold uppercase leading-[0.9] tracking-tight text-brand-abyssal dark:text-foreground xl:text-7xl">
                                    OBAOL <br />
                                    <span className="block min-h-[1.2em] bg-gradient-to-r from-obaol-200 via-obaol-400 to-obaol-600 bg-clip-text leading-tight text-transparent">
                                        <TypewriterEffect words={["BUYING", "SELLING", "LOGISTICS", "INVENTORY", "TRADE EXECUTION"]} />
                                    </span>
                                </p>
                                <p className="max-w-sm border-l-2 border-obaol-500/40 pl-6 text-xl font-medium leading-relaxed text-slate-600 dark:text-foreground/60">
                                    Bring product discovery, verification, logistics, documents, and orders into one guided workflow.
                                </p>
                            </div>
                        )}
                    </div>

                    
                </div>

                {/* Right side: account form */}
                <div className="auth-scroll-region relative flex min-h-screen min-h-[100dvh] w-full flex-col overflow-y-auto bg-transparent custom-scrollbar lg:w-7/12">
                    <div className={`relative z-10 flex flex-grow justify-center p-4 lg:px-8 lg:pb-8 xl:px-10 xl:pb-10 ${stableContentTop ? "items-start py-6 lg:pt-[clamp(4rem,14vh,10rem)]" : "items-center lg:pt-8 xl:pt-10"}`}>
                        <div
                            className={`w-full ${cardMaxWidthClass} relative ${stableContentTop ? "my-auto lg:my-0" : ""}`}
                        >
                            {/* Card Decoration */}
                            <div className="absolute left-1/2 top-0 -z-10 hidden h-[120%] w-[120%] -translate-x-1/2 rounded-full bg-obaol-500/[0.04] blur-[120px] lg:block" />
                            {roleIdentity && (
                                <div className={`absolute inset-4 rounded-[2.3rem] border border-white/5 -z-10 pointer-events-none ${roleIdentity.motifClassName}`} />
                            )}

                            <div className="relative group">
                                <div
                                    data-testid="auth-card"
                                    className={`relative overflow-hidden border-0 bg-transparent p-0 lg:border lg:bg-white/95 lg:p-7 lg:dark:bg-brand-blue/95 ${onboarding ? "rounded-none lg:rounded-2xl lg:border-slate-200 lg:dark:border-white/10" : "rounded-none lg:rounded-[2.5rem] lg:border-obaol-200/60 lg:dark:border-obaol-500/10"}`}
                                >
                                    {/* Glass Accents */}
                                    <div className="absolute inset-x-0 top-0 hidden h-px bg-gradient-to-r from-transparent via-white/10 to-transparent lg:block" />
                                    <div className="absolute right-0 top-0 -mr-20 -mt-20 hidden h-40 w-40 rounded-full bg-obaol-500/10 opacity-0 blur-[80px] transition-opacity duration-1000 group-hover:opacity-100 lg:block" />

                                    {onboarding && leftPanel && <MobileOnboardingGuidance leftPanel={leftPanel} />}
                                    {stableContentTop && (
                                        <div className="mx-auto mb-6 flex w-fit justify-center lg:hidden">
                                            <Image src="/logo-dark.png" alt="OBAOL" width={144} height={40} className="hidden h-auto object-contain dark:block" />
                                            <Image src="/logo-light.png" alt="OBAOL" width={144} height={40} className="h-auto object-contain dark:hidden" />
                                        </div>
                                    )}
                                    <div className={`relative mb-4 ${stableContentTop ? "text-center lg:text-left" : ""}`}>
                                        <h1 className="text-2xl font-bold leading-none tracking-tight text-brand-abyssal dark:text-foreground lg:text-3xl">
                                            {title}
                                        </h1>
                                        {subtitle && (
                                            <p className={`${onboarding ? "text-sm font-medium normal-case tracking-normal opacity-100" : "text-[10px] font-bold uppercase tracking-[0.18em] opacity-60"} mt-2 text-slate-500 dark:text-default-400`}>
                                                {subtitle}
                                            </p>
                                        )}
                                    </div>

                                    {children}
                                </div>

                                {/* Account security note */}
                                <div className="mt-4 hidden items-center justify-center gap-3 opacity-35 dark:opacity-20 lg:flex">
                                    <div className="h-px flex-grow bg-gradient-to-r from-transparent to-divider" />
                                    <div className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 dark:text-default-400 whitespace-nowrap">
                                        Secure Connection
                                    </div>
                                    <div className="h-px flex-grow bg-gradient-to-l from-transparent to-divider" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </MotionConfig>
    );
};

export default AuthLayout;
