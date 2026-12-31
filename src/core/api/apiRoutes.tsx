// src/core/api/apiRoutes.ts

// Define base paths as constants for clarity and reusability
const BASE_PATHS = {
  USER: "/user",
  ADMIN: "/admins",
  OPERATOR: "/operators",
  INVENTORY_MANAGER: "/inventory-managers",
  CUSTOMER_SUPPORT_AGENT: "/customer-support-agents",
  PROJECT_MANAGER: "/project-managers",
  SERVICE_COMPANY: "/service-companies",
  ACTIVITY: "/activities",
  ACTIVITY_TYPE: "/activity-types",
  ACTIVITY_STATUS: "/activity-statuses",
  ACTIVITY_FILE: "/activity-files",
  PROJECT: "/projects",
  PROJECT_TYPE: "/project-types",
  PROJECT_STATUS: "/project-statuses",
  TIME_SHEET: "/time-sheets",
  WORKER: "/workers",
  STATUS: "/statuses",
  STATUS_HISTORY: "/status-histories",
  SUB_STATUS: "/sub-statuses",
  ASSOCIATE: "/associates",
  ASSOCIATE_COMPANY: "/associate-companies",
  CATEGORY: "/categories",
  SUB_CATEGORY: "/sub-categories",
  PRODUCT: "/products",
  PRODUCT_VARIANT: "/product-variants",
  VARIANT_RATE: "/variant-rates",
  DISPLAYED_RATE: "/displayed-rates",
  ENQUIRY: "/inquiries",
  PINCODE_ENTRY: "/pincode-entries",
  DIVISION: "/divisions",
  DISTRICT: "/districts",
  STATE: "/states",
  CITY: "/cities",
  DESIGNATION: "/designations",
  ENQUIRY_PROCESS_STATUS: "/enquiry-process-statuses",
  COUNTRY: "/countries",
  UN_LO_CODE: "/un-lo-codes",
  UN_LO_CODE_STATUS: "/un-lo-code-statuses",
  UN_LO_CODE_FUNCTION: "/un-lo-code-functions",
  CERTIFICATION: "/certifications",
  COMPANY_BUSINESS_MODEL: "/company-business-models",
  GENERAL_INTENT: "/general-intents",
  SUB_INTENT: "/sub-intents",
  COMPANY_TYPE: "/company-types",
  COMPANY_STAGE: "/company-stages",
  RESEARCHED_COMPANY: "/researched-companies",
  JOB_ROLE: "/job-roles",
  JOB_TYPE: "/job-types",
  LANGUAGE: "/languages",
  INCOTERM: "/incoterms",
  PAYMENT_TERM: "/payment-terms",
  COMMISSION_RULE: "/commission-rules",
  COMPANY_FUNCTION: "/company-functions",
  COMPANY_SUB_FUNCTION: "/company-sub-functions",
  COMPANY_FUNCTION_MAPPING: "/company-function-mappings",
  ORGANIZATION_REPORT: "/organization-reports",
  INVENTORY: "/inventories",
  INVENTORY_RESERVATION: "/inventory-reservations",
  SAMPLE_REQUEST: "/sample-requests",
  TRADE_DOCUMENT: "/trade-documents",
  DOCUMENT_TEMPLATE: "/document-templates",
  DOCUMENT_TYPE: "/document-types",
  LETTERHEAD_PRESET: "/letterhead-presets",
  DOCUMENT_RULE: "/document-rules",
  DOCUMENT_CONVERSION_RULE: "/document-conversion-rules",
  ENQUIRY_RULE: "/enquiry-rules",
  ORDER_RULE: "/order-rules",
  FLOW_RULE: "/flow-rules",
  IMPORTS: "/imports",
  IMPORT_RESERVATION: "/import-reservations",
  WAREHOUSES: "/warehouses",
  DEMO: "/demo",
  USER_EXPORT: "/users/export",
};

// Define account-related routes separately
export const accountRoutes = {
  superAdminLogin: "/superadmin/login",
  adminLogin: "/admin/login",
  managerLogin: "/manager/login",
  servicesLogin: "/services/login",
  workerLogin: "/worker/login",
  operatorRegister: "/auth/operator/register",
  operatorRegisterOptions: "/auth/operator/register/options",
};

export const companyGovernanceRoutes = {
  members: "/company-governance/members",
  invite: "/company-governance/members/invitations",
  invitation: (id: string) => `/company-governance/members/invitations/${id}`,
  member: (id: string) => `/company-governance/members/${id}`,
  transfer: "/company-governance/supervisor-transfer",
  branding: "/company-governance/branding",
  inspectInvite: (token: string) => `/company-governance/invitations/${token}`,
  acceptInvite: (token: string) => `/company-governance/invitations/${token}/accept`,
  myMembershipRequest: "/company-governance/membership-request/mine",
  cancelMembershipRequest: (id: string) => `/company-governance/membership-request/mine/${id}`,
  membershipRequests: "/company-governance/membership-requests",
  reviewMembershipRequest: (id: string) => `/company-governance/membership-requests/${id}`,
};

// Helper function to generate standard CRUD routes
const createCRUDRoutes = (basePath: string) => ({
  getAll: `${basePath}`,
  delete: `${basePath}`,
});

// Helper function to add custom routes to the standard CRUD routes
const addCustomRoutes = (
  crudRoutes: Record<string, string>,
  customRoutes: Record<string, any>
) => ({
  ...crudRoutes,
  ...customRoutes,
});

// Define resource-specific routes using the CRUD generator
export const userRoutes = createCRUDRoutes(BASE_PATHS.USER);
export const userExportRoute = BASE_PATHS.USER_EXPORT;
export const adminRoutes = createCRUDRoutes(BASE_PATHS.ADMIN);
export const operatorRoutes = createCRUDRoutes(BASE_PATHS.OPERATOR);
export const statusHistoryRoutes = createCRUDRoutes(BASE_PATHS.STATUS_HISTORY);
export const inventoryManagerRoutes = createCRUDRoutes(
  BASE_PATHS.INVENTORY_MANAGER
);
export const activityFileRoutes = createCRUDRoutes(BASE_PATHS.ACTIVITY_FILE);
export const projectManagerRoutes = createCRUDRoutes(
  BASE_PATHS.PROJECT_MANAGER
);

