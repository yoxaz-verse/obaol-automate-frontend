"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { packagingRoutes } from "@/core/api/apiRoutes";

export function usePackagingRequirements(companyId: string, mode: string, enabled = true, status?: "OPEN") {
  return useQuery({
    queryKey: ["packaging-requirements", companyId, mode, status],
    queryFn: async () => {
      const response = await getData(packagingRoutes.requirements, status ? { mode, status } : { mode });
      const requirements = response.data.data;
      if (!Array.isArray(requirements)) throw new Error("Packaging requirements are unavailable.");
      return requirements;
    },
    enabled: enabled && (mode === "providing" || mode === "seeking"),
  });
}
