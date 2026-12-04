"use client";

import dynamic from "next/dynamic";
import DeferredSection from "@/components/ui/DeferredSection";

function ServiceShowcaseSkeleton() {
  return (
    <section className="bg-background py-14 md:py-20 public-standard-section" aria-hidden="true">
      <div className="container mx-auto max-w-6xl xl:max-w-7xl px-6 sm:px-12 public-layout-container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] lg:gap-12">
          <div className="space-y-4">
            <div className="h-4 w-36 rounded-full bg-content1" />
            <div className="h-14 max-w-sm rounded-2xl bg-content1" />
            <div className="mt-6 space-y-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-36 rounded-2xl border border-default-200 bg-content1/40" />
              ))}
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="min-h-[580px] rounded-[1.75rem] border border-obaol-500/10 bg-content1/45 public-surface-card" />
          </div>
        </div>
      </div>
    </section>
  );
}

const ServiceShowcase = dynamic(() => import("@/components/home/ServiceShowcase"), {
  ssr: false,
  loading: () => <ServiceShowcaseSkeleton />,
});

export default function DeferredServiceShowcase() {
  return (
    <DeferredSection
      id="connected-execution-network"
      rootMargin="480px 0px"
      fallback={<ServiceShowcaseSkeleton />}
    >
      <ServiceShowcase />
    </DeferredSection>
  );
}
