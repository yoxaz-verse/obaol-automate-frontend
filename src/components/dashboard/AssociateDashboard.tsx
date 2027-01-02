"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Progress } from "@nextui-org/react";
import { LuArrowRight, LuFlaskConical, LuLayers, LuPackage, LuTruck, LuWarehouse } from "react-icons/lu";
import { useQuery } from "@tanstack/react-query";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData } from "@/core/api/apiHandler";
import { useCompanyWorkspaceCapabilities } from "@/core/data/useCompanyWorkspaceCapabilities";
import { useCompanyWorkspaceProfile } from "@/core/data/useCompanyWorkspaceProfile";
import { usePackagingRequirements } from "@/core/data/usePackagingRequirements";
import CompanyFunctionComponent from "@/components/dashboard/CompanyFunctionComponent";
import CompanyReferralShareCard from "@/components/referrals/CompanyReferralShareCard";
import TradeScoreCard from "@/components/trade-score/TradeScoreCard";
import { getCompanyProfileReadiness } from "@/utils/companyProfileReadiness";
import { orderCompanyFunctionIds } from "@/utils/companyFunctionPriorities";

type Perspective = "provided" | "sought";

const perspectives = { provided: "Providing", sought: "Seeking" } as const;
const companyPage = "/dashboard/company";
const panelClass = "min-w-0 rounded-2xl border db-border-subtle db-panel p-4";
const icons = {
  packaging: LuPackage,
  testing: LuFlaskConical,
  "warehouse-storage": LuWarehouse,
  "freight-forwarding": LuTruck,
  "inland-logistics": LuTruck,
};

type Props = {
  associateCompanyId: string;
  perspective: Perspective;
  onPerspectiveChange: (perspective: Perspective) => void;
  canManageMembers: boolean;
  actionRequired: number;
  sellingEnquiryId?: string;
};

