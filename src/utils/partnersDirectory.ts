export const PARTNERS_DIRECTORY_PATH = "/dashboard/partners-directory";

export const PARTNER_TABS = {
  labs: { browsePath: "/dashboard/quality-labs", label: "Quality Testing Labs", capability: "testing", manageLabel: "Manage My Lab", managePath: "/dashboard/quality-labs/my" },
  warehouses: { browsePath: "/dashboard/warehouse-rent", label: "Warehouses", capability: "warehouse-storage", manageLabel: "Manage My Warehouses", managePath: "/dashboard/warehouses" },
  packaging: { browsePath: "/dashboard/packaging", label: "Packaging Units", capability: "packaging", manageLabel: "Manage My Packaging Units", managePath: "/dashboard/packaging/my" },
  freight: { browsePath: "/dashboard/freight-forwarding", label: "Freight Forwarders", capability: "freight-forwarding", manageLabel: "Manage My Freight Profile", managePath: "/dashboard/freight-forwarding/my" },
  transport: { browsePath: "/dashboard/inland-transportation/directory", label: "Transport & Logistics", capability: "inland-logistics", manageLabel: "Manage My Fleet", managePath: "/dashboard/inland-transportation/fleet" },
} as const;

export type PartnerTab = keyof typeof PARTNER_TABS;
export const PARTNER_TAB_KEYS = Object.keys(PARTNER_TABS) as PartnerTab[];

export function partnerDirectoryHref(tab: PartnerTab, filters: Record<string, string | string[] | undefined> = {}) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) params.append(name, item);
    }
  }
  params.set("tab", tab);
  return `${PARTNERS_DIRECTORY_PATH}?${params}`;
}


export function hasPartnerManagementCapability(tab: PartnerTab, role: string | undefined, provided: string[] = []) {
  const normalizedRole = role?.trim().toLowerCase() ?? "";
  const managementRoles = tab === "warehouses"
    ? ["admin", "associate", "customer", "operator", "team"]
    : tab === "transport"
      ? ["admin", "associate", "operator", "team"]
      : ["admin", "associate"];
  return managementRoles.includes(normalizedRole) && provided.some(
    (capability) => capability.trim().toLowerCase().replaceAll("_", "-") === PARTNER_TABS[tab].capability,
  );
}