export const divisionRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.DIVISION),
  {
    // If you have other custom routes for location, add them here
  }
);

export const inventoryRoutes = createCRUDRoutes(BASE_PATHS.INVENTORY);
export const inventoryReservationRoutes = createCRUDRoutes(
  BASE_PATHS.INVENTORY_RESERVATION
);
export const sampleRequestRoutes = createCRUDRoutes(BASE_PATHS.SAMPLE_REQUEST);
export const tradeDocumentRoutes = createCRUDRoutes(BASE_PATHS.TRADE_DOCUMENT);
export const documentTemplateRoutes = createCRUDRoutes(BASE_PATHS.DOCUMENT_TEMPLATE);
export const documentTypeRoutes = createCRUDRoutes(BASE_PATHS.DOCUMENT_TYPE);
export const letterheadPresetRoutes = createCRUDRoutes(BASE_PATHS.LETTERHEAD_PRESET);
export const documentRuleRoutes = createCRUDRoutes(BASE_PATHS.DOCUMENT_RULE);
export const flowRuleRoutes = createCRUDRoutes(BASE_PATHS.FLOW_RULE);
export const demoRoutes = createCRUDRoutes(BASE_PATHS.DEMO);
export const warehouseRoutes = addCustomRoutes(createCRUDRoutes(BASE_PATHS.WAREHOUSES), {
  directory: `${BASE_PATHS.WAREHOUSES}/directory`,
});

export const pincodeEntryRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.PINCODE_ENTRY),
  {
    // If you have other custom routes for location, add them here
  }
);

export const districtRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.DISTRICT),
  {
    // If you have other custom routes for location, add them here
  }
);

export const stateRoutes = addCustomRoutes(createCRUDRoutes(BASE_PATHS.STATE), {
  // If you have other custom routes for location, add them here
});
export const cityRoutes = createCRUDRoutes(BASE_PATHS.CITY);

export const serviceCompanyRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.SERVICE_COMPANY),
  {
    // If you have other custom routes for serviceCompany, add them here
  }
);
export const timeSheetRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.TIME_SHEET),
  {
    // If you have other custom routes for serviceCompany, add them here
  }
);

export const activityTypeRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.ACTIVITY_TYPE),
  {
    // If you have other custom routes for activityType, add them here
  }
);

export const activityStatusRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.ACTIVITY_STATUS),
  {
    // If you have other custom routes for activityType, add them here
  }
);
export const projectTypeRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.PROJECT_TYPE),
  {
    // If you have other custom routes for projectType, add them here
  }
);
export const projectStatusRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.PROJECT_STATUS),
  {
    // If you have other custom routes for projectType, add them here
  }
);
export const workerRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.WORKER),
  {
    // If you have other custom routes for worker, add them here
  }
);
export const statusRoutes = createCRUDRoutes(BASE_PATHS.STATUS);
export const subStatusRoutes = createCRUDRoutes(BASE_PATHS.SUB_STATUS);

// Define project routes with additional custom endpoints
export const projectRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.PROJECT),
  {
    count: `${BASE_PATHS.PROJECT}/count`,
  }
);

export const activityRoutes = createCRUDRoutes(BASE_PATHS.ACTIVITY);

export const associateRoutes = createCRUDRoutes(BASE_PATHS.ASSOCIATE);
export const associateCompanyRoutes = addCustomRoutes(createCRUDRoutes(
  BASE_PATHS.ASSOCIATE_COMPANY
), {
  labsDirectory: `${BASE_PATHS.ASSOCIATE_COMPANY}/labs-directory`,
});
export const labProfileRoutes = {
  taxonomy: "/lab-profiles/taxonomy",
  taxonomyCreate: "/lab-profiles/taxonomy",
  taxonomyRequests: "/lab-profiles/taxonomy/requests",
  taxonomyAdmin: "/lab-profiles/taxonomy/admin",
  reviewConfig: "/lab-profiles/review-config",
  directory: "/lab-profiles/directory",
  detail: (id: string) => `/lab-profiles/directory/${id}`,
  providerFacilities: (companyId: string) => `/lab-profiles/directory/provider/${companyId}`,
  contact: (id: string) => `/lab-profiles/directory/${id}/contact`,
  mine: "/lab-profiles/mine",
  mineDetail: (id: string) => `/lab-profiles/mine/${id}`,
  mineDraft: (id: string) => `/lab-profiles/mine/${id}/draft`,
  mineSubmit: (id: string) => `/lab-profiles/mine/${id}/submit`,
  mineArchive: (id: string) => `/lab-profiles/mine/${id}/archive`,
  mineRestore: (id: string) => `/lab-profiles/mine/${id}/restore`,
  draft: "/lab-profiles/draft",
  submit: "/lab-profiles/submit",
  approvals: "/lab-profiles/approvals",
};
export const agritechProfileRoutes = {
  directory: "/agritech-profiles/directory",
  detail: (id: string) => `/agritech-profiles/directory/${id}`,
  mine: "/agritech-profiles/mine",
  submit: "/agritech-profiles/mine/submit",
  archive: "/agritech-profiles/mine/archive",
  restore: "/agritech-profiles/mine/restore",
  approvals: "/agritech-profiles/approvals",
  review: (id: string) => `/agritech-profiles/approvals/${id}`,
};
export const companyTypeRoutes = createCRUDRoutes(BASE_PATHS.COMPANY_TYPE);
export const designationRoutes = createCRUDRoutes(BASE_PATHS.DESIGNATION);
export const enquiryProcessStatusRoutes = createCRUDRoutes(
  BASE_PATHS.ENQUIRY_PROCESS_STATUS
);
export const categoryRoutes = createCRUDRoutes(BASE_PATHS.CATEGORY);
export const subCategoryRoutes = createCRUDRoutes(BASE_PATHS.SUB_CATEGORY);
export const productRoutes = createCRUDRoutes(BASE_PATHS.PRODUCT);
export const productVariantRoutes = createCRUDRoutes(
  BASE_PATHS.PRODUCT_VARIANT
);

