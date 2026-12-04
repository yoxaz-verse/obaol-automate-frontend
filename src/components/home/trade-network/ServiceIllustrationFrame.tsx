"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { ServiceChapter } from "@/components/home/trade-network/executionChapters";

type ServiceIllustrationFrameProps = {
  service: ServiceChapter;
  prefersReducedMotion: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export default function ServiceIllustrationFrame({
  service,
  prefersReducedMotion,
  className = "h-36 w-full",
  sizes = "(max-width: 767px) 100vw, 260px",
  priority = false,
}: ServiceIllustrationFrameProps) {
  const Icon = service.icon;

  return (
    <div
      data-service-illustration="true"
      data-illustration-service={service.id}
      className={`relative overflow-hidden rounded-2xl border border-default-200/80 bg-content2 dark:border-default-400/20 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={service.id}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full"
        >
          <Image
            src={service.image}
            alt={service.imageAlt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover"
            style={{ objectPosition: service.imagePosition }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-abyssal/65 via-transparent to-transparent" />
          <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center gap-2">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-brand-abyssal"
              style={{ backgroundColor: service.accent }}
            >
              <Icon size={12} />
            </span>
            <span className="truncate text-[11px] font-bold text-white drop-shadow-sm">
              {service.title}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