export default function AssociateDashboard({
  associateCompanyId, perspective, onPerspectiveChange,
  canManageMembers, actionRequired, sellingEnquiryId,
}: Props) {
  const [selection, setSelection] = useState<Partial<Record<Perspective, string>>>({});
  const { companyQuery, membersQuery } = useCompanyWorkspaceProfile(associateCompanyId);
  const company = companyQuery.data;
  const {
    capabilityOptions, providedFunctionIds, soughtFunctionIds, providedPriorityIds, soughtPriorityIds,
    interestsQuery, registerOptionsQuery,
  } = useCompanyWorkspaceCapabilities(associateCompanyId, Boolean(associateCompanyId));
  const activePerspective = perspective === "provided" && !providedFunctionIds.length && soughtFunctionIds.length
    ? "sought" : perspective === "sought" && !soughtFunctionIds.length && providedFunctionIds.length ? "provided" : perspective;
  const activeIds = activePerspective === "provided" ? providedFunctionIds : soughtFunctionIds;
  const priorities = activePerspective === "provided" ? providedPriorityIds : soughtPriorityIds;
  const byId = new Map(capabilityOptions.map((item) => [String(item._id), item]));
  const services = orderCompanyFunctionIds(activeIds, priorities).map((id) => byId.get(id)!);
  const selected = services.find((item) => item.slug === selection[activePerspective]) ?? services[0];
  const slug = selected?.slug;
  const priorityRank = priorities.indexOf(String(selected?._id)) + 1;
  const showPackagingCount = slug === "packaging" && activePerspective === "provided" && Boolean(associateCompanyId);
  const packaging = usePackagingRequirements(associateCompanyId, "providing", showPackagingCount, "OPEN");
  const selling = (slug === "seller" && activePerspective === "provided") || (slug === "buyer" && activePerspective === "sought");
  const activity = selling && sellingEnquiryId
    ? {
      label: "A buyer enquiry needs your response.",
      nextAction: {
        label: "Review enquiry",
        href: `/dashboard/enquiries/${sellingEnquiryId}`,
        description: "Reply to the buyer to keep the enquiry moving.",
      },
    }
    : showPackagingCount && packaging.isSuccess && !packaging.isError
      ? { label: packaging.data.length
        ? `${packaging.data.length.toLocaleString()} matching open ${packaging.data.length === 1 ? "inquiry" : "inquiries"}`
        : "No matching open packaging inquiries." }
      : undefined;
  const capabilitiesLoading = interestsQuery.isLoading || registerOptionsQuery.isLoading;
  const capabilitiesError = interestsQuery.isError || registerOptionsQuery.isError;
  const { profileChecks, profileCompleteness } = getCompanyProfileReadiness(
    company, providedFunctionIds.length > 0 && soughtFunctionIds.length > 0, Boolean(membersQuery.data?.members?.length),
  );
  const nextCheck = profileChecks.find((item) => !item.complete);
  const readinessQueries = [companyQuery, membersQuery, interestsQuery, registerOptionsQuery];
  const readinessLoading = readinessQueries.some((query) => query.isLoading);
  const readinessAvailable = !readinessLoading && Boolean(company && membersQuery.data) &&
    !readinessQueries.some((query) => query.isError);
  const membership = useQuery({
    queryKey: ["company-membership-requests", associateCompanyId],
    queryFn: async () => (await getData(apiRoutes.companyGovernance.membershipRequests, { status: "PENDING" })).data.data,
    enabled: Boolean(associateCompanyId) && canManageMembers,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
  const membershipCount = canManageMembers && Array.isArray(membership.data) ? membership.data.length : 0;

  return (
    <div className="space-y-4">
      <section className={panelClass} aria-labelledby="dashboard-readiness">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h1 id="dashboard-readiness" className="font-bold">Profile readiness</h1>
            <p className="text-sm text-default-500">
              {!associateCompanyId ? "Link a company to set up your profile." :
                readinessLoading ? "Checking your profile…" :
                !readinessAvailable ? "Profile progress is unavailable." :
                nextCheck ? `Next step: ${nextCheck.label}` : "Your profile is complete."}
            </p>
          </div>
          <Button as={Link} href={associateCompanyId ? `${companyPage}#profile-readiness` : companyPage} size="sm"
            variant={nextCheck ? "solid" : "flat"}
            className={nextCheck ? "bg-obaol-500 font-bold text-obaol-950" : undefined}
            endContent={<LuArrowRight aria-hidden />}>
            {readinessAvailable && nextCheck ? "Complete profile" : "Open company profile"}
          </Button>
        </div>
        {readinessAvailable && <Progress className="mt-2" size="sm" color="warning" value={profileCompleteness}
          showValueLabel aria-label="Company profile completeness" />}
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,18rem)]">
        <div className={panelClass}>
          <div role="group" aria-label="Service perspective" className="inline-flex gap-1 rounded-xl bg-default-100 p-1">
            {(["provided", "sought"] as const).map((mode) => (
              <Button key={mode} size="sm" aria-pressed={mode === activePerspective}
                variant={mode === activePerspective ? "solid" : "light"}
                className={mode === activePerspective ? "bg-obaol-500 font-bold text-obaol-950" : "font-semibold"}
                onPress={() => onPerspectiveChange(mode)}
                isDisabled={mode === "provided" ? !providedFunctionIds.length : !soughtFunctionIds.length}>
                {perspectives[mode]}
              </Button>
            ))}
          </div>
          {services.length > 0 && (
            <div role="group" aria-label="Configured services" className="mt-3 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
              {services.map(({ slug: key, name }) => {
                const Icon = icons[key as keyof typeof icons] || LuLayers;
                return <Button key={key} variant={key === slug ? "flat" : "bordered"}
                  color={key === slug ? "warning" : "default"} aria-pressed={key === slug}
                  className="h-auto min-h-11 min-w-0 justify-start gap-1.5 whitespace-normal px-2 py-1 text-left text-xs leading-tight sm:justify-center sm:gap-2 sm:px-4 sm:text-sm sm:leading-normal"
                  startContent={<Icon aria-hidden className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />}
                  onPress={() => setSelection((previous) => ({ ...previous, [activePerspective]: key }))}>
                  {name}
                </Button>;
              })}
            </div>
          )}
          <div className="mt-4">
            {capabilitiesLoading ? (
              <p role="status" className="text-sm text-default-600">Loading approved capabilities…</p>
            ) : capabilitiesError ? (
              <div className="flex flex-wrap items-center gap-3">
                <p role="status" className="text-sm text-default-600">Approved capabilities are temporarily unavailable.</p>
                <Button size="sm" variant="flat" onPress={() => {
                  void interestsQuery.refetch();
                  void registerOptionsQuery.refetch();
                }}>Retry</Button>
              </div>
            ) : selected ? (
              <CompanyFunctionComponent
                slug={selected.slug}
                name={selected.name}
                perspective={activePerspective}
                priorityRank={priorityRank}
                activity={activity}
              />
            ) : (
              <section className="rounded-xl border db-border-subtle db-inset p-4">
                <h2 className="text-lg font-bold">Set up your services</h2>
                <p className="mt-1 text-sm text-default-500">Choose the services your company provides or seeks in your profile.</p>
                <Button as={Link} href={companyPage} className="mt-4 bg-obaol-500 font-bold text-obaol-950">
                  Configure services
                </Button>
              </section>
            )}
          </div>
          {(membershipCount > 0 || actionRequired > 0) && (
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {membershipCount > 0 && <Link className="underline" href={`${companyPage}#membership-requests`}>
                Review membership requests ({membershipCount})
              </Link>}
              {actionRequired > 0 && <Link className="underline" href="/dashboard/enquiries">Review enquiries ({actionRequired})</Link>}
            </div>
          )}
        </div>

        {associateCompanyId && <aside aria-label="Company overview" className="grid min-w-0 gap-3">
          <TradeScoreCard compact companyId={associateCompanyId} />
          <CompanyReferralShareCard compact />
        </aside>}
      </div>
    </div>
  );
}