export const variantRateRoutes = addCustomRoutes(
  createCRUDRoutes(BASE_PATHS.VARIANT_RATE),
  {
    count: `${BASE_PATHS.VARIANT_RATE}/associateCompany`,
    marketplaceStats: `${BASE_PATHS.VARIANT_RATE}/marketplace-stats`,
    marketplaceVisibilitySummary: `${BASE_PATHS.VARIANT_RATE}/marketplace-visibility-summary`,
    reveal: (id: string) => `${BASE_PATHS.VARIANT_RATE}/${id}/reveal`,
    rateInterestAnalytics: `${BASE_PATHS.VARIANT_RATE}/rate-interest/analytics`,
    interaction: (id: string) => `${BASE_PATHS.VARIANT_RATE}/${id}/interactions`,
  }
);
export const displayedRateRoutes = createCRUDRoutes(BASE_PATHS.DISPLAYED_RATE);
export const catalogItemRoutes = createCRUDRoutes("/catalog-items");
export const enquiryRoutes = addCustomRoutes(createCRUDRoutes(BASE_PATHS.ENQUIRY), {
  executionBids: `${BASE_PATHS.ENQUIRY}/execution-bids`,
  seaPorts: `${BASE_PATHS.ENQUIRY}/sea-ports`,
  buyerOptions: `${BASE_PATHS.ENQUIRY}/buyer-options`,
});
export const productBiddingRoutes = {
  list: "/product-bidding",
  buyerContacts: "/product-bidding/buyer-contacts",
  create: "/product-bidding",
  update: (id: string) => `/product-bidding/${id}`,
  publish: (id: string) => `/product-bidding/${id}/publish`,
  cancel: (id: string) => `/product-bidding/${id}/cancel`,
  close: (id: string) => `/product-bidding/${id}/close`,
  offer: (id: string) => `/product-bidding/${id}/offer`,
  award: (id: string) => `/product-bidding/${id}/award`,
  confirmEnquiry: (id: string) => `/product-bidding/${id}/confirm-enquiry`,
};
export const packagingRoutes = {
  taxonomy: "/packaging/taxonomy",
  taxonomyRequests: "/packaging/taxonomy/requests",
  taxonomyReview: (id: string) => `/packaging/taxonomy/${id}`,
  draft: "/packaging/profiles/draft",
  submitProfile: "/packaging/profiles/submit",
  approvals: "/packaging/profiles/approvals",
  reviewProfile: (id: string) => `/packaging/profiles/approvals/${id}`,
  units: "/packaging/units",
  unitDrafts: "/packaging/units/drafts",
  unit: (id: string) => `/packaging/units/${id}`,
  submitUnit: (id: string) => `/packaging/units/${id}/submit`,
  archiveUnit: (id: string) => `/packaging/units/${id}/archive`,
  restoreUnit: (id: string) => `/packaging/units/${id}/restore`,
  directory: "/packaging/directory",
  profile: (id: string) => `/packaging/directory/${id}`,
  contact: (id: string) => `/packaging/directory/${id}/contact`,
  requirements: "/packaging/requirements",
  requirement: (id: string) => `/packaging/requirements/${id}`,
  publish: (id: string) => `/packaging/requirements/${id}/publish`,
  close: (id: string) => `/packaging/requirements/${id}/close`,
  cancel: (id: string) => `/packaging/requirements/${id}/cancel`,
  offer: (id: string) => `/packaging/requirements/${id}/offer`,
  award: (id: string) => `/packaging/requirements/${id}/award`,
  workOrders: "/packaging/work-orders",
  workOrder: (id: string) => `/packaging/work-orders/${id}`,
  transition: (id: string) => `/packaging/work-orders/${id}/status`,
  documents: (id: string) => `/packaging/work-orders/${id}/documents`,
};
export const serviceDirectoryRoutes = {
  list: "/service-directory",
  detail: (companyId: string) => `/service-directory/${companyId}`,
  vehicles: (companyId: string) => `/service-directory/${companyId}/vehicles`,
};
export const financialPartnerRoutes = {
  portfolio: "/financial-partners/portfolio",
  submitPortfolio: "/financial-partners/portfolio/submit",
  approvals: "/financial-partners/approvals",
  review: (id: string) => `/financial-partners/approvals/${id}`,
  directory: "/financial-partners/directory",
  profile: (id: string) => `/financial-partners/directory/${id}`,
  apply: (id: string) => `/financial-partners/directory/${id}/applications`,
  applications: "/financial-partners/applications",
  transition: (id: string) => `/financial-partners/applications/${id}/status`,
};
export const insurancePartnerRoutes = {
  portfolio: "/insurance-partners/portfolio",
  submitPortfolio: "/insurance-partners/portfolio/submit",
  approvals: "/insurance-partners/approvals",
  review: (id: string) => `/insurance-partners/approvals/${id}`,
  directory: "/insurance-partners/directory",
  profile: (id: string) => `/insurance-partners/directory/${id}`,
  request: (id: string) => `/insurance-partners/directory/${id}/requests`,
  requests: "/insurance-partners/requests",
  transition: (id: string) => `/insurance-partners/requests/${id}/status`,
};
export const freightForwardingRoutes = {
  taxonomy: "/freight-forwarding/taxonomy",
  draft: "/freight-forwarding/profiles/draft",
  submitProfile: "/freight-forwarding/profiles/submit",
  approvals: "/freight-forwarding/profiles/approvals",
  reviewProfile: (id: string) => `/freight-forwarding/profiles/approvals/${id}`,
  directory: "/freight-forwarding/directory",
  directoryProfile: (id: string) => `/freight-forwarding/directory/${id}`,
  directoryContact: (id: string) => `/freight-forwarding/directory/${id}/contact`,
  requirements: "/freight-forwarding/requirements",
  publish: (id: string) => `/freight-forwarding/requirements/${id}/publish`,
  offer: (id: string) => `/freight-forwarding/requirements/${id}/offer`,
  close: (id: string) => `/freight-forwarding/requirements/${id}/close`,
  award: (id: string) => `/freight-forwarding/requirements/${id}/award`,
  shipments: "/freight-forwarding/shipments",
  shipment: (id: string) => `/freight-forwarding/shipments/${id}`,
  shipmentCollection: (id: string, collection: string) => `/freight-forwarding/shipments/${id}/${collection}`,
  milestone: (id: string, milestoneId: string) => `/freight-forwarding/shipments/${id}/milestones/${milestoneId}`,
  customs: "/freight-forwarding/customs",
  customsCase: (id: string) => `/freight-forwarding/customs/${id}`,
  filingPackage: (id: string) => `/freight-forwarding/customs/${id}/filing-package`,
  finance: "/freight-forwarding/finance",
  postFinance: (id: string) => `/freight-forwarding/finance/${id}/post`,
  reports: "/freight-forwarding/reports",
  ewayConnection: "/freight-forwarding/eway-bill/connection",
  testEwayConnection: "/freight-forwarding/eway-bill/connection/test",
  disconnectEwayConnection: "/freight-forwarding/eway-bill/connection/disconnect",
  ewayBills: "/freight-forwarding/eway-bills",
  ewayBill: (id: string) => `/freight-forwarding/eway-bills/${id}`,
  ewayDraft: (id: string) => `/freight-forwarding/eway-bills/${id}/draft`,
  ewayAction: (id: string, action: string) => `/freight-forwarding/eway-bills/${id}/${action}`,
};
export const systemConfigRoutes = {
  obaolCompany: "/system-config/obaol-company",
  obaolCompanySignature: "/system-config/obaol-company/signature",
  calculations: "/system-config/calculations",
  storage: "/system-config/storage",
  storageVerify: "/system-config/storage/verify",
  emailTemplates: "/system-config/email-templates",
  emailTemplatesDraft: "/system-config/email-templates/draft",
  emailTemplatesPublish: "/system-config/email-templates/publish",
  emailTemplatesTest: "/system-config/email-templates/test",
};

