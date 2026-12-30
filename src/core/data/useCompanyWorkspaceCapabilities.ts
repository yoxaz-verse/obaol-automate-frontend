"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { COMPANY_FUNCTION_TAXONOMY_VERSION, fetchRegisterOptions } from "@/utils/registerOptions";

const MAIN_CATEGORY_SLUGS = new Set([
  "buyer", "seller", "agritech-companies", "packaging", "testing", "warehouse-storage",
  "importing-to-india", "freight-forwarding", "inland-logistics",
]);

export function useCompanyWorkspaceCapabilities(
  associateCompanyId: string,
  company: { providedCapabilities?: unknown; soughtCapabilities?: unknown } | undefined | null,
  enabled = true,
) {
  const interestsQuery = useQuery({
    queryKey: ["company-workspace-interests", associateCompanyId],
    queryFn: async () => {
      const response = await getData("/auth/company-interests/status");
      return response?.data?.data || null;
    },
    enabled: enabled && Boolean(associateCompanyId),
  });

  const registerOptionsQuery = useQuery({
    queryKey: ["company-workspace-capability-options", COMPANY_FUNCTION_TAXONOMY_VERSION],
    queryFn: fetchRegisterOptions,
    enabled,
    staleTime: 5 * 60 * 1000,
  });

  const capabilityOptions = useMemo(
    () => (Array.isArray(registerOptionsQuery.data?.companyFunctions) ? registerOptionsQuery.data.companyFunctions : [])
      .filter((item: any) => MAIN_CATEGORY_SLUGS.has(String(item?.slug || "")))
      .sort((a: any, b: any) => Number(a?.orderIndex || 0) - Number(b?.orderIndex || 0)),
    [registerOptionsQuery.data]
  );
  const capabilityBySlug = useMemo(
    () => new Map(capabilityOptions.map((item: any) => [String(item?.slug || "").toLowerCase(), item])),
    [capabilityOptions]
  );
  const idsFromSlugs = (values: any) => (Array.isArray(values) ? values : [])
    .map((slug: any) => String(capabilityBySlug.get(String(slug).toLowerCase())?._id || ""))
    .filter(Boolean);
  const providedFunctionIds = Array.isArray(interestsQuery.data?.providedFunctionIds)
    ? interestsQuery.data.providedFunctionIds.map(String)
    : idsFromSlugs(interestsQuery.data?.providedCapabilities || company?.providedCapabilities);
  const soughtFunctionIds = Array.isArray(interestsQuery.data?.soughtFunctionIds)
    ? interestsQuery.data.soughtFunctionIds.map(String)
    : Array.isArray(interestsQuery.data?.approvedCompanyFunctionIds)
      ? interestsQuery.data.approvedCompanyFunctionIds.map(String)
      : idsFromSlugs(interestsQuery.data?.soughtCapabilities || company?.soughtCapabilities);
  const selectableIds = new Set(capabilityOptions.map((item: any) => String(item._id)));
  return {
    capabilityOptions,
    providedFunctionIds: providedFunctionIds.filter((id: string) => selectableIds.has(id)),
    soughtFunctionIds: soughtFunctionIds.filter((id: string) => selectableIds.has(id)),
    interestsQuery,
    registerOptionsQuery,
  };
}
