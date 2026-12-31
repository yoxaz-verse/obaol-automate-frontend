export type CompanyFunctionAction = { label: string; href: string; description: string; primary?: boolean };
export type CompanyFunctionPreviewDefinition = { slug: string; name: string; description: string; actions: CompanyFunctionAction[] };
export type ResolvedCompanyFunctionAction = CompanyFunctionAction & {
  capabilitySlug: string;
  capabilityName: string;
  perspective: "provided" | "sought";
};

export type CompanyFunctionRoleContext = {
  perspectiveLabel: "Seeking" | "Providing";
  roleLabel: string;
  explanation: string;
};

export const COMPANY_FUNCTION_PREVIEW_DEFINITIONS: CompanyFunctionPreviewDefinition[] = [
  { slug: "buyer", name: "Buyer", description: "Find products available on OBAOL and manage the steps from enquiry to order.", actions: [
    { label: "Browse live trade listings", href: "/dashboard/marketplace", description: "See products that are currently listed on the marketplace.", primary: true },
    { label: "Requirements", href: "/dashboard/requirements", description: "Tell sellers what you need, compare their confidential offers, and choose a seller." },
    { label: "Browse commodity catalog", href: "/dashboard/catalog", description: "Explore commodities available through OBAOL." },
    { label: "Manage enquiries", href: "/dashboard/enquiries", description: "Review and follow up on product enquiries." },
    { label: "Sample requests", href: "/dashboard/sample-requests", description: "Request and track product samples." },
    { label: "Trade listings", href: "/dashboard/product", description: "Manage listings for outbound trade." },
    { label: "Documents", href: "/dashboard/documents", description: "Manage export and dispatch documents." },
    { label: "Execution requests", href: "/dashboard/execution-enquiries", description: "Coordinate outbound trade." },
    { label: "Track orders", href: "/dashboard/orders", description: "Follow confirmed orders through their lifecycle." },
  ] },
  { slug: "seller", name: "Seller", description: "List products for buyers and manage your active selling activity on OBAOL.", actions: [
    { label: "Start selling", href: "/dashboard/product", description: "Create a trade listing for a product you want to sell.", primary: true },
    { label: "Purchase opportunities", href: "/dashboard/bidding", description: "Find products buyers need and submit a confidential price offer." },
    { label: "Manage my trade listings", href: "/dashboard/product", description: "Review and update your existing product listings." },
    { label: "View live trade listings", href: "/dashboard/marketplace", description: "See products that are currently live on the marketplace." },
    { label: "Manage inventory", href: "/dashboard/inventory", description: "Keep product stock and availability up to date." },
    { label: "Manage enquiries", href: "/dashboard/enquiries", description: "Respond to buyer interest and continue to confirmed orders." },
    { label: "Track orders", href: "/dashboard/orders", description: "Follow confirmed sales through their lifecycle." },
  ] },
  { slug: "agritech-companies", name: "Agritech Companies", description: "Contribute technology or data-enabled services to agricultural commodity execution.", actions: [
    { label: "Execution requests", href: "/dashboard/execution-enquiries", description: "Review aligned technology and trade-enablement requirements.", primary: true },
    { label: "Company profile", href: "/dashboard/company", description: "Maintain your company profile and declared agritech capability." },
  ] },
  { slug: "packaging", name: "Packaging", description: "Coordinate packaging requirements through active requests, orders, and documents.", actions: [
    { label: "Review packaging requirements", href: "/dashboard/packaging?view=providing&status=OPEN", description: "Review matching packaging inquiries and submit sealed offers.", primary: true },
    { label: "My Packaging", href: "/dashboard/packaging/my", description: "Maintain packaging capabilities, credentials, and coverage." },
    { label: "Packaging Execution", href: "/dashboard/packaging/execution", description: "Track awarded packaging work and dispatch readiness." },
  ] },
  { slug: "testing", name: "Quality Testing & Labs", description: "Find quality laboratories and manage product samples and test documentation.", actions: [
    { label: "My Lab", href: "/dashboard/quality-labs/my", description: "Maintain your laboratory profile, credentials, and testing capabilities.", primary: true },
    { label: "Find quality labs", href: "/dashboard/quality-labs", description: "Search the quality lab directory and view lab details." },
    { label: "Lab execution", href: "/dashboard/quality-labs/execution", description: "Track awarded testing work and received sample custody." },
    { label: "Sample requests", href: "/dashboard/sample-requests", description: "Create and track product sample requests." },
    { label: "Test documents", href: "/dashboard/documents", description: "Keep certificates and testing files together." },
  ] },
  { slug: "warehouse-storage", name: "Warehouse / Storage", description: "Manage storage locations, inventory, and warehouse requirements.", actions: [
    { label: "My Warehouses", href: "/dashboard/warehouses", description: "View and manage warehouse locations.", primary: true },
    { label: "Warehouse operations", href: "/dashboard/warehouses/operations", description: "Record movements and review storage charges." },
    { label: "Inventory", href: "/dashboard/inventory", description: "Track stock held for trading and fulfillment." },
    { label: "Warehouse booking", href: "/dashboard/warehouse-rent", description: "Find or allocate additional storage space." },
  ] },
  { slug: "importing-to-india", name: "Importing into India", description: "Manage inbound imports to India using the current shipment and trade workflows.", actions: [
    { label: "Import Opportunities", href: "/dashboard/imports", description: "Browse incoming import listings and reserve available quantities.", primary: true },
    { label: "My Import Listings", href: "/dashboard/imports/my-listings", description: "Create and manage your company’s incoming listings." },
    { label: "My Import Reservations", href: "/dashboard/imports/reservations", description: "Track quantities your company has reserved from inbound import opportunities." },
    { label: "Orders", href: "/dashboard/orders", description: "Track the orders connected to imported products." },
    { label: "Documents", href: "/dashboard/documents", description: "Manage import and customs documentation." },
    { label: "Execution requests", href: "/dashboard/execution-enquiries", description: "Follow customs, logistics, and handoff requests." },
  ] },
  { slug: "freight-forwarding", name: "Freight Forwarding", description: "Find matching freight requests, submit sealed quotes, and manage awarded shipments.", actions: [
    { label: "Review quote opportunities", href: "/dashboard/freight-forwarding?view=providing", description: "Find matching freight requests and submit or revise sealed quotes.", primary: true },
    { label: "Manage forwarder profile", href: "/dashboard/freight-forwarding/my", description: "Keep your freight modes, coverage, and credentials current so companies can find you." },
    { label: "Manage freight shipments", href: "/dashboard/freight-forwarding/shipments", description: "Coordinate awarded shipments and update their milestones and handoffs." },
  ] },
  { slug: "inland-logistics", name: "Inland Logistics", description: "Coordinate inland movement using the existing execution, order, and warehouse tools.", actions: [
    { label: "Execution requests", href: "/dashboard/execution-enquiries", description: "Review dispatch and delivery work.", primary: true },
    { label: "Orders", href: "/dashboard/orders", description: "Track inland movement requirements by order." },
    { label: "Warehouses", href: "/dashboard/warehouses", description: "Coordinate storage and logistics handoffs." },
  ] },
];