export const companySignatureRoutes = { current: "/company-signature" };

export const realLifeScenarioRoutes = {
  admin: "/real-life-scenarios/admin",
  update: (id: string) => `/real-life-scenarios/admin/${id}`,
  transition: (id: string) => `/real-life-scenarios/admin/${id}/transition`,
  previewToken: (id: string) => `/real-life-scenarios/admin/${id}/preview-token`,
  reorder: "/real-life-scenarios/admin/reorder",
};

export const countryRoutes = createCRUDRoutes(BASE_PATHS.COUNTRY);
export const unLoCodeRoutes = createCRUDRoutes(BASE_PATHS.UN_LO_CODE);
export const unLoCodeFunctionRoutes = createCRUDRoutes(
  BASE_PATHS.UN_LO_CODE_FUNCTION
);
export const unLoCodeStatusRoutes = createCRUDRoutes(
  BASE_PATHS.UN_LO_CODE_STATUS
);

export const certificationRoutes = createCRUDRoutes(BASE_PATHS.CERTIFICATION);
export const companyBusinessModelRoutes = createCRUDRoutes(
  BASE_PATHS.COMPANY_BUSINESS_MODEL
);
export const jobRoleRoutes = createCRUDRoutes(BASE_PATHS.JOB_ROLE);
export const jobTypeRoutes = createCRUDRoutes(BASE_PATHS.JOB_TYPE);
export const languageRoutes = createCRUDRoutes(BASE_PATHS.LANGUAGE);
export const incotermRoutes = createCRUDRoutes(BASE_PATHS.INCOTERM);
export const paymentTermRoutes = createCRUDRoutes(BASE_PATHS.PAYMENT_TERM);
export const commissionRuleRoutes = createCRUDRoutes(BASE_PATHS.COMMISSION_RULE);
export const companyFunctionRoutes = createCRUDRoutes(BASE_PATHS.COMPANY_FUNCTION);
export const companySubFunctionRoutes = createCRUDRoutes(BASE_PATHS.COMPANY_SUB_FUNCTION);
export const companyFunctionMappingRoutes = createCRUDRoutes(BASE_PATHS.COMPANY_FUNCTION_MAPPING);
export const sidebarGovernanceRoutes = {
  published: "/sidebar-governance/published",
  admin: "/admin/sidebar-governance",
  draft: "/admin/sidebar-governance/draft",
  publish: "/admin/sidebar-governance/publish",
  resetDraft: "/admin/sidebar-governance/reset-draft",
};
export const inlandTransportationRoutes = {
  companies: "/inland-transportation/companies",
  overview: "/inland-transportation/overview",
  profile: "/inland-transportation/profile",
  vehicles: "/inland-transportation/vehicles",
  vehicle: (id: string) => `/inland-transportation/vehicles/${id}`,
  vehicleLocation: (id: string) => `/inland-transportation/vehicles/${id}/location`,
  vehicleLocationHistory: (id: string) => `/inland-transportation/vehicles/${id}/location-history`,
  vehicleExactPosition: (id: string) => `/inland-transportation/vehicles/${id}/exact-position`,
  directory: "/inland-transportation/directory",
  directoryVehicle: (id: string) => `/inland-transportation/directory/${id}`,
  directoryContact: (id: string) => `/inland-transportation/directory/${id}/contact`,
  drivers: "/inland-transportation/drivers",
  driver: (id: string) => `/inland-transportation/drivers/${id}`,
  trips: "/inland-transportation/trips",
  trip: (id: string) => `/inland-transportation/trips/${id}`,
  status: (id: string) => `/inland-transportation/trips/${id}/status`,
  location: (id: string) => `/inland-transportation/trips/${id}/location`,
  exceptions: (id: string) => `/inland-transportation/trips/${id}/exceptions`,
  resolveException: (id: string, exceptionId: string) => `/inland-transportation/trips/${id}/exceptions/${exceptionId}/resolve`,
  attachments: (id: string) => `/inland-transportation/trips/${id}/attachments`,
  attachmentDownload: (id: string, attachmentId: string) => `/inland-transportation/trips/${id}/attachments/${attachmentId}/download`,
  documents: "/inland-transportation/documents",
};
export const labWorkItemRoutes = {
  list: "/lab-work-items",
  detail: (id: string) => `/lab-work-items/${id}`,
  transition: (id: string) => `/lab-work-items/${id}/status`,
};

