"use client";

import { FiArrowRight } from "react-icons/fi";
import { usePublicAuthStatus } from "@/hooks/usePublicAuthStatus";
import NavigationActionLink from "@/components/ui/NavigationActionLink";

export default function HeroCTA() {
  const { isAuthenticated, loading } = usePublicAuthStatus();
  const workspaceHref = !loading && isAuthenticated ? "/dashboard" : "/auth";

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <a href="#execution-lifecycle" className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-brand-abyssal px-6 py-3 text-sm font-extrabold text-brand-palladian transition-colors hover:bg-brand-blue dark:bg-brand-flame dark:text-brand-abyssal dark:hover:bg-brand-oatmeal">
        Explore the workflow
        <FiArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
      </a>
      <NavigationActionLink
        href={workspaceHref}
        loadingText={!loading && isAuthenticated ? "Opening workspace…" : "Opening registration…"}
        className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--public-border)] bg-[var(--public-surface)] px-6 py-3 text-sm font-bold text-foreground transition-colors hover:border-brand-truffle hover:text-brand-truffle dark:hover:border-brand-flame dark:hover:text-brand-flame"
      >
        {!loading && isAuthenticated ? "Open workspace" : "Join the platform"}
      </NavigationActionLink>
    </div>
  );
}
