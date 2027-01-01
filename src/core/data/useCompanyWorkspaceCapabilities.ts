"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { filterCanonicalPreviewFunctions } from "@/utils/companyFunctionPreview";
import { COMPANY_FUNCTION_TAXONOMY_VERSION, fetchRegisterOptions } from "@/utils/registerOptions";

export const companyWorkspaceInterestsKey = ["company-workspace-interests"] as const;

const toIds = (values: unknown): string[] => Array.isArray(values) ? values.map(String) : [];

export function useCompanyWorkspaceCapabilities(
  associateCompanyId: string,
  enabled = true,
  scope: "associate" | "admin" = "associate",
) {
  const interestsQuery = useQuery({
    queryKey: [...companyWorkspaceInterestsKey, associateCompanyId, scope],
    queryFn: async ({ signal }) => {
      const params = scope === "admin" ? { associateCompanyId } : {};
      const response = await getData("/auth/company-interests/status", params, { signal, cacheMode: "bypass" });
      const profile = response?.data?.data;
      if (String(profile?.associateCompanyId || "") !== associateCompanyId) {
        throw new Error("Approved capabilities are unavailable for this company.");
      }
      return profile;
    },
    enabled: enabled && Boolean(associateCompanyId),
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
  });

  const registerOptionsQuery = useQuery({
    queryKey: ["company-workspace-capability-options", COMPANY_FUNCTION_TAXONOMY_VERSION],
    queryFn: async () => {
      const options = await fetchRegisterOptions();
      if (options.meta.failedKeys.includes("companyFunctions")) {
        throw new Error("Company capability options are unavailable.");
      }
      return options;
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  });

  const capabilityOptions = useMemo(() => {
    const options = registerOptionsQuery.data?.companyFunctions ?? [];
    const canonical = filterCanonicalPreviewFunctions(options);
    return canonical.sort((a, b) => Number(a.orderIndex || 0) - Number(b.orderIndex || 0)
      || String(a.name).localeCompare(String(b.name)));
  }, [registerOptionsQuery.data]);
  const approved = useMemo(() => {
    const profile = interestsQuery.data;
    const selectableIds = new Set(capabilityOptions.map((item) => String(item._id)));
    const providedFunctionIds = toIds(profile?.providedFunctionIds).filter((id) => selectableIds.has(id));
    const soughtFunctionIds = toIds(profile?.soughtFunctionIds ?? profile?.approvedCompanyFunctionIds)
      .filter((id) => selectableIds.has(id));
    return {
      providedFunctionIds,
      soughtFunctionIds,
      providedPriorityIds: toIds(profile?.providedFunctionPriorities).filter((id) => providedFunctionIds.includes(id)),
      soughtPriorityIds: toIds(profile?.soughtFunctionPriorities ?? profile?.approvedCompanyFunctionPriorities)
        .filter((id) => soughtFunctionIds.includes(id)),
    };
  }, [capabilityOptions, interestsQuery.data]);

  return { capabilityOptions, ...approved, interestsQuery, registerOptionsQuery };
}
