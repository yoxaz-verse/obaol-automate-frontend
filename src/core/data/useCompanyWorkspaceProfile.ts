"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData } from "@/core/api/apiHandler";

export function useCompanyWorkspaceProfile(associateCompanyId: string, enabled = true) {
  const companyQuery = useQuery({
    queryKey: ["company-workspace-company", associateCompanyId],
    queryFn: async () => {
      const response = await getData(`${apiRoutes.associateCompany.getAll}/${associateCompanyId}`);
      return response?.data?.data || null;
    },
    enabled: enabled && Boolean(associateCompanyId),
  });

  const membersQuery = useQuery({
    queryKey: ["company-workspace-members", associateCompanyId],
    queryFn: async () => {
      const response = await getData(apiRoutes.companyGovernance.members);
      return response?.data?.data || { members: [], invitations: [] };
    },
    enabled: enabled && Boolean(associateCompanyId),
  });

  return { companyQuery, membersQuery };
}
