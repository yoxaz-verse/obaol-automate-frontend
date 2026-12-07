"use client";

import { FiArrowRight, FiShield, FiCheckCircle, FiGlobe } from "react-icons/fi";
import { usePublicAuthStatus } from "@/hooks/usePublicAuthStatus";
import NavigationActionLink from "@/components/ui/NavigationActionLink";

export default function HeroCTA() {
  const { isAuthenticated, loading } = usePublicAuthStatus();
  const href = !loading && isAuthenticated ? "/dashboard" : "/auth";

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-5 pt-5 lg:pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <NavigationActionLink
          href={href}
          loadingText={!loading && isAuthenticated ? "Opening workspace…" : "Opening registration…"}
          className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl border border-obaol-700/20 bg-obaol-500 px-6 py-3.5 text-base font-extrabold text-obaol-950 shadow-[0_10px_24px_-14px_rgba(163,81,57,0.72)] transition-colors hover:bg-obaol-400 sm:px-7"
        >
        <span className="relative z-10">
          Open Workspace
        </span>
        <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-obaol-950/15 text-obaol-950 transition-transform duration-300 group-hover:translate-x-1">
          <FiArrowRight size={18} />
        </span>
        </NavigationActionLink>
        <a href="#execution-lifecycle" className="inline-flex min-h-14 items-center justify-center rounded-xl border border-[var(--public-border)] bg-[var(--public-surface)] px-5 py-3 text-sm font-bold text-foreground transition-colors hover:border-obaol-500 hover:text-obaol-700 dark:hover:text-obaol-300">
          See how it works
        </a>
      </div>

      {/* Trust Highlights Strip */}
      <div className="flex w-full flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold leading-tight text-foreground/60">
        <span className="flex items-start gap-2">
          <FiShield className="mt-0.5 shrink-0 text-obaol-500" size={15} />
          <span>Verified Counterparties</span>
        </span>
        <span className="flex items-start gap-2">
          <FiCheckCircle className="mt-0.5 shrink-0 text-obaol-500" size={15} />
          <span>10-Step Ground Audit</span>
        </span>
        <span className="flex items-start gap-2">
          <FiGlobe className="mt-0.5 shrink-0 text-obaol-500" size={15} />
          <span>India & Export Markets</span>
        </span>
      </div>
    </div>
  );
}
