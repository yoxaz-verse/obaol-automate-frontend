"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Progress, Skeleton } from "@nextui-org/react";
import { LuArrowRight, LuFlaskConical, LuLayers, LuPackage, LuTruck, LuWarehouse } from "react-icons/lu";
import { useQuery } from "@tanstack/react-query";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData } from "@/core/api/apiHandler";
import { useCompanyFunctionDashboard } from "@/core/data/useCompanyFunctionDashboard";
import { useCompanyWorkspaceCapabilities } from "@/core/data/useCompanyWorkspaceCapabilities";
import { useCompanyWorkspaceProfile } from "@/core/data/useCompanyWorkspaceProfile";
import { usePackagingRequirements } from "@/core/data/usePackagingRequirements";
import CompanyFunctionComponent from "@/components/dashboard/CompanyFunctionComponent";
import CompanyReferralShareCard from "@/components/referrals/CompanyReferralShareCard";
import TradeScoreCard from "@/components/trade-score/TradeScoreCard";
import { getCompanyProfileReadiness } from "@/utils/companyProfileReadiness";
import { getCompanyFunctionDisplayName, getPreviewDefinition, normalizePreviewFunctionSlug } from "@/utils/companyFunctionPreview";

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
  providedCapabilities: string[];
  soughtCapabilities: string[];
  associateCompanyId: string;
  perspective: Perspective;
  onPerspectiveChange: (perspective: Perspective) => void;
  canManageMembers: boolean;
  actionRequired: number;
};

export default function AssociateDashboard({
  providedCapabilities, soughtCapabilities, associateCompanyId, perspective, onPerspectiveChange,
  canManageMembers, actionRequired,
}: Props) {
  const [selection, setSelection] = useState<Partial<Record<Perspective, string>>>({});
  const { companyQuery, membersQuery } = useCompanyWorkspaceProfile(associateCompanyId);
  const company = companyQuery.data;
  const { providedFunctionIds, soughtFunctionIds, interestsQuery, registerOptionsQuery } =
    useCompanyWorkspaceCapabilities(associateCompanyId, company, Boolean(associateCompanyId));
  const provided: string[] = (Array.isArray(company?.providedCapabilities) ? company.providedCapabilities : providedCapabilities)
    .filter((value: string) => Boolean(getPreviewDefinition(value)));
  const sought: string[] = (Array.isArray(company?.soughtCapabilities) ? company.soughtCapabilities : soughtCapabilities)
    .filter((value: string) => Boolean(getPreviewDefinition(value, "sought")));
  const activePerspective = perspective === "provided" && !provided.length && sought.length
    ? "sought" : perspective === "sought" && !sought.length && provided.length ? "provided" : perspective;
  const functionDashboard = useCompanyFunctionDashboard({
    companyId: associateCompanyId, isAdmin: false, perspective: activePerspective, includeMetrics: false,
  });
  const activeCapabilities = activePerspective === "provided" ? provided : sought;
  const activeSlugs = new Set(activeCapabilities.map(normalizePreviewFunctionSlug).filter(Boolean));
  const { company: configuredCompany, orderedFunctions, isLoading, isError } = functionDashboard;
  const services = configuredCompany && !isLoading && !isError
    ? orderedFunctions.map(({ slug }) => normalizePreviewFunctionSlug(slug))
    : [...activeSlugs];
  const selected = selection[activePerspective];
  const slug = selected && services.includes(selected) ? selected : services[0];
  const priorityRank = orderedFunctions.find((fn) => normalizePreviewFunctionSlug(fn.slug) === slug)?.priorityRank;
  const showPackagingCount = slug === "packaging" && activePerspective === "provided" && Boolean(associateCompanyId);
  const packaging = usePackagingRequirements(associateCompanyId, "providing", showPackagingCount, "OPEN");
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

      {associateCompanyId && <CompanyReferralShareCard compact />}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,18rem)]">
        <div className={panelClass}>
          <div role="group" aria-label="Service perspective" className="inline-flex gap-1 rounded-xl bg-default-100 p-1">
            {(["provided", "sought"] as const).map((mode) => (
              <Button key={mode} size="sm" aria-pressed={mode === activePerspective}
                variant={mode === activePerspective ? "solid" : "light"}
                className={mode === activePerspective ? "bg-obaol-500 font-bold text-obaol-950" : "font-semibold"}
                onPress={() => onPerspectiveChange(mode)}
                isDisabled={mode === "provided" ? !provided.length : !sought.length}>
                {perspectives[mode]}
              </Button>
            ))}
          </div>
          {services.length > 0 && (
            <div role="group" aria-label="Configured services" className="mt-3 flex flex-wrap gap-2">
              {services.map((key) => {
                const Icon = icons[key as keyof typeof icons] || LuLayers;
                return <Button key={key} variant={key === slug ? "flat" : "bordered"}
                  color={key === slug ? "warning" : "default"} aria-pressed={key === slug}
                  className="h-auto min-h-11 min-w-0 whitespace-normal text-left"
                  startContent={<Icon aria-hidden className="shrink-0" />}
                  onPress={() => setSelection((previous) => ({ ...previous, [activePerspective]: key }))}>
                  {getCompanyFunctionDisplayName(key, activePerspective)}
                </Button>;
              })}
            </div>
          )}
          <div className="mt-4">
            {slug ? (
              <>
                <CompanyFunctionComponent slug={slug} perspective={activePerspective} priorityRank={priorityRank} />
                {showPackagingCount && (
                  <div role="status" className="mt-3 text-sm font-semibold">
                    {packaging.isLoading ? <Skeleton className="h-5 w-36 rounded" /> :
                      packaging.isError || !packaging.data ? "Inquiry count is unavailable." :
                      `${packaging.data.length.toLocaleString()} matching open ${packaging.data.length === 1 ? "inquiry" : "inquiries"}`}
                  </div>
                )}
              </>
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

        {associateCompanyId && <aside aria-label="Company overview" className="min-w-0">
          <TradeScoreCard compact companyId={associateCompanyId} />
        </aside>}
      </div>
    </div>
  );
}