export const CANONICAL_COMPANY_FUNCTION_SLUGS = COMPANY_FUNCTION_PREVIEW_DEFINITIONS.map(({ slug }) => slug);
const LEGACY_SLUGS: Record<string, string> = { buying: "buyer", buy: "buyer", selling: "seller", sell: "seller" };

export const normalizePreviewFunctionSlug = (value: unknown) => {
  const slug = String(value || "").trim().toLowerCase().replace(/_/g, "-");
  return LEGACY_SLUGS[slug] || slug;
};

const freightSeeking: CompanyFunctionPreviewDefinition = {
  slug: "freight-forwarding",
  name: "Freight Forwarding",
  description: "Find a freight forwarder, collect quotes for your route, and track awarded shipments.",
  actions: [
    { label: "Create freight requirement", href: "/dashboard/requirements/new?service=freight", description: "Share your route, cargo, and timing to collect sealed quotes.", primary: true },
    { label: "Find freight forwarders", href: "/dashboard/freight-forwarding", description: "Browse approved companies by freight mode and coverage." },
    { label: "Review freight requests", href: "/dashboard/freight-forwarding?view=seeking", description: "Compare quotes and award work from your freight requests." },
    { label: "Track freight shipments", href: "/dashboard/freight-forwarding/shipments", description: "Follow shipment milestones after awarding the work." },
  ],
};

const soughtServiceActions: Record<string, CompanyFunctionAction[]> = {
  packaging: [
    { label: "Open packaging requirements", href: "/dashboard/packaging?view=seeking", description: "Post packaging requirements and manage the offers you receive.", primary: true },
    { label: "Packaging Execution", href: "/dashboard/packaging/execution", description: "Follow awarded packaging work through dispatch." },
  ],
  testing: [
    { label: "Find quality labs", href: "/dashboard/quality-labs", description: "Find laboratories and review their testing capabilities.", primary: true },
    { label: "Sample requests", href: "/dashboard/sample-requests", description: "Create and track product sample requests." },
    { label: "Test documents", href: "/dashboard/documents", description: "Keep certificates and testing files together." },
  ],
  "warehouse-storage": [
    { label: "Open warehouse directory", href: "/dashboard/warehouse-rent", description: "Find storage space and review warehouse availability.", primary: true },
    { label: "Inventory", href: "/dashboard/inventory", description: "Track stock held for trading and fulfillment." },
  ],
};

