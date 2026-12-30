"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Progress, Skeleton } from "@nextui-org/react";
import { LuArrowRight, LuFlaskConical, LuLayers, LuPackage, LuTruck, LuWallet, LuWarehouse } from "react-icons/lu";
import { useQuery } from "@tanstack/react-query";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData } from "@/core/api/apiHandler";
import { useCompanyFunctionDashboard } from "@/core/data/useCompanyFunctionDashboard";
import { useCompanyWorkspaceCapabilities } from "@/core/data/useCompanyWorkspaceCapabilities";
import { useCompanyWorkspaceProfile } from "@/core/data/useCompanyWorkspaceProfile";
import { usePackagingRequirements } from "@/core/data/usePackagingRequirements";
import CompanyReferralShareCard from "@/components/referrals/CompanyReferralShareCard";
import TradeScoreCard from "@/components/trade-score/TradeScoreCard";
import { getCompanyProfileReadiness } from "@/utils/companyProfileReadiness";
import { getPreviewDefinition, normalizePreviewFunctionSlug } from "@/utils/companyFunctionPreview";

type Perspective = "provided" | "sought";
type ServiceAction = { label: string; href: string; description: string };

const perspectives = { provided: "Providing", sought: "Seeking" } as const;
const companyPage = "/dashboard/company";
const panelClass = "min-w-0 rounded-2xl border db-border-subtle db-panel p-4";
const icons = {
  packaging: LuPackage,
  testing: LuFlaskConical,
  "warehouse-storage": LuWarehouse,
  "finance-risk": LuWallet,
  "freight-forwarding": LuTruck,
  "inland-logistics": LuTruck,
};

const serviceNames: Record<string, string> = {
  buyer: "Product sourcing",
  seller: "Product supply",
  "warehouse-storage": "Warehousing",
  "finance-risk": "Finance",
};

const serviceActions: Record<string, Record<Perspective, ServiceAction>> = {
  packaging: {
    provided: {
      label: "Open Requirements", href: "/dashboard/packaging?view=providing&status=OPEN",
      description: "Review matching packaging inquiries and submit sealed offers.",
    },
    sought: {
      label: "Open Requirements", href: "/dashboard/packaging?view=seeking",
      description: "Post packaging requirements and manage the offers you receive.",
    },
  },
  "warehouse-storage": {
    provided: {
      label: "Open My Warehouses", href: "/dashboard/warehouses",
      description: "Manage the storage locations your company offers.",
    },
    sought: {
      label: "Open Warehouse Directory", href: "/dashboard/warehouse-rent",
      description: "Find storage space and review warehouse availability.",
    },
  },
  testing: {
    provided: {
      label: "Open My Lab", href: "/dashboard/quality-labs/my",
      description: "Manage your lab profile, credentials, and testing capabilities.",
    },
    sought: {
      label: "Find quality labs", href: "/dashboard/quality-labs",
      description: "Find laboratories and review their testing capabilities.",
    },
  },
  "finance-risk": {
    provided: {
      label: "Open My Financial Portfolio", href: "/dashboard/financial-partners/my",
      description: "Manage the financial services your company offers.",
    },
    sought: {
      label: "Find financial partners", href: "/dashboard/financial-partners",
      description: "Find finance providers and explore their services.",
    },
  },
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
  const { orderedFunctions } = useCompanyFunctionDashboard({
    companyId: associateCompanyId, isAdmin: false, perspective: activePerspective, includeMetrics: false,
  });
  const activeCapabilities = activePerspective === "provided" ? provided : sought;
  const activeSlugs = new Set(activeCapabilities.map(normalizePreviewFunctionSlug).filter(Boolean));
  const services = [...new Set([
    ...orderedFunctions.map(({ slug }) => normalizePreviewFunctionSlug(slug)).filter((slug) => activeSlugs.has(slug)),
    ...activeSlugs,
  ])];
  const selected = selection[activePerspective];
  const slug = selected && activeSlugs.has(selected) ? selected : services[0];
  const definition = getPreviewDefinition(slug, activePerspective);
  const serviceName = (key: string) => serviceNames[key] || getPreviewDefinition(key)?.name ||
    key.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const action = slug && (serviceActions[slug]?.[activePerspective] ||
    definition?.actions.find((item) => item.primary) ||
    { label: "Open company profile", href: companyPage, description: "Review this capability in your company profile." });
  const scope = slug ? `${perspectives[activePerspective]} · ${serviceName(slug)}` : perspectives[activePerspective];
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
          <Button as={Link} href={associateCompanyId ? `${companyPage}#profile-readiness` : companyPage} size="sm" variant="flat">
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
                  {serviceName(key)}
                </Button>;
              })}
            </div>
          )}
          <section className="mt-4 rounded-xl border db-border-subtle db-inset p-4" aria-labelledby="associate-service-panel">
            <h2 id="associate-service-panel" className="text-lg font-bold">{slug ? scope : "Set up your services"}</h2>
            <p className="mt-1 text-sm text-default-500">
              {action ? action.description : "Choose the services your company provides or seeks in your profile."}
            </p>
            {showPackagingCount && (
              <div role="status" className="mt-3 text-sm font-semibold">
                {packaging.isLoading ? <Skeleton className="h-5 w-36 rounded" /> :
                  packaging.isError || !packaging.data ? "Inquiry count is unavailable." :
                  `${packaging.data.length.toLocaleString()} matching open ${packaging.data.length === 1 ? "inquiry" : "inquiries"}`}
              </div>
            )}
            <Button as={Link} href={action ? action.href : companyPage}
              className="mt-4 bg-obaol-500 font-bold text-obaol-950" endContent={<LuArrowRight aria-hidden />}>
              {action ? action.label : "Configure services"}
            </Button>
          </section>
          {(membershipCount > 0 || actionRequired > 0) && (
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {membershipCount > 0 && <Link className="underline" href={`${companyPage}#membership-requests`}>
                Review membership requests ({membershipCount})
              </Link>}
              {actionRequired > 0 && <Link className="underline" href="/dashboard/enquiries">Review enquiries ({actionRequired})</Link>}
            </div>
          )}
        </div>

        <aside aria-label="Company overview" className="grid min-w-0 gap-3">
          {slug && <div className="text-sm font-semibold text-default-600">{scope}</div>}
          {associateCompanyId && <TradeScoreCard compact companyId={associateCompanyId} />}
          <CompanyReferralShareCard compact />
        </aside>
      </div>
    </div>
  );
}
