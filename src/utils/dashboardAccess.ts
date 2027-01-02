import { featureFlags } from "../config/featureFlags.ts";

export const getPausedPartnerService = (path: string) => {
  if (/^\/dashboard\/financial-partners(?:\/|$)/.test(path)) return "Finance & Advisory";
  if (/^\/dashboard\/insurance-partners(?:\/|$)/.test(path)) return "Insurance";
  return null;
};

export type DashboardRole = "admin" | "associate" | "operator" | "team" | "customer-support";
export type DashboardSection =
  | "Overview"
  | "Trade"
  | "Documentation"
  | "Products"
  | "Services"
  | "Insurance"
  | "Warehouse"
  | "Organization"
  | "Operations/Admin";

export type DashboardNavGroup =
  | "Team & Users"
  | "Governance"
  | "Rules & Automation"
  | "Platform Setup";

export const DASHBOARD_ADMIN_GROUP_ORDER: DashboardNavGroup[] = [
  "Team & Users",
  "Governance",
  "Rules & Automation",
  "Platform Setup",
];

export type DashboardJourneyStage = "overview" | "discover" | "negotiate" | "sample" | "execute" | "service" | "organize" | "administer";
export type DashboardTaskGroup = "Home" | "Buy" | "Sell" | "Execute" | "Services" | "Warehouse" | "Company & Account" | "Support" | "Operations/Admin";

export type DashboardRouteDefinition = {
  id: string;
  path: string;
  label: string;
  section: DashboardSection;
  navGroup?: DashboardNavGroup;
  roles: DashboardRole[];
  nav?: boolean;
  searchable?: boolean;
  mobilePriority?: number;
  navIcon: string;
  taskGroup: DashboardTaskGroup;
  activeParent?: string;
  hiddenFromAssociateNav?: boolean;
  description: string;
  breadcrumbParent?: string;
  primaryAction?: { label: string; href: string };
  journeyStage: DashboardJourneyStage;
  requiredApprovalStates: Array<"ONBOARDING" | "PENDING" | "APPROVED" | "REJECTED">;
  helpId: string;
};

type DashboardRouteInput = Omit<DashboardRouteDefinition, "id" | "description" | "journeyStage" | "requiredApprovalStates" | "helpId" | "navIcon" | "taskGroup"> & Partial<Pick<DashboardRouteDefinition, "id" | "description" | "journeyStage" | "requiredApprovalStates" | "helpId" | "navIcon" | "taskGroup">>;

