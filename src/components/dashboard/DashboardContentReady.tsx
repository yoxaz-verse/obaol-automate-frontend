"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useDashboardNavigation } from "@/context/DashboardNavigationContext";
import { dashboardDestinationFromParts } from "@/core/navigation/dashboardDestination";

export default function DashboardContentReady() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const destination = dashboardDestinationFromParts(pathname, searchParams.toString());
  const { markContentReady } = useDashboardNavigation();

  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => markContentReady(destination));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [destination, markContentReady]);

  return null;
}
