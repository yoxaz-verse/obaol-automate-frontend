"use client";

import { Suspense, useContext } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Tab, Tabs } from "@nextui-org/react";
import { LuPlus } from "react-icons/lu";
import AuthContext from "@/context/AuthContext";
import RoleGatedComingSoon from "@/components/dashboard/RoleGatedComingSoon";
import { AppButton } from "@/components/ui/AppButton";
import { useSidebarGovernance } from "@/hooks/useSidebarGovernance";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import { PARTNER_TABS, PARTNER_TAB_KEYS, hasPartnerManagementCapability, partnerDirectoryHref } from "@/utils/partnersDirectory";

const loadingPanel = () => <LoadingState title="Loading partner listings" />;
const LabDirectory = dynamic(() => import("@/components/partners/LabDirectory"), { loading: loadingPanel });
const WarehouseDirectory = dynamic(() => import("@/components/partners/WarehouseDirectory"), { loading: loadingPanel });
const TransportDirectory = dynamic(() => import("@/components/partners/TransportDirectory"), { loading: loadingPanel });
const PackagingDirectory = dynamic(() => import("@/components/packaging/PackagingDirectory"), { loading: loadingPanel });
const FreightDirectory = dynamic(() => import("@/components/freight/FreightDirectory"), { loading: loadingPanel });

const panels = {
  labs: LabDirectory,
  warehouses: () => <RoleGatedComingSoon feature="warehouse-booking"><WarehouseDirectory /></RoleGatedComingSoon>,
  packaging: PackagingDirectory,
  freight: FreightDirectory,
  transport: TransportDirectory,
};

function PartnersDirectory() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const governance = useSidebarGovernance();
  const canBrowse = (key: keyof typeof PARTNER_TABS) => !governance.isAssociate ||
    governance.getRouteStatus(PARTNER_TABS[key].browsePath) === "LIVE";
  const active = PARTNER_TAB_KEYS.find((key) => key === searchParams.get("tab")) ??
    PARTNER_TAB_KEYS.find(canBrowse) ?? "labs";
  const tab = PARTNER_TABS[active];
  const canManage = hasPartnerManagementCapability(active, user?.role, user?.providedCapabilities) &&
    (!governance.isAssociate || governance.getRouteStatus(tab.managePath) === "LIVE");
  const Panel = panels[active];

  return (
    <section aria-label="Partners Directory" className="min-h-screen bg-background p-4 text-foreground md:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <Tabs
          aria-label="Partner types"
          selectedKey={active}
          onSelectionChange={(key) => {
            const next = PARTNER_TAB_KEYS.find((tabKey) => tabKey === key);
            if (next && next !== active) router.push(partnerDirectoryHref(next), { scroll: false });
          }}
          keyboardActivation="manual"
          color="primary"
          classNames={{ base: "max-w-full overflow-x-auto", tabList: "dashboard-segmented-control", panel: "space-y-6 p-0" }}
        >
          {PARTNER_TAB_KEYS.map((key) => (
            <Tab key={key} title={PARTNER_TABS[key].label}>
              {key === active && (
                <>
                  {canManage && (
                    <div className="flex justify-end">
                      <AppButton as={Link} role="link" href={tab.managePath} intent="primary" startContent={<LuPlus />}>
                        {tab.manageLabel}
                      </AppButton>
                    </div>
                  )}
                  {canBrowse(active) ? <Panel /> : (
                    <EmptyState title={`${tab.label} is unavailable for your company`} message="Select another partner type to continue browsing." />
                  )}
                </>
              )}
            </Tab>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

export default function PartnersDirectoryPage() {
  return (
    <Suspense fallback={<LoadingState title="Loading Partners Directory" />}>
      <PartnersDirectory />
    </Suspense>
  );
}