const DASHBOARD_ROUTE_INPUTS: DashboardRouteInput[] = [
  { path: "/dashboard", label: "Dashboard", section: "Overview", roles: ["admin", "associate", "operator", "team", "customer-support"], nav: true, searchable: true, mobilePriority: 1 },
  { path: "/dashboard/onboarding", label: "Onboarding", section: "Overview", roles: ["associate", "operator", "team"] },
  { path: "/dashboard/pending-approval", label: "Pending approval", section: "Overview", roles: ["associate", "operator", "team"] },
  { path: "/dashboard/rejected", label: "Access status", section: "Overview", roles: ["associate", "operator", "team"] },
  { path: "/dashboard/access-info", label: "Workspace access", section: "Overview", roles: ["admin", "associate", "operator", "team", "customer-support"] },

  { path: "/dashboard/product", label: "My Listings", section: "Products", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, mobilePriority: 4, primaryAction: { label: "Create listing", href: "/dashboard/product" } },
  { path: "/dashboard/catalog", label: "Commodity Catalog", section: "Products", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, taskGroup: "Company & Account" },
  { path: "/dashboard/catalog/additions", label: "My Catalog Additions", section: "Products", roles: ["associate"], nav: true, searchable: true, taskGroup: "Company & Account", breadcrumbParent: "/dashboard/catalog" },
  { path: "/dashboard/catalog/import", label: "Catalog Import", section: "Products", roles: ["admin", "operator", "team"], breadcrumbParent: "/dashboard/catalog" },
  { path: "/dashboard/marketplace", label: "Browse Listings", section: "Products", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, mobilePriority: 2, journeyStage: "discover" },

  { path: "/dashboard/enquiries", label: "Enquiries", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, mobilePriority: 3, journeyStage: "negotiate" },
  { path: "/dashboard/bidding", label: "Purchase Opportunities", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, journeyStage: "negotiate", taskGroup: "Sell", description: "Find product requests from buyers and submit confidential price offers." },
  { path: "/dashboard/enquiries/:id", label: "Enquiry details", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/enquiries", journeyStage: "negotiate" },
  { path: "/dashboard/sample-requests", label: "Sample Requests", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, journeyStage: "sample" },
  { path: "/dashboard/sample-requests/:id", label: "Sample request details", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/sample-requests", journeyStage: "sample" },
  { path: "/dashboard/orders", label: "Orders", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, mobilePriority: 5, journeyStage: "execute" },
  { path: "/dashboard/orders/:id", label: "Order details", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/orders", journeyStage: "execute" },
  { path: "/dashboard/documents", label: "Documents", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, journeyStage: "execute" },
  { path: "/dashboard/documents/:id", label: "Document details", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/documents", journeyStage: "execute" },
  { path: "/dashboard/commercial-documents", label: "Documentation", section: "Documentation", roles: ["associate"], journeyStage: "execute", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/commercial-documents/new", label: "Create document", section: "Documentation", roles: ["associate"], breadcrumbParent: "/dashboard/documentation", journeyStage: "execute", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/documentation/new", label: "Create document", section: "Trade", roles: ["associate"], breadcrumbParent: "/dashboard/documentation", journeyStage: "execute", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/commercial-documents/:id", label: "Document", section: "Documentation", roles: ["associate"], breadcrumbParent: "/dashboard/documentation", journeyStage: "execute", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/documentation", label: "Documentation", section: "Documentation", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, journeyStage: "execute", description: "Create, upload, verify, organize, and securely share trade documents." },
  { path: "/dashboard/documentation/guides/whatsapp", label: "WhatsApp Setup Guide", section: "Documentation", roles: ["admin"], searchable: true, breadcrumbParent: "/dashboard/documentation", description: "Configure, validate, recover, and monitor WhatsApp Business senders." },
  { path: "/dashboard/documentation/:id", label: "Document", section: "Documentation", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/documentation", journeyStage: "execute" },
  { path: "/dashboard/gst", label: "GST Returns", section: "Documentation", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, journeyStage: "organize", description: "Prepare, validate, download, and file GSTR-1 and GSTR-3B returns." },

  { path: "/dashboard/imports", label: "Import Opportunities", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/imports/my-listings", label: "My Import Listings", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/imports/reservations", label: "Import Reservations", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Review reserved quantities on inbound import opportunities and continue approved reservations to enquiry." },
  { path: "/dashboard/requirements", label: "Requirements", section: "Trade", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Create product or service requirements, compare offers, and track awarded work." },
  { path: "/dashboard/requirements/new", label: "New requirement", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/requirements/new/buy", label: "Create buying requirement", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements/new" },
  { path: "/dashboard/requirements/opportunities", label: "Provider opportunities", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/requirements/purchases", label: "Requirements", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/requirements/purchases/:id", label: "Buying requirement", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/bidding/my", label: "Purchase requests", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/requirements/:id", label: "Requirement details", section: "Trade", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/requirements" },
  { path: "/dashboard/external-orders", label: "Requirements", section: "Services", roles: ["admin", "associate", "operator", "team"] },
  { path: "/dashboard/external-orders/new", label: "New requirement", section: "Services", roles: ["admin", "associate", "operator", "team"] },
  { path: "/dashboard/execution-enquiries", label: "Execution Panel", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/services", label: "Service Providers", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Find approved trade-service companies across the OBAOL network." },
  { path: "/dashboard/services/:companyId", label: "Service Provider", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/services" },
  { path: "/dashboard/warehouse-rent", label: "Warehouse Directory", section: "Warehouse", roles: ["admin", "associate", "operator", "team"], nav: false, searchable: false, taskGroup: "Warehouse" },
  { path: "/dashboard/partners-directory", label: "Partners Directory", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "company", description: "Browse labs, warehouses, packaging units, freight forwarders, and transport fleets." },
  { path: "/dashboard/quality-labs", label: "Quality Labs", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: false, searchable: false },
  { path: "/dashboard/quality-labs/my", label: "My Lab", section: "Services", roles: ["admin", "associate"], nav: true, searchable: true },
  { path: "/dashboard/quality-labs/my/new", label: "Add lab", section: "Services", roles: ["admin", "associate"], breadcrumbParent: "/dashboard/quality-labs/my" },
  { path: "/dashboard/quality-labs/my/:id", label: "Edit lab", section: "Services", roles: ["admin", "associate"], breadcrumbParent: "/dashboard/quality-labs/my" },
  { path: "/dashboard/quality-labs/execution", label: "Lab Execution", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/quality-labs/:id", label: "Quality lab profile", section: "Services", roles: ["admin", "associate", "operator", "team"], activeParent: "/dashboard/partners-directory", breadcrumbParent: "/dashboard/quality-labs" },
  { path: "/dashboard/quality-labs/location", label: "Edit lab profile", section: "Services", roles: ["admin", "associate"], breadcrumbParent: "/dashboard/quality-labs/my" },
  { path: "/dashboard/agritech-startups", label: "Agritech Startups", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Discover approved agritech capabilities by workflow, API availability, and operational region." },
  { path: "/dashboard/agritech-startups/my", label: "My Agritech Startup", section: "Services", roles: ["associate"], nav: true, searchable: true, description: "Create and manage your agritech startup profile." },
  { path: "/dashboard/agritech-startups/admin", label: "Agritech Reviews", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/agritech-startups/:id", label: "Agritech startup profile", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/agritech-startups" },
  { path: "/dashboard/packaging", label: "Packaging Services", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Find packaging providers and create sealed packaging requirements." },
  { path: "/dashboard/packaging/my", label: "My Packaging", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Manage packaging capabilities, credentials, and service coverage." },
  { path: "/dashboard/packaging/my/new/:step", label: "Add Packaging Unit", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/packaging/my", description: "Create a packaging unit profile and submit it for review." },
  { path: "/dashboard/packaging/my/:unitId/:step", label: "Edit Packaging Unit", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/packaging/my", description: "Update a packaging unit profile and submit it for review." },
  { path: "/dashboard/packaging/execution", label: "Packaging Execution", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Track awarded packaging work through dispatch readiness." },
  { path: "/dashboard/packaging/:id", label: "Packaging provider", section: "Services", roles: ["admin", "associate", "operator", "team"], activeParent: "/dashboard/partners-directory", breadcrumbParent: "/dashboard/packaging" },
  { path: "/dashboard/financial-partners", label: "Financial Partners", section: "Services", roles: ["admin"], nav: true, searchable: true, description: "Find verified finance, insurance, and advisory partners and apply against published eligibility criteria." },
  { path: "/dashboard/financial-partners/my", label: "My Financial Portfolio", section: "Services", roles: ["admin"], nav: true, searchable: true, breadcrumbParent: "/dashboard/financial-partners" },
  { path: "/dashboard/financial-partners/applications", label: "Finance Applications", section: "Services", roles: ["admin"], nav: true, searchable: true, breadcrumbParent: "/dashboard/financial-partners" },
  { path: "/dashboard/financial-partners/:id", label: "Financial Partner Profile", section: "Services", roles: ["admin"], breadcrumbParent: "/dashboard/financial-partners" },
  { path: "/dashboard/insurance-partners", label: "Insurance Companies", section: "Insurance", roles: ["admin"], nav: true, searchable: true, description: "Compare approved trade insurers and brokers by coverage, clauses, territory, and eligibility." },
  { path: "/dashboard/insurance-partners/my", label: "My Insurance Portfolio", section: "Insurance", roles: ["admin"], nav: true, searchable: true, breadcrumbParent: "/dashboard/insurance-partners" },
  { path: "/dashboard/insurance-partners/requests", label: "Insurance Requests", section: "Insurance", roles: ["admin"], nav: true, searchable: true, breadcrumbParent: "/dashboard/insurance-partners" },
  { path: "/dashboard/insurance-partners/:id", label: "Insurance Company Profile", section: "Insurance", roles: ["admin"], breadcrumbParent: "/dashboard/insurance-partners" },
  { path: "/dashboard/freight-forwarding", label: "Freight Forwarding", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, description: "Source, quote, award, and operate multimodal freight." },
  { path: "/dashboard/freight-forwarding/my", label: "My Freight Profile", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding" },
  { path: "/dashboard/freight-forwarding/associates", label: "Freight Associates", section: "Services", roles: ["admin"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding", description: "View and manage associates at freight-forwarding companies." },
  { path: "/dashboard/freight-forwarding/shipments", label: "Freight Shipments", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding" },
  { path: "/dashboard/freight-forwarding/shipments/new", label: "New Freight Shipment", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/freight-forwarding/shipments" },
  { path: "/dashboard/freight-forwarding/shipments/:id", label: "Shipment Control Tower", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/freight-forwarding/shipments" },
  { path: "/dashboard/freight-forwarding/customs", label: "Freight Customs", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding" },
  { path: "/dashboard/freight-forwarding/finance", label: "Freight Finance", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding" },
  { path: "/dashboard/freight-forwarding/eway-bills", label: "E-Way Bills", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, breadcrumbParent: "/dashboard/freight-forwarding", description: "Generate and manage GST e-way bills linked to freight shipments." },
  { path: "/dashboard/freight-forwarding/:id", label: "Freight Forwarder Profile", section: "Services", roles: ["admin", "associate", "operator", "team"], activeParent: "/dashboard/partners-directory", breadcrumbParent: "/dashboard/freight-forwarding" },
  { path: "/dashboard/inland-transportation", label: "Transport Overview", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "execution", description: "Monitor inland trips, dispatches, exceptions, and proof-of-delivery readiness." },
  { path: "/dashboard/inland-transportation/directory", label: "Truck Directory", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: false, searchable: false, navIcon: "inventory", description: "Explore opted-in compliant trucks on a privacy-safe availability map." },
  { path: "/dashboard/inland-transportation/directory/:id", label: "Published Truck", section: "Services", roles: ["admin", "associate", "operator", "team"], activeParent: "/dashboard/partners-directory", breadcrumbParent: "/dashboard/inland-transportation/directory" },
  { path: "/dashboard/inland-transportation/opportunities", label: "Transport Opportunities", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "enquiries", breadcrumbParent: "/dashboard/inland-transportation" },
  { path: "/dashboard/inland-transportation/trips", label: "Transport Trips", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "orders", breadcrumbParent: "/dashboard/inland-transportation" },
  { path: "/dashboard/inland-transportation/trips/:id", label: "Trip Control Tower", section: "Services", roles: ["admin", "associate", "operator", "team"], breadcrumbParent: "/dashboard/inland-transportation/trips" },
  { path: "/dashboard/inland-transportation/fleet", label: "Fleet & Drivers", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "inventory", breadcrumbParent: "/dashboard/inland-transportation" },
  { path: "/dashboard/inland-transportation/documents", label: "Transport Documents", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "documents", breadcrumbParent: "/dashboard/inland-transportation" },
  { path: "/dashboard/inland-transportation/profile", label: "Transport Profile", section: "Services", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, navIcon: "company", breadcrumbParent: "/dashboard/inland-transportation" },

  { path: "/dashboard/inventory", label: "Inventory", section: "Organization", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/warehouses", label: "My Warehouses", section: "Warehouse", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, taskGroup: "Warehouse" },
  { path: "/dashboard/warehouses/operations", label: "Warehouse Operations", section: "Warehouse", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, taskGroup: "Warehouse" },
  { path: "/dashboard/warehouses/location", label: "Warehouse location", section: "Warehouse", roles: ["admin", "associate", "operator", "team"], taskGroup: "Warehouse", breadcrumbParent: "/dashboard/warehouses" },
  { path: "/dashboard/company", label: "My Company", section: "Organization", roles: ["associate"], nav: true, searchable: true, activeParent: "/dashboard/settings", hiddenFromAssociateNav: true },
  { path: "/dashboard/referrals", label: "Referrals & Earnings", section: "Organization", roles: ["associate"], nav: true, searchable: true, journeyStage: "organize" },
  { path: "/dashboard/companies", label: "Companies", section: "Organization", roles: ["admin", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/notifications", label: "Notifications", section: "Organization", roles: ["admin", "associate", "operator", "team", "customer-support"], nav: true, searchable: true, hiddenFromAssociateNav: true },
  { path: "/dashboard/guidance", label: "Guidance", section: "Organization", roles: ["admin", "associate", "operator", "team"], nav: true, searchable: true, taskGroup: "Support" },
  { path: "/dashboard/settings", label: "Settings", section: "Organization", roles: ["admin", "associate", "operator", "team", "customer-support"], nav: true, searchable: true },
  { path: "/dashboard/settings/signature-management", label: "Signature Management", section: "Organization", roles: ["admin", "associate", "operator", "team", "customer-support"], searchable: true, activeParent: "/dashboard/settings" },
  { path: "/dashboard/settings/mail", label: "Document email", section: "Organization", roles: ["associate"], searchable: true, activeParent: "/dashboard/settings", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/settings/whatsapp", label: "WhatsApp Connection", section: "Organization", roles: featureFlags.associateWhatsappIntegration ? ["admin", "associate"] : ["admin"], searchable: true, activeParent: "/dashboard/settings", requiredApprovalStates: ["APPROVED"] },
  { path: "/dashboard/settings/storage", label: "AWS S3 Storage", section: "Organization", roles: ["admin"], searchable: true, activeParent: "/dashboard/settings" },
  { path: "/dashboard/settings/listing-rulebook", label: "Listing Rulebook", section: "Organization", roles: ["admin"], searchable: true, activeParent: "/dashboard/settings" },
  { path: "/dashboard/profile", label: "Profile", section: "Organization", roles: ["admin", "associate", "operator", "team", "customer-support"], searchable: true, activeParent: "/dashboard/settings" },
  { path: "/dashboard/security", label: "Password & Security", section: "Organization", roles: ["admin", "associate", "operator", "team", "customer-support"], searchable: true, activeParent: "/dashboard/settings" },

  { path: "/dashboard/operator/hierarchy", label: "Hierarchy", section: "Operations/Admin", navGroup: "Team & Users", roles: ["admin", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/operator/team", label: "Team", section: "Operations/Admin", navGroup: "Team & Users", roles: ["admin", "operator", "team"], nav: true, searchable: true },
  { path: "/dashboard/operator/earnings", label: "Earnings", section: "Operations/Admin", navGroup: "Team & Users", roles: ["admin", "operator", "team"], nav: true, searchable: true },

  { path: "/dashboard/approvals", label: "Approvals", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/approvals/:workflow", label: "Approval Workflow", section: "Operations/Admin", roles: ["admin"], breadcrumbParent: "/dashboard/approvals", activeParent: "/dashboard/approvals" },
  { path: "/dashboard/catalog-requests", label: "Catalog Requests", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: false, searchable: true },
  { path: "/dashboard/reports", label: "Reports", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/rate-interest", label: "Rate Interest", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/trade-score", label: "Trade Score", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true, description: "Configure company scoring and trading eligibility." },
  { path: "/dashboard/sidebar-governance", label: "Sidebar Governance", section: "Operations/Admin", navGroup: "Governance", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/payments", label: "Payment Rules", section: "Operations/Admin", navGroup: "Rules & Automation", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/documentation-rules", label: "Documentation Rules", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/documentation-conversions", label: "Document Conversions", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true, description: "Configure type-aware document and operational-order conversion actions." },
  { path: "/dashboard/documentation-template-studio", label: "Template Studio", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true, description: "Edit, preview, version, and publish governed document templates." },
  { path: "/dashboard/documentation-preview", label: "Documentation Preview", section: "Operations/Admin", roles: ["admin"], searchable: false, activeParent: "/dashboard/documentation-template-studio" },
  { path: "/dashboard/documentation-templates", label: "Documentation Templates", section: "Operations/Admin", roles: ["admin"], searchable: false, activeParent: "/dashboard/documentation-template-studio" },
  { path: "/dashboard/email-templates", label: "Email Templates", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/real-life-scenarios", label: "Real-Life Scenarios", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true, description: "Create, preview, and publish representative role scenarios." },
  { path: "/dashboard/flow-rules", label: "Flow Rules", section: "Operations/Admin", navGroup: "Rules & Automation", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/order-rules", label: "Order Rules", section: "Operations/Admin", navGroup: "Rules & Automation", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/enquiry-rules", label: "Enquiry Rules", section: "Operations/Admin", navGroup: "Rules & Automation", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/operators/overview", label: "Operator Overview", section: "Operations/Admin", navGroup: "Team & Users", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/users", label: "Users", section: "Operations/Admin", navGroup: "Team & Users", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/calculations", label: "Calculations", section: "Operations/Admin", navGroup: "Rules & Automation", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/function-preview", label: "Function Preview", section: "Operations/Admin", navGroup: "Platform Setup", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/essentials", label: "Essentials", section: "Operations/Admin", navGroup: "Platform Setup", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/geosphere", label: "Geo Sphere", section: "Operations/Admin", navGroup: "Platform Setup", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/customer-support", label: "Customer Support", section: "Operations/Admin", navGroup: "Platform Setup", roles: ["admin", "associate", "operator", "team", "customer-support"], nav: true, searchable: true, taskGroup: "Support", description: "Start, answer, and manage OBAOL support conversations.", navIcon: "support", mobilePriority: 2 },
  { path: "/dashboard/rates", label: "Rates", section: "Operations/Admin", roles: ["admin"], nav: true, searchable: true },
  { path: "/dashboard/bulk", label: "Bulk Operations", section: "Operations/Admin", roles: ["admin"] },
  { path: "/dashboard/news", label: "News", section: "Operations/Admin", roles: ["admin"] },
  { path: "/dashboard/rsForm", label: "RS Form", section: "Operations/Admin", roles: ["admin"] },
  { path: "/dashboard/map", label: "Map", section: "Operations/Admin", roles: ["admin"] },

  { path: "/dashboard/shortcuts", label: "Keyboard Shortcuts", section: "Organization", roles: ["admin", "associate", "operator", "team"], searchable: true, activeParent: "/dashboard/settings" },
];

const journeyStageBySection: Record<DashboardSection, DashboardJourneyStage> = {
  Overview: "overview",
  Trade: "execute",
  Documentation: "execute",
  Products: "discover",
  Services: "service",
  Insurance: "service",
  Warehouse: "service",
  Organization: "organize",
  "Operations/Admin": "administer",
};

const navIconByPath: Record<string, string> = {
  "/dashboard": "home",
  "/dashboard/marketplace": "marketplace",
  "/dashboard/catalog": "catalog",
  "/dashboard/product": "listings",
  "/dashboard/enquiries": "enquiries",
  "/dashboard/bidding": "enquiries",
  "/dashboard/sample-requests": "samples",
  "/dashboard/orders": "orders",
  "/dashboard/documents": "documents",
  "/dashboard/documentation": "documents",
  "/dashboard/inventory": "inventory",
  "/dashboard/warehouses": "warehouse",
  "/dashboard/execution-enquiries": "execution",
  "/dashboard/imports": "imports",
  "/dashboard/external-orders": "external-orders",
  "/dashboard/warehouse-rent": "warehouse",
  "/dashboard/quality-labs": "quality",
  "/dashboard/packaging": "execution",
  "/dashboard/financial-partners": "company",
  "/dashboard/freight-forwarding": "execution",
  "/dashboard/company": "company",
  "/dashboard/companies": "company",
  "/dashboard/notifications": "notifications",
  "/dashboard/guidance": "guidance",
  "/dashboard/settings": "settings",
  "/dashboard/profile": "profile",
  "/dashboard/shortcuts": "shortcuts",
  "/dashboard/customer-support": "support",
};

const defaultTaskGroup = (route: DashboardRouteInput): DashboardTaskGroup => {
  if (route.path === "/dashboard") return "Home";
  if (route.path === "/dashboard/marketplace") return "Buy";
  if (["/dashboard/product", "/dashboard/inventory", "/dashboard/warehouses"].includes(route.path)) return "Sell";
  if (["/dashboard/enquiries", "/dashboard/sample-requests", "/dashboard/orders", "/dashboard/documents", "/dashboard/documentation"].includes(route.path)) return "Execute";
  if (route.section === "Services") return "Services";
  if (route.section === "Operations/Admin") return "Operations/Admin";
  return "Company & Account";
};

export const DASHBOARD_ROUTE_MANIFEST: DashboardRouteDefinition[] = DASHBOARD_ROUTE_INPUTS.map((route) => ({
  ...route,
  id: route.id || route.path.replace(/^\/dashboard\/?/, "").replace(/[:/]/g, "-") || "dashboard",
  navIcon: route.navIcon || navIconByPath[route.path] || "default",
  taskGroup: route.taskGroup || defaultTaskGroup(route),
  activeParent: route.activeParent,
  description: route.description || `Open ${route.label.toLowerCase()} and continue the work relevant to your role.`,
  journeyStage: route.journeyStage || journeyStageBySection[route.section],
  requiredApprovalStates: route.requiredApprovalStates || (
    route.path === "/dashboard/onboarding" ? ["ONBOARDING"]
      : route.path === "/dashboard/pending-approval" ? ["PENDING"]
        : route.path === "/dashboard/rejected" ? ["REJECTED"]
          : ["APPROVED"]
  ),
  helpId: route.helpId || route.path.replace(/^\/dashboard\/?/, "").replace(/[:/]/g, "-") || "overview",
}));

export const normalizeDashboardRole = (role: unknown): DashboardRole | null => {
  const normalized = String(role || "").trim().toLowerCase();
  if (normalized === "customer") return "associate";
  if (normalized === "customersupport" || normalized === "customer_support" || normalized === "customer-support") return "customer-support";
  if (["admin", "associate", "operator", "team"].includes(normalized)) {
    return normalized as DashboardRole;
  }
  return null;
};

export const getDashboardRouteLabel = (path: string, role: unknown) => {
  if (normalizePath(path) === "/dashboard/imports/reservations") {
    return normalizeDashboardRole(role) === "associate" ? "My Import Reservations" : "Import Reservations";
  }
  return getDashboardRoute(path)?.label || path;
};

export const WAREHOUSE_CAPABILITY = "warehouse-storage";

export const isWarehouseDashboardPath = (path: string) =>
  path === "/dashboard/warehouses" ||
  path.startsWith("/dashboard/warehouses/") ||
  path === "/dashboard/warehouse-rent";

export const hasWarehouseWorkspaceAccess = (role: unknown, capabilities: string[] = []) => {
  const normalizedRole = normalizeDashboardRole(role);
  return ["admin", "associate", "operator", "team"].includes(String(normalizedRole || ""));
};

const normalizePath = (path: string) => {
  const withoutQuery = String(path || "").split(/[?#]/)[0] || "/";
  return withoutQuery.length > 1 && withoutQuery.endsWith("/")
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
};

const routeMatches = (pattern: string, path: string) => {
  const escaped = pattern
    .split("/")
    .map((segment) => (segment.startsWith(":") ? "[^/]+" : segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("/");
  return new RegExp(`^${escaped}$`).test(path);
};

export const getDashboardRoute = (path: string) => {
  const normalized = normalizePath(path);
  return DASHBOARD_ROUTE_MANIFEST.find((route) => routeMatches(route.path, normalized)) || null;
};

/** Resolves detail/edit and legacy routes to the navigation destination governed by Sidebar Governance. */
export const getDashboardGovernedPath = (path: string) => {
  const normalized = normalizePath(path);
  if (["/dashboard/external-orders", "/dashboard/external-orders/new", "/dashboard/bidding/my"].includes(normalized)) return "/dashboard/requirements";
  let route = getDashboardRoute(normalized);
  const visited = new Set<string>();
  while (route && !route.nav && !visited.has(route.path)) {
    visited.add(route.path);
    const parent = route.path.endsWith("/:id") && route.activeParent === "/dashboard/partners-directory"
      ? route.breadcrumbParent
      : route.activeParent || route.breadcrumbParent;
    if (!parent) break;
    route = getDashboardRoute(parent);
  }
  return route?.path || normalized;
};

export const getDashboardHelpId = (path: string) => {
  let route = getDashboardRoute(path);
  const visited = new Set<string>();

  while (route && !visited.has(route.path)) {
    visited.add(route.path);
    if (route.nav) return route.helpId;

    const parentPath = route.activeParent || route.breadcrumbParent;
    if (!parentPath) return route.helpId;
    route = getDashboardRoute(parentPath);
  }

  return getDashboardRoute(path)?.helpId || null;
};

export type DashboardAccessReason = "role" | "company-function" | "coming-soon";

const ACCESS_INFO_PATH = "/dashboard/access-info";

export const isDashboardAccessReason = (value: unknown): value is DashboardAccessReason =>
  value === "role" || value === "company-function" || value === "coming-soon";

export const resolveDashboardAccessTarget = (value: unknown) => {
  const target = String(value || "").trim().split(/[?#]/)[0];
  if (!target.startsWith("/dashboard/") || target === ACCESS_INFO_PATH) return null;
  return getDashboardRoute(target) ? target : null;
};

export const buildDashboardAccessInfoUrl = (target: string, reason: DashboardAccessReason) => {
  const safeTarget = resolveDashboardAccessTarget(target);
  const params = new URLSearchParams({
    target: safeTarget || "/dashboard",
    reason,
  });
  return `${ACCESS_INFO_PATH}?${params.toString()}`;
};

export const isDashboardRouteActive = (pathname: string, routePath: string) => {
  const current = getDashboardRoute(pathname);
  if (!current) return false;
  if (routePath === "/dashboard/documentation" && current.path.startsWith("/dashboard/commercial-documents")) return true;
  if (routePath === "/dashboard") return current.path === "/dashboard";
  if (current.path === routePath) return true;
  if (current.activeParent === routePath) return true;
  // Governed top-level pages are independent sidebar destinations. Parent
  // highlighting is reserved for detail/edit routes that are not in navigation.
  if (current.nav) return false;
  return current.breadcrumbParent === routePath;
};

export const canAccessDashboardRoute = ({
  path,
  role,
}: {
  path: string;
  role: unknown;
}) => {
  const route = getDashboardRoute(path);
  const normalizedRole = normalizeDashboardRole(role);
  if (!route || !normalizedRole || !route.roles.includes(normalizedRole)) return false;
  return true;
};

export const getAccessibleDashboardRoutes = ({
  role,
  capabilities = [],
}: {
  role: unknown;
  capabilities?: string[];
}) => {
  return DASHBOARD_ROUTE_MANIFEST
    .filter((route) => {
      if (!route.nav || !canAccessDashboardRoute({ path: route.path, role })) return false;
      if (route.hiddenFromAssociateNav && normalizeDashboardRole(role) === "associate") return false;
      return true;
    })
    .map((route) => ({ ...route, label: getDashboardRouteLabel(route.path, role) }));
};

export const getDashboardAdminGroups = (routes: DashboardRouteDefinition[]) =>
  DASHBOARD_ADMIN_GROUP_ORDER
    .map((label) => ({
      label,
      links: routes
        .filter((route) => route.section === "Operations/Admin" && route.navGroup === label)
        .map((route) => route.path),
    }))
    .filter((group) => group.links.length > 0);