export const getCompanyFunctionDisplayName = (slug: unknown, perspective: "provided" | "sought" = "provided") => {
  const definition = getPreviewDefinition(slug, perspective);
  if (!definition) return "";
  if (definition.slug === "buyer") return "Product sourcing";
  if (definition.slug === "seller") return "Product supply";
  if (definition.slug === "warehouse-storage") return "Warehousing";
  return definition.name;
};

export const getPreviewDefinition = (slug: unknown, perspective: "provided" | "sought" = "provided") => {
  const normalized = normalizePreviewFunctionSlug(slug);
  const definition = COMPANY_FUNCTION_PREVIEW_DEFINITIONS.find((item) => item.slug === normalized);
  if (!definition || perspective === "provided") return definition;
  if (normalized === "freight-forwarding") return freightSeeking;
  const actionSlug = normalized === "seller" ? "buyer" : normalized === "buyer" ? "seller" : normalized;
  const actionDefinition = COMPANY_FUNCTION_PREVIEW_DEFINITIONS.find((item) => item.slug === actionSlug);
  return {
    ...definition,
    description: normalized === "seller"
      ? "Find sellers and products your company is looking for on OBAOL."
      : normalized === "buyer"
        ? "Reach buyers your company wants to serve and manage selling activity."
        : `Find and coordinate ${definition.name.toLowerCase()} support through existing OBAOL workflows.`,
    actions: soughtServiceActions[normalized] ?? actionDefinition?.actions ?? definition.actions,
  };
};

export const getCapabilityActionLinks = (
  capabilities: unknown[],
  perspective: "provided" | "sought" = "provided",
) => Array.from(new Set(
  getCapabilityActions(capabilities, perspective).map(({ href }) => href.split(/[?#]/)[0]),
));

export const getCapabilityActions = (
  capabilities: unknown[],
  perspective: "provided" | "sought" = "provided",
): ResolvedCompanyFunctionAction[] => {
  const actions: ResolvedCompanyFunctionAction[] = [];
  const seen = new Set<string>();

  capabilities.forEach((value) => {
    const capabilitySlug = normalizePreviewFunctionSlug(value);
    const capability = COMPANY_FUNCTION_PREVIEW_DEFINITIONS.find(({ slug }) => slug === capabilitySlug);
    getPreviewDefinition(capabilitySlug, perspective)?.actions.forEach((action) => {
      if (seen.has(action.href)) return;
      seen.add(action.href);
      actions.push({
        ...action,
        capabilitySlug,
        capabilityName: capability?.name || capabilitySlug,
        perspective,
      });
    });
  });

  return actions;
};

export const getCompanyFunctionRoleContext = (
  slug: unknown,
  perspective: "provided" | "sought" = "provided",
): CompanyFunctionRoleContext => {
  const normalized = normalizePreviewFunctionSlug(slug);
  const perspectiveLabel = perspective === "sought" ? "Seeking" : "Providing";

  if (normalized === "buyer") {
    return perspective === "sought"
      ? { perspectiveLabel, roleLabel: "Seller workspace", explanation: "You are selling to buyers your company wants to reach." }
      : { perspectiveLabel, roleLabel: "Buyer workspace", explanation: "You are buying products and managing enquiries through to orders." };
  }

  if (normalized === "seller") {
    return perspective === "sought"
      ? { perspectiveLabel, roleLabel: "Buyer workspace", explanation: "You are finding sellers and products for your company to buy." }
      : { perspectiveLabel, roleLabel: "Seller workspace", explanation: "You are listing products and managing buyer interest through to orders." };
  }

  const definition = getPreviewDefinition(normalized, perspective);
  return {
    perspectiveLabel,
    roleLabel: perspective === "sought" ? "Partner workspace" : "Service workspace",
    explanation: perspective === "sought"
      ? `You are finding and coordinating ${definition?.name.toLowerCase() || "this capability"} support.`
      : `You are providing and managing ${definition?.name.toLowerCase() || "this capability"} services.`,
  };
};

export const filterCanonicalPreviewFunctions = <T extends { slug?: unknown }>(rows: T[]): T[] => {
  const bySlug = new Map<string, T>();
  for (const row of rows) {
    const slug = normalizePreviewFunctionSlug(row.slug);
    if (!CANONICAL_COMPANY_FUNCTION_SLUGS.includes(slug)) continue;
    const existing = bySlug.get(slug);
    const isCanonicalRow = String(row.slug || "").trim().toLowerCase() === slug;
    const existingIsCanonical = existing && String(existing.slug || "").trim().toLowerCase() === slug;
    if (!existing || (isCanonicalRow && !existingIsCanonical)) bySlug.set(slug, row);
  }
  return CANONICAL_COMPANY_FUNCTION_SLUGS.map((slug) => bySlug.get(slug)).filter(Boolean) as T[];
};