export const generalIntentRoutes = createCRUDRoutes(BASE_PATHS.GENERAL_INTENT);
export const companyStageRoutes = createCRUDRoutes(BASE_PATHS.COMPANY_STAGE);
export const subIntentRoutes = createCRUDRoutes(BASE_PATHS.SUB_INTENT);
export const researchedCompanyRoutes = createCRUDRoutes(
  BASE_PATHS.RESEARCHED_COMPANY
);

const ANALYTICS_BASE = "/analytics";

export const dashboardRoutes = {
  dashboardSummary: `${ANALYTICS_BASE}/summary/dashboard`,
  enquiryTrends: `${ANALYTICS_BASE}/trends/enquiries`,
  productPerformance: `${ANALYTICS_BASE}/performance/products`,
  systemMetrics: `${ANALYTICS_BASE}/metrics/system`,
  associateMetrics: `${ANALYTICS_BASE}/metrics/associate`,
  operatorMetrics: `${ANALYTICS_BASE}/metrics/operator`,
  companyFunctionMetrics: `${ANALYTICS_BASE}/metrics/company-functions`,
  companyFunctionComponents: `${ANALYTICS_BASE}/components/company-functions`,
  companyFunctionComponentsGlobal: `${ANALYTICS_BASE}/components/company-functions/global`,
  productDetails: (listingId: string) => `${ANALYTICS_BASE}/products/${listingId}`,
  productInquiries: (listingId: string) => `${ANALYTICS_BASE}/products/${listingId}/inquiries`,
  productSimilar: (listingId: string) => `${ANALYTICS_BASE}/products/${listingId}/similar`,
};

export const approvalRoutes = {
  associatesList: "/approvals/associates",
  associateAction: "/approvals/associates",
  companiesList: "/approvals/companies",
  companyAction: "/approvals/companies",
  operatorsList: "/approvals/operators",
  operatorAction: "/approvals/operators",
  companyMembershipsList: "/approvals/company-memberships",
  companyMembershipAction: (id: string) => `/approvals/company-memberships/${id}`,
  catalogList: (entityType: string) => `/approvals/catalog/${entityType}`,
  catalogAction: (entityType: string, id: string) => `/approvals/catalog/${entityType}/${id}`,
  catalogEdit: (entityType: string, id: string) => `/approvals/catalog/${entityType}/${id}/edit`,
  catalogAudit: (entityType: string, id: string) => `/approvals/catalog/${entityType}/${id}/audit`,
  catalogApproveChain: (entityType: string, id: string) => `/approvals/catalog/${entityType}/${id}/approve-chain`,
};

export const catalogModerationRoutes = {
  mine: "/catalog-moderation/mine",
  create: (entityType: string) => `/catalog-moderation/${entityType}`,
  update: (entityType: string, id: string) => `/catalog-moderation/${entityType}/${id}`,
  submit: (entityType: string, id: string) => `/catalog-moderation/${entityType}/${id}/submit`,
  deletePreview: (entityType: string, id: string) => `/catalog-moderation/${entityType}/${id}/delete-preview`,
  remove: (entityType: string, id: string) => `/catalog-moderation/${entityType}/${id}`,
};

export const notificationRoutes = {
  stream: "/notifications/stream",
  pushDevice: "/notifications/push-device",
  list: "/notifications",
  unreadCount: "/notifications/unread-count",
  unreadSummary: "/notifications/unread-summary",
  markSectionRead: (section: string) => `/notifications/mark-section-read?section=${section}`,
  readOne: (id: string) => `/notifications/${id}/read`,
  readAll: "/notifications/read-all",
  broadcast: "/notifications/broadcast",
  supportParticipants: "/notifications/support-participants",
};

export const notificationCategoryRoutes = {
  list: "/notification-categories",
  create: "/notification-categories",
  update: (id: string) => `/notification-categories/${id}`,
  archive: (id: string) => `/notification-categories/${id}`,
};

export const presenceRoutes = {
  ping: "/presence/ping",
};

export const supportContactRoutes = {
  list: "/support-contacts",
  create: "/support-contacts",
  update: (id: string) => `/support-contacts/${id}`,
};

export const customerSupportAgentRoutes = {
  list: BASE_PATHS.CUSTOMER_SUPPORT_AGENT,
  create: BASE_PATHS.CUSTOMER_SUPPORT_AGENT,
  update: (id: string) => `${BASE_PATHS.CUSTOMER_SUPPORT_AGENT}/${id}`,
  remove: (id: string) => `${BASE_PATHS.CUSTOMER_SUPPORT_AGENT}/${id}`,
};

export const supportChatRoutes = {
  availability: "/support/availability",
  onlineAgents: "/support/agents/online",
  setAvailability: "/support/agents/me/availability",
  conversations: "/support/conversations",
  conversation: (id: string) => `/support/conversations/${id}`,
  claim: (id: string) => `/support/conversations/${id}/claim`,
  reassign: (id: string) => `/support/conversations/${id}/reassign`,
  resolve: (id: string) => `/support/conversations/${id}/resolve`,
  reopen: (id: string) => `/support/conversations/${id}/reopen`,
  rating: (id: string) => `/support/conversations/${id}/rating`,
  ratingsMine: "/support/ratings/me",
  ratings: "/support/ratings",
  messages: (id: string) => `/support/conversations/${id}/messages`,
};

export const catalogRoutes = {
  add: "/catalog/add",
  update: "/catalog", // + /:id
  remove: "/catalog", // + /:id
  removeByVariantRate: "/catalog/variant-rate", // + /:variantRateId
  public: "/catalog/public", // + /:companySlug
  publicDetails: "/catalog/public", // + /:companySlug/:productSlug
};

export const brandPublicRoutes = {
  details: "/brand/details", // + /:slug
  products: "/brand/products", // + /:companyId
};

export const operatorHierarchyRoutes = {
  leadership: (operatorId: string) => `/operators/leadership/${operatorId}`,
  team: (operatorId: string) => `/operators/team/${operatorId}`,
  overview: (operatorId: string) => `/operators/${operatorId}/overview`,
  capabilities: (operatorId: string) => `/operators/${operatorId}/capabilities`,
  referralRegenerate: (operatorId: string) => `/operators/referral/regenerate/${operatorId}`,
};

export const commissionRoutes = {
  operatorHistory: (operatorId: string) => `/commissions/operator/${operatorId}`,
};

export const organizationReportRoutes = {
  list: BASE_PATHS.ORGANIZATION_REPORT,
  create: BASE_PATHS.ORGANIZATION_REPORT,
  update: BASE_PATHS.ORGANIZATION_REPORT,
  action: (id: string) => `${BASE_PATHS.ORGANIZATION_REPORT}/${id}/action`,
};

export const companyCapabilityChangeRequestRoutes = {
  list: "/company-capability-change-requests",
  create: "/company-capability-change-requests",
  review: (id: string) => `/company-capability-change-requests/${id}/review`,
};

// Optionally, group all routes into a single object for easier imports
export const apiRoutes = {
  agritechProfiles: agritechProfileRoutes,
  analytics: dashboardRoutes,
  approvals: approvalRoutes,
  dataIntegrity: {
    orphans: "/admin/data-integrity/orphans",
    cleanupOrphans: "/admin/data-integrity/orphans/cleanup",
    permanentDeletePreview: (kind: "associate" | "company", id: string) => `/admin/${kind === "associate" ? "associates" : "associate-companies"}/${id}/permanent-delete-preview`,
    permanentDelete: (kind: "associate" | "company", id: string) => `/admin/${kind === "associate" ? "associates" : "associate-companies"}/${id}/permanent`,
  },
  catalogModeration: catalogModerationRoutes,
  notifications: notificationRoutes,
  presence: presenceRoutes,
  supportContacts: supportContactRoutes,
  customerSupportAgents: customerSupportAgentRoutes,
  supportChat: supportChatRoutes,
  brand: brandPublicRoutes,
  account: accountRoutes,
  user: userRoutes,
  operator: operatorRoutes,
  admin: adminRoutes,

  serviceCompany: serviceCompanyRoutes,
  activityType: activityTypeRoutes,
  activityFile: activityFileRoutes,
  projectType: projectTypeRoutes,
  projectStatus: projectStatusRoutes,
  worker: workerRoutes,
  status: statusRoutes,
  subStatus: subStatusRoutes,
  project: projectRoutes,
  activity: activityRoutes,
  activityStatus: activityStatusRoutes,
  timeSheet: timeSheetRoutes,
  statusHistory: statusHistoryRoutes,
  associate: associateRoutes,
  associateCompany: associateCompanyRoutes,
  companyGovernance: companyGovernanceRoutes,
  labProfiles: labProfileRoutes,
  category: categoryRoutes,
  subCategory: subCategoryRoutes,
  product: productRoutes,
  productVariant: productVariantRoutes,
  variantRate: variantRateRoutes,
  displayedRate: displayedRateRoutes,
  catalogItem: catalogItemRoutes,
  inventoryManager: inventoryManagerRoutes,
  inventoryReservation: inventoryReservationRoutes,
  sampleRequest: {
    list: `${BASE_PATHS.SAMPLE_REQUEST}`,
    create: `${BASE_PATHS.SAMPLE_REQUEST}`,
    getOne: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}`,
    quote: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/quote`,
    decision: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/decision`,
    markup: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/markup`,
    paymentReceived: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/payment-received`,
    packagingStart: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/packaging-start`,
    packaged: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/packaged`,
    courierSubmit: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/courier-submit`,
    inTransit: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/in-transit`,
    receiptConfirm: (id: string) => `${BASE_PATHS.SAMPLE_REQUEST}/${id}/receipt-confirm`,
  },
  imports: {
    list: `${BASE_PATHS.IMPORTS}`,
    create: `${BASE_PATHS.IMPORTS}`,
    update: (id: string) => `${BASE_PATHS.IMPORTS}/${id}`,
    close: (id: string) => `${BASE_PATHS.IMPORTS}/${id}/close`,
    reserve: (id: string) => `${BASE_PATHS.IMPORTS}/${id}/reservations`,
    reservationEdit: (id: string, reservationId: string) => `${BASE_PATHS.IMPORTS}/${id}/reservations/${reservationId}/edit`,
    reservationCancel: (id: string, reservationId: string) => `${BASE_PATHS.IMPORTS}/${id}/reservations/${reservationId}/cancel`,
    reservationLock: (id: string, reservationId: string) => `${BASE_PATHS.IMPORTS}/${id}/reservations/${reservationId}/lock`,
  },
  importReservations: {
    list: `${BASE_PATHS.IMPORT_RESERVATION}`,
    accept: (id: string) => `${BASE_PATHS.IMPORT_RESERVATION}/${id}/accept`,
    reject: (id: string) => `${BASE_PATHS.IMPORT_RESERVATION}/${id}/reject`,
    cancel: (id: string) => `${BASE_PATHS.IMPORT_RESERVATION}/${id}/cancel`,
    delete: (id: string) => `${BASE_PATHS.IMPORT_RESERVATION}/${id}`,
  },
  commercialDocuments: {
    list: `${BASE_PATHS.TRADE_DOCUMENT}`, customers: `${BASE_PATHS.TRADE_DOCUMENT}/customers`,
    recipientDirectory: `${BASE_PATHS.TRADE_DOCUMENT}/recipient-directory`,
    createCustomer: `${BASE_PATHS.TRADE_DOCUMENT}/customers`,
    updateCustomer: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/customers/${id}`,
    create: `${BASE_PATHS.TRADE_DOCUMENT}`, getOne: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}`,
    update: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}`, action: (id: string, action: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/${action}`,
    share: (token: string) => `${BASE_PATHS.TRADE_DOCUMENT}/share/${token}`,
    pdf: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/pdf`,
  },
  gst: {
    registrations: "/gst/registrations",
    registration: (id: string) => `/gst/registrations/${id}`,
    summary: (id: string, period: string) => `/gst/registrations/${id}/periods/${period}/summary`,
    sales: (id: string, period: string) => `/gst/registrations/${id}/sales?period=${period}`,
    classifyInvoice: (id: string, invoiceId: string) => `/gst/registrations/${id}/invoices/${invoiceId}/tax`,
    purchases: (id: string) => `/gst/registrations/${id}/purchases`,
    purchaseImport: (id: string) => `/gst/registrations/${id}/purchases/import`,
    adjustments: (id: string, period?: string) => `/gst/registrations/${id}/adjustments${period ? `?period=${period}` : ""}`,
    generate: (id: string, type: string) => `/gst/registrations/${id}/returns/${type}/generate`,
    return: (id: string) => `/gst/returns/${id}`,
    download: (id: string, format: string) => `/gst/returns/${id}/download/${format}`,
    file: (id: string) => `/gst/returns/${id}/file`,
    otp: (id: string) => `/gst/returns/${id}/otp`,
    status: (id: string) => `/gst/returns/${id}/status`,
  },
  tradeDocuments: {
    list: `${BASE_PATHS.TRADE_DOCUMENT}`,
    create: `${BASE_PATHS.TRADE_DOCUMENT}`,
    getOne: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}`,
    update: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}`,
    email: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/email`,
    emailDeliveries: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/email-deliveries`,
    whatsapp: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/whatsapp`,
    whatsappDeliveries: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/whatsapp-deliveries`,
    summary: `${BASE_PATHS.TRADE_DOCUMENT}/summary`,
    companies: `${BASE_PATHS.TRADE_DOCUMENT}/companies`,
    reusableTerms: `${BASE_PATHS.TRADE_DOCUMENT}/reusable-terms`,
    readiness: `${BASE_PATHS.TRADE_DOCUMENT}/readiness`,
    upload: `${BASE_PATHS.TRADE_DOCUMENT}/upload`,
    extraction: (jobId: string) => `${BASE_PATHS.TRADE_DOCUMENT}/extractions/${jobId}`,
    confirmExtraction: (jobId: string) => `${BASE_PATHS.TRADE_DOCUMENT}/extractions/${jobId}/confirm`,
    retryExtraction: (jobId: string) => `${BASE_PATHS.TRADE_DOCUMENT}/extractions/${jobId}/retry`,
    selectTemplate: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/template`,
    render: (id: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${id}/render`,
    file: (id: string) => `/api/v1/web${BASE_PATHS.TRADE_DOCUMENT}/${id}/file`,
  },
  mailConnections: {
    status: "/mail-connections/status",
    authorize: (provider: "google" | "microsoft") => `/mail-connections/${provider}/authorize`,
    disconnect: "/mail-connections",
  },
  whatsapp: {
    status: "/whatsapp/status", signup: "/whatsapp/signup", complete: "/whatsapp/complete", test: "/whatsapp/test", disconnect: "/whatsapp",
    notificationPreferences: "/whatsapp/notifications/preferences",
    requestNotificationVerification: "/whatsapp/notifications/verification/request",
    verifyNotificationNumber: "/whatsapp/notifications/verification/verify",
    optOutNotifications: "/whatsapp/notifications/opt-out",
    adminHealth: "/whatsapp/admin/health",
    adminPreferences: "/whatsapp/admin/preferences",
    adminDeliveries: "/whatsapp/admin/deliveries",
    retryDelivery: (id: string) => `/whatsapp/admin/deliveries/${id}/retry`,
    suspendAssociate: (id: string) => `/whatsapp/admin/preferences/${id}/suspension`,
  },
  documentTemplates: {
    list: `${BASE_PATHS.DOCUMENT_TEMPLATE}`,
    create: `${BASE_PATHS.DOCUMENT_TEMPLATE}`,
    getOne: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}`,
    update: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}`,
    publish: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}/publish`,
    seed: `${BASE_PATHS.DOCUMENT_TEMPLATE}/seed`,
    preview: `${BASE_PATHS.DOCUMENT_TEMPLATE}/preview`,
    generate: `${BASE_PATHS.DOCUMENT_TEMPLATE}/generate`,
    available: `${BASE_PATHS.DOCUMENT_TEMPLATE}/available`,
    variables: `${BASE_PATHS.DOCUMENT_TEMPLATE}/variables`,
    duplicate: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}/duplicate`,
    setDefault: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}/default`,
    deactivate: (id: string) => `${BASE_PATHS.DOCUMENT_TEMPLATE}/${id}/deactivate`,
  },
  documentTypes: {
    list: `${BASE_PATHS.DOCUMENT_TYPE}`,
    create: `${BASE_PATHS.DOCUMENT_TYPE}`,
    update: (id: string) => `${BASE_PATHS.DOCUMENT_TYPE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.DOCUMENT_TYPE}/${id}`,
  },
  letterheadPresets: {
    list: `${BASE_PATHS.LETTERHEAD_PRESET}`,
    create: `${BASE_PATHS.LETTERHEAD_PRESET}`,
    update: (id: string) => `${BASE_PATHS.LETTERHEAD_PRESET}/${id}`,
    delete: (id: string) => `${BASE_PATHS.LETTERHEAD_PRESET}/${id}`,
  },
  documentRules: {
    list: `${BASE_PATHS.DOCUMENT_RULE}`,
    create: `${BASE_PATHS.DOCUMENT_RULE}`,
    seed: `${BASE_PATHS.DOCUMENT_RULE}/seed`,
    update: (id: string) => `${BASE_PATHS.DOCUMENT_RULE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.DOCUMENT_RULE}/${id}`,
  },
  documentConversionRules: {
    list: `${BASE_PATHS.DOCUMENT_CONVERSION_RULE}`,
    create: `${BASE_PATHS.DOCUMENT_CONVERSION_RULE}`,
    update: (id: string) => `${BASE_PATHS.DOCUMENT_CONVERSION_RULE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.DOCUMENT_CONVERSION_RULE}/${id}`,
    convert: (documentId: string, ruleId: string) => `${BASE_PATHS.TRADE_DOCUMENT}/${documentId}/conversions/${ruleId}`,
  },
  flowRules: {
    list: `${BASE_PATHS.FLOW_RULE}`,
    create: `${BASE_PATHS.FLOW_RULE}`,
    seed: `${BASE_PATHS.FLOW_RULE}/seed`,
    update: (id: string) => `${BASE_PATHS.FLOW_RULE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.FLOW_RULE}/${id}`,
  },
  orderSubflowConfigs: {
    list: `${BASE_PATHS.FLOW_RULE}/subflows`,
    create: `${BASE_PATHS.FLOW_RULE}/subflows`,
    update: (id: string) => `${BASE_PATHS.FLOW_RULE}/subflows/${id}`,
    delete: (id: string) => `${BASE_PATHS.FLOW_RULE}/subflows/${id}`,
  },
  enquiryRules: {
    list: `${BASE_PATHS.ENQUIRY_RULE}`,
    create: `${BASE_PATHS.ENQUIRY_RULE}`,
    seed: `${BASE_PATHS.ENQUIRY_RULE}/seed`,
    update: (id: string) => `${BASE_PATHS.ENQUIRY_RULE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.ENQUIRY_RULE}/${id}`,
  },
  orderRules: {
    list: `${BASE_PATHS.ORDER_RULE}`,
    create: `${BASE_PATHS.ORDER_RULE}`,
    seed: `${BASE_PATHS.ORDER_RULE}/seed`,
    update: (id: string) => `${BASE_PATHS.ORDER_RULE}/${id}`,
    delete: (id: string) => `${BASE_PATHS.ORDER_RULE}/${id}`,
  },
  demo: {
    orders: `${BASE_PATHS.DEMO}/orders`,
    inventory: `${BASE_PATHS.DEMO}/inventory`,
  },
  enquiry: enquiryRoutes,
  systemConfig: systemConfigRoutes,
  companySignature: companySignatureRoutes,
  orders: {
    create: "/orders",
    createExternal: "/orders/external",
    getAll: "/orders",
    update: "/orders",
    delete: "/orders",
    paymentMilestoneStatus: (id: string, index: number) => `/orders/${id}/payment-milestones/${index}/status`,
  },
  requirements: {
    list: "/requirements",
    workspace: "/requirements/workspace",
    create: "/requirements",
    getOne: (id: string) => `/requirements/${id}`,
    update: (id: string) => `/requirements/${id}`,
    publish: (id: string) => `/requirements/${id}/publish`,
    bid: (id: string, itemId: string) => `/requirements/${id}/items/${itemId}/bids`,
    award: (id: string, itemId: string) => `/requirements/${id}/items/${itemId}/award`,
    itemStatus: (id: string, itemId: string) => `/requirements/${id}/items/${itemId}/status`,
    stageStatus: (id: string, stageId: string) => `/requirements/${id}/stages/${stageId}/status`,
    messages: (id: string) => `/requirements/${id}/messages`,
    activateTracking: (id: string) => `/requirements/${id}/tracking/activate`,
    guestConfirmation: (token: string) => `/requirements/guest/${token}`,
    respondGuestConfirmation: (token: string) => `/requirements/guest/${token}/respond`,
    cancel: (id: string) => `/requirements/${id}/cancel`,
  },
  pincodeEntry: pincodeEntryRoutes,
  state: stateRoutes,
  city: cityRoutes,
  district: districtRoutes,
  division: divisionRoutes,
  designation: designationRoutes,
  companyType: companyTypeRoutes,
  enquiryProcessStatus: enquiryProcessStatusRoutes,
  country: countryRoutes,
  unLoCode: unLoCodeRoutes,
  unLoCodeFunction: unLoCodeFunctionRoutes,
  unLoCodeStatus: unLoCodeStatusRoutes,
  researchedCompany: researchedCompanyRoutes,
  certification: certificationRoutes,
  companyBusinessModel: companyBusinessModelRoutes,
  generalIntent: generalIntentRoutes,
  subIntent: subIntentRoutes,
  companyStage: companyStageRoutes,
  jobRole: jobRoleRoutes,
  jobType: jobTypeRoutes,
  language: languageRoutes,
  incoterm: incotermRoutes,
  paymentTerm: paymentTermRoutes,
  commissionRule: commissionRuleRoutes,
  companyFunction: companyFunctionRoutes,
  companySubFunction: companySubFunctionRoutes,
  companyFunctionMapping: companyFunctionMappingRoutes,
  catalog: catalogRoutes,
  operatorHierarchy: operatorHierarchyRoutes,
  commissions: commissionRoutes,
  associateReferrals: {
    companyLink: "/associate-referrals/company-link",
    dashboard: "/associate-referrals/me",
    companyDashboard: (companyId: string) => `/associate-referrals/company/${companyId}`,
    invitations: "/associate-referrals/invitations",
    offerings: "/associate-referrals/offerings",
    shares: "/associate-referrals/shares",
    publicShare: (token: string) => `/associate-referrals/shares/public/${token}`,
  },
  organizationReports: organizationReportRoutes,
  realLifeScenarios: realLifeScenarioRoutes,
  companyCapabilityChangeRequests: companyCapabilityChangeRequestRoutes,
  inventory: inventoryRoutes,
  warehouses: {
    list: "/warehouses",
    create: "/warehouses",
    update: (id: string) => `/warehouses/${id}`,
    assignments: "/warehouse/assignments",
    inbound: "/warehouse/inbound",
    outbound: "/warehouse/outbound",
    adjust: "/warehouse/adjust",
    movements: "/warehouse/movements",
    storageCharges: "/warehouse/storage-charges",
  },
};
