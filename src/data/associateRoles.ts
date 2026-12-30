export type AssociateRoleIconKey = "trader" | "importer" | "exporter" | "warehouse" | "inlandTransport" | "freightForwarder" | "logistics" | "supplier" | "packaging" | "qualityLab" | "agritech" | "customs" | "finance" | "procurement";
export type AssociateRoleGroup = "trade" | "supply-procurement" | "logistics-quality-compliance" | "finance-technology";
export type AssociateParticipationMode = "BUY" | "SELL" | "BOTH" | "SERVICE";

export interface AssociateRoleFaqItem { question: string; answer: string }
export interface AssociateRoleJourneyStep { title: string; description: string }
export interface AssociateRoleJourney {
  eyebrow: string;
  title: string;
  description: string;
  steps: AssociateRoleJourneyStep[];
  completionTitle: string;
  completionDescription: string;
}
type AssociateCapability = { problem: string; solution: string };

export interface AssociateRoleDefinition {
  slug: string;
  displayName: string;
  group: AssociateRoleGroup;
  participationModes: AssociateParticipationMode[];
  iconKey: AssociateRoleIconKey;
  shortDescription: string;
  bestFor: string;
  longDescription: string;
  eligibility: string[];
  responsibilities: string[];
  workflow: string[];
  platformBenefits: string[];
  cardFeatures: [string, string];
  availableNow: AssociateCapability[];
  comingNext: AssociateCapability[];
  collaborationOpportunities: AssociateCapability[];
  prerequisites: string[];
  ctaLabel: string;
  registrationIntent: AssociateParticipationMode;
  seo: { title: string; description: string; keywords: string[] };
  faqs: AssociateRoleFaqItem[];
  relatedRoles: string[];
  serviceJourney?: AssociateRoleJourney;
}

export const associateRoleGroups: Array<{ key: AssociateRoleGroup; label: string; description: string }> = [
  { key: "trade", label: "Trade", description: "Companies that buy, sell, import, or export commodities through structured trade workflows." },
  { key: "supply-procurement", label: "Supply & Procurement", description: "Businesses that bring credible supply and organized demand into the marketplace." },
  { key: "logistics-quality-compliance", label: "Logistics, Quality & Compliance", description: "Service companies that prepare, verify, store, clear, and move goods through execution." },
  { key: "finance-technology", label: "Technology", description: "Specialist businesses that provide trade-enabling technology." },
];

const companyPrerequisites = ["Legal company name and business contact details", "Registered office and applicable tax or legal ID", "Accurate operating locations and capabilities", "An authorized representative who can act for the company"];
const servicePrerequisites = ["Registered company and operating address", "Accurate service capabilities and operating locations", "Applicable licenses, registrations, or credentials", "Authorized commercial and operational contacts"];

type AssociateRoleBase = Omit<AssociateRoleDefinition, "cardFeatures" | "availableNow" | "comingNext" | "collaborationOpportunities">;

const roles: AssociateRoleBase[] = [
  {
    slug: "traders", displayName: "Traders", group: "trade", participationModes: ["BUY", "SELL", "BOTH"], iconKey: "trader",
    shortDescription: "Buy and sell commodities through one accountable execution workflow.",
    bestFor: "Registered commodity trading houses, merchant traders, and wholesale trading companies.",
    longDescription: "Trader Associates are registered businesses that source, buy, and sell commodities. OBAOL gives the company one place to move an enquiry from commercial interest through documents, fulfilment, and closure.",
    eligibility: ["A registered business entity", "An active commodity buying or selling operation", "A team able to support trade documents and decisions"],
    responsibilities: ["Create or respond to genuine commodity demand", "Keep company and commodity information current", "Coordinate counterparty decisions and documents", "Remain accountable through trade completion"],
    workflow: ["Choose Buy, Sell, or Buy & Sell", "Complete company and capability verification", "Create enquiries or respond to relevant opportunities", "Track documents and milestones through closure"],
    platformBenefits: ["Role-aware buying and selling workflows", "Company and counterparty verification context", "Shared enquiry, order, and document progress", "Coordination with execution service companies"],
    prerequisites: companyPrerequisites, ctaLabel: "Register your trading company", registrationIntent: "BOTH",
    seo: { title: "Commodity Trading Companies on OBAOL | Associate Role", description: "Learn how registered commodity trading companies buy, sell, and coordinate trade execution as verified OBAOL Associates.", keywords: ["commodity trading company", "buy and sell commodities", "verified commodity trade"] },
    faqs: [{ question: "Who should register as a Trader Associate?", answer: "A registered company that actively buys, sells, or does both in commodity markets. Individual professionals should explore the Operator role instead." }, { question: "Does registration guarantee a transaction?", answer: "No. Transactions depend on genuine demand, supply, verification, and commercial agreement." }],
    relatedRoles: ["suppliers", "importers", "exporters"],
  },
  {
    slug: "importers", displayName: "Importers", group: "trade", participationModes: ["BUY", "BOTH"], iconKey: "importer",
    shortDescription: "Source commodities across borders and coordinate destination-side execution.",
    bestFor: "Registered import houses, processors, distributors, and buyers sourcing overseas.",
    longDescription: "Importer Associates bring commodities into a destination market. Their OBAOL journey connects sourcing decisions with supplier coordination, documents, freight, customs, and receipt milestones.",
    eligibility: ["A registered company permitted to conduct imports", "A genuine commodity sourcing requirement", "A team able to manage import documentation"],
    responsibilities: ["Define product, quantity, destination, and delivery requirements", "Confirm supplier and commercial decisions", "Provide buyer-side documents on time", "Coordinate clearance, receipt, and settlement"],
    workflow: ["Choose Buy or Buy & Sell", "Record company, market, and commodity capabilities", "Raise or manage a sourcing enquiry", "Coordinate supplier, freight, customs, and delivery milestones"],
    platformBenefits: ["Structured sourcing and enquiry records", "Visibility across documents and order stages", "Coordination with freight, customs, warehouse, and transport companies", "A consistent trail from requirement to receipt"],
    prerequisites: companyPrerequisites, ctaLabel: "Register your importing company", registrationIntent: "BUY",
    seo: { title: "Commodity Importers on OBAOL | Associate Role", description: "See how registered commodity importers source supply and coordinate documents, freight, customs, and delivery on OBAOL.", keywords: ["commodity importer", "international sourcing", "import workflow"] },
    faqs: [{ question: "Can a company that also sells register as an importer?", answer: "Yes. Choose Buy & Sell and record the company’s complete capabilities." }, { question: "Does OBAOL replace customs or freight providers?", answer: "No. OBAOL structures the workflow; qualified service companies perform their respective activities." }],
    relatedRoles: ["exporters", "freight-forwarders", "customs-clearance-agencies"],
  },
  {
    slug: "exporters", displayName: "Exporters", group: "trade", participationModes: ["SELL", "BOTH"], iconKey: "exporter",
    shortDescription: "Prepare domestic supply for overseas buyers and shipment execution.",
    bestFor: "Registered exporters, producer-exporters, and trading companies serving global buyers.",
    longDescription: "Exporter Associates sell commodities into international markets. OBAOL connects their supply response with quality, packaging, documents, logistics, and shipment milestones.",
    eligibility: ["A registered company permitted to conduct exports", "Commodity supply or sourcing capability", "A team for buyer and shipment coordination"],
    responsibilities: ["Present accurate product and supply information", "Respond to genuine buyer requirements", "Coordinate quality, packaging, and export documents", "Maintain shipment updates through completion"],
    workflow: ["Choose Sell or Buy & Sell", "Complete company and supply capabilities", "Respond to buyer requirements and confirm terms", "Coordinate readiness, documents, shipment, and delivery"],
    platformBenefits: ["Structured demand-response workflow", "Visibility across pre-shipment stages", "Coordination with labs, packaging, freight, and customs companies", "Centralized progress and document context"],
    prerequisites: companyPrerequisites, ctaLabel: "Register your exporting company", registrationIntent: "SELL",
    seo: { title: "Commodity Exporters on OBAOL | Associate Role", description: "Learn how registered commodity exporters coordinate supply, quality, documentation, and shipment execution through OBAOL.", keywords: ["commodity exporter", "agri export platform", "export execution"] },
    faqs: [{ question: "Can producer-owned companies join as exporters?", answer: "Yes, when the registered business can meet the applicable export, product, quality, and documentation requirements." }, { question: "Can exporters also source commodities?", answer: "Yes. Companies that source and sell should choose Buy & Sell during registration." }],
    relatedRoles: ["suppliers", "quality-testing-labs", "freight-forwarders"],
  },
  {
    slug: "suppliers", displayName: "Suppliers", group: "supply-procurement", participationModes: ["SELL", "BOTH"], iconKey: "supplier",
    shortDescription: "Bring credible commodity supply into active buyer-led workflows.",
    bestFor: "Registered producers, processors, aggregators, distributors, and supply companies.",
    longDescription: "Supplier Associates can fulfil commodity requirements. OBAOL helps them present supply accurately, respond to enquiries, and coordinate the steps that make a confirmed lot ready for delivery.",
    eligibility: ["A registered business with legitimate supply capability", "Traceable product, origin, and quantity information", "Ability to support quality, documentation, and fulfilment"],
    responsibilities: ["Maintain accurate product information", "Respond only against supply the business can substantiate", "Support samples, quality checks, and documents", "Coordinate packing, dispatch, and settlement milestones"],
    workflow: ["Choose Sell or Buy & Sell", "Add commodity and supply capabilities", "Respond to relevant buyer enquiries", "Move confirmed supply through quality, documents, and delivery"],
    platformBenefits: ["Demand-linked enquiry participation", "A structured response and fulfilment record", "Coordination with packaging, testing, warehouse, and logistics services", "Visibility into the current stage and next action"],
    prerequisites: companyPrerequisites, ctaLabel: "Register your supply company", registrationIntent: "SELL",
    seo: { title: "Commodity Suppliers on OBAOL | Associate Role", description: "See how registered commodity suppliers respond to demand and coordinate quality, documents, and fulfilment on OBAOL.", keywords: ["commodity supplier", "agri supplier", "sell commodities"] },
    faqs: [{ question: "Does a supplier need to be an exporter?", answer: "No. Domestic suppliers can participate in suitable domestic workflows." }, { question: "Can a supplier join without company details?", answer: "No. Associate accounts represent registered businesses and require company information for review." }],
    relatedRoles: ["traders", "packaging-companies", "quality-testing-labs"],
  },
  {
    slug: "procurement-partners", displayName: "Procurement Partners", group: "supply-procurement", participationModes: ["BUY", "BOTH", "SERVICE"], iconKey: "procurement",
    shortDescription: "Translate organizational demand into controlled sourcing activity.",
    bestFor: "Registered procurement firms, institutional sourcing teams, and managed-sourcing businesses.",
    longDescription: "Procurement Partner Associates organize demand, supplier discovery, and sourcing follow-through. OBAOL provides a structured path from requirement definition to supplier response and execution readiness.",
    eligibility: ["A registered organization with a procurement function", "Authority to represent genuine sourcing demand", "Clear commodity and delivery requirements"],
    responsibilities: ["Create complete sourcing requirements", "Coordinate supplier evaluation", "Maintain decision and documentation status", "Work with execution providers after confirmation"],
    workflow: ["Register the buying or service company", "Record procurement and commodity capabilities", "Create enquiries for approved requirements", "Coordinate responses, selection, and execution"],
    platformBenefits: ["Consistent requirement capture", "Organized supplier-response workflow", "Shared procurement visibility", "Connection to quality, logistics, and compliance steps"],
    prerequisites: companyPrerequisites, ctaLabel: "Register your procurement company", registrationIntent: "BUY",
    seo: { title: "Commodity Procurement Partners on OBAOL | Associate Role", description: "Learn how registered procurement organizations structure demand and coordinate commodity sourcing through OBAOL.", keywords: ["commodity procurement", "strategic sourcing", "procurement company"] },
    faqs: [{ question: "Is this role for an internal employee?", answer: "The account belongs to the registered organization. An authorized employee may operate it for the company." }, { question: "Can procurement firms provide managed sourcing?", answer: "Yes, where that is a genuine registered company capability." }],
    relatedRoles: ["suppliers", "quality-testing-labs", "logistics-providers"],
  },
  {
    slug: "warehouse-owners", displayName: "Warehouse Owners", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "warehouse",
    shortDescription: "Provide accountable storage, handling, and dispatch support.",
    bestFor: "Registered warehouse operators, storage companies, and commodity handling facilities.",
    longDescription: "Warehouse Associates provide physical storage and handling at defined locations. OBAOL records their capabilities for relevant storage, stock-handling, and dispatch workflows.",
    eligibility: ["A registered company operating storage facilities", "Verifiable facility locations and capabilities", "An operational contact for dispatch coordination"],
    responsibilities: ["Keep facility information accurate", "Confirm capacity before commitment", "Coordinate receipt, storage, handling, and release", "Provide required service records"],
    workflow: ["Choose Provide Trade Services", "Add facility locations and capabilities", "Review relevant storage requirements", "Coordinate receipt, storage, and dispatch milestones"],
    platformBenefits: ["Capability-aware service visibility", "Coordination with traders and suppliers", "Handoffs to transport providers", "A shared execution-status record"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your warehouse business", registrationIntent: "SERVICE",
    seo: { title: "Commodity Warehouse Companies on OBAOL | Associate Role", description: "Learn how registered warehouse businesses provide storage, handling, and dispatch services in OBAOL workflows.", keywords: ["commodity warehouse", "warehouse operator", "storage company"] },
    faqs: [{ question: "Can a company register multiple warehouse locations?", answer: "Yes. Provide accurate operating locations and capabilities for the registered company." }, { question: "Does registration guarantee assignments?", answer: "No. Participation depends on capability fit, location, active requirements, verification, and acceptance." }],
    relatedRoles: ["inland-transportation", "logistics-providers", "suppliers"],
  },
  {
    slug: "inland-transportation", displayName: "Inland Transportation", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "inlandTransport",
    shortDescription: "Move commodities between origin, facility, port, and destination points.",
    bestFor: "Registered road transporters, fleet operators, and first- or last-mile companies.",
    longDescription: "Inland Transportation Associates carry commodities across domestic trade legs. OBAOL uses their location and capabilities to support movement requirements and milestone coordination.",
    eligibility: ["A registered transportation business", "Operational coverage and vehicle or carrier capability", "A team able to coordinate pickups and deliveries"],
    responsibilities: ["Confirm route, cargo, capacity, and timing", "Coordinate pickup and delivery handoffs", "Maintain movement and exception updates", "Support applicable transport documents"],
    workflow: ["Choose Provide Trade Services", "Record coverage and transport capabilities", "Review relevant movement requirements", "Coordinate pickup, transit, and delivery milestones"],
    platformBenefits: ["Location- and capability-aware participation", "Clear cargo and route context", "Coordination with warehouses and forwarders", "Milestone visibility"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your transport company", registrationIntent: "SERVICE",
    seo: { title: "Inland Transportation Companies on OBAOL | Associate Role", description: "See how registered inland transport companies support commodity pickup, movement, handoffs, and delivery through OBAOL.", keywords: ["inland transportation", "commodity transport", "first mile logistics"] },
    faqs: [{ question: "Can a transporter support export cargo?", answer: "Yes. Inland legs can support international shipments when route, cargo, and capability fit." }, { question: "How are requirements matched?", answer: "Company capability and location provide context; the provider must review each requirement and accept its terms." }],
    relatedRoles: ["warehouse-owners", "freight-forwarders", "logistics-providers"],
    serviceJourney: {
      eyebrow: "Transporter workflow",
      title: "Run the inland movement from opportunity to proof of delivery",
      description: "OBAOL keeps the commercial request, operational handoffs, movement updates, documents, and delivery evidence connected in one workflow for the transport company and every authorized participant.",
      steps: [
        { title: "Register the transport business", description: "Create the company profile and record operating locations, route coverage, vehicle types, cargo capabilities, and authorized contacts." },
        { title: "Review matched requirements", description: "See inland movement opportunities that fit the company’s capabilities, including cargo, pickup, destination, schedule, and handling context." },
        { title: "Submit a service bid", description: "Review the complete requirement, confirm capacity and commercial terms, and submit the transport offer through the execution workspace." },
        { title: "Plan dispatch and pickup", description: "After award, assign the operational team, confirm the vehicle and pickup window, and coordinate readiness with the supplier or warehouse." },
        { title: "Manage loading and transit", description: "Record arrival and loading milestones, keep authorized parties updated during transit, and report delays, route issues, or cargo exceptions." },
        { title: "Complete delivery and handover", description: "Confirm arrival, unloading, recipient handover, and any destination notes required to close the movement accurately." },
        { title: "Attach transport evidence", description: "Keep applicable transport records, exception evidence, and proof of delivery connected to the order instead of scattered across channels." },
        { title: "Close the service leg", description: "Finish the assigned inland leg with a traceable milestone history so the wider trade or shipment can move to its next stage." },
      ],
      completionTitle: "One shared record for the entire inland leg",
      completionDescription: "Transport teams retain operational ownership while buyers, sellers, warehouses, forwarders, and OBAOL operators see the updates relevant to their role.",
    },
  },
  {
    slug: "freight-forwarders", displayName: "Freight Forwarders", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "freightForwarder",
    shortDescription: "Coordinate international freight bookings, routes, and shipment handoffs.",
    bestFor: "Registered freight forwarders and international cargo coordination companies.",
    longDescription: "Freight Forwarder Associates coordinate international movement between exporters, importers, carriers, ports, and destination partners inside the wider execution record.",
    eligibility: ["A registered forwarding business", "Relevant route, mode, and cargo capabilities", "An operations team for shipment coordination"],
    responsibilities: ["Confirm route, mode, schedule, and cargo fit", "Coordinate booking and carrier activity", "Maintain shipment and document status", "Manage partner handoffs"],
    workflow: ["Choose Provide Trade Services", "Record lanes, modes, and capabilities", "Review international freight requirements", "Coordinate booking, shipment, and handoffs"],
    platformBenefits: ["Trade context alongside the freight request", "Structured shipper and consignee collaboration", "Shipment milestone visibility", "Coordination with customs and inland companies"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your forwarding company", registrationIntent: "SERVICE",
    seo: { title: "Freight Forwarding Companies on OBAOL | Associate Role", description: "Learn how registered freight forwarders coordinate international commodity shipments and partner handoffs through OBAOL.", keywords: ["freight forwarder", "commodity freight", "international shipping"] },
    faqs: [{ question: "Can a forwarder register selected lanes only?", answer: "Yes. Record the routes, modes, and capabilities the company actually supports." }, { question: "Does OBAOL act as the carrier?", answer: "No. Registered service companies and carriers perform transport; OBAOL supports the workflow." }],
    relatedRoles: ["customs-clearance-agencies", "inland-transportation", "importers"],
  },
  {
    slug: "logistics-providers", displayName: "Logistics Providers", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "logistics",
    shortDescription: "Manage multi-leg cargo operations across the trade lifecycle.",
    bestFor: "Registered 3PLs, integrated logistics firms, and multimodal service companies.",
    longDescription: "Logistics Provider Associates support one or more operational legs of a commodity trade. Their capabilities define which transport, handling, and coordination requirements they can undertake.",
    eligibility: ["A registered logistics company", "Documented service coverage and capabilities", "Operational ownership for services offered"],
    responsibilities: ["Define actual services and geographies", "Review requirements before accepting work", "Coordinate service legs and handoffs", "Maintain milestone and exception information"],
    workflow: ["Choose Provide Trade Services", "Add functions, sub-functions, and locations", "Review capability-relevant requirements", "Coordinate accepted work through completion"],
    platformBenefits: ["Capability-based participation", "Context across multiple trade legs", "Shared handoff visibility", "Collaboration with specialist companies"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your logistics company", registrationIntent: "SERVICE",
    seo: { title: "Logistics Service Companies on OBAOL | Associate Role", description: "See how registered logistics providers coordinate commodity movement and operational handoffs through OBAOL.", keywords: ["logistics provider", "commodity logistics", "3PL company"] },
    faqs: [{ question: "How is this different from freight forwarding?", answer: "A logistics provider may cover several domestic or multimodal services; freight forwarding is presented separately for international shipment coordination." }, { question: "Can one company have several capabilities?", answer: "Yes. Record all genuine functions and sub-functions under the company profile." }],
    relatedRoles: ["inland-transportation", "freight-forwarders", "warehouse-owners"],
  },
  {
    slug: "packaging-companies", displayName: "Packaging Companies", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "packaging",
    shortDescription: "Prepare commodity lots for handling, compliance, and dispatch.",
    bestFor: "Registered industrial packaging, bagging, repacking, and export-packaging businesses.",
    longDescription: "Packaging Company Associates prepare commodity lots for storage and movement against confirmed requirements. OBAOL connects their work to readiness and documentation stages.",
    eligibility: ["A registered packaging-services business", "Suitable facilities and materials", "Ability to work against defined product requirements"],
    responsibilities: ["Confirm format, quantity, and timing", "Perform agreed packing services", "Coordinate with supply and quality teams", "Update readiness records"],
    workflow: ["Choose Provide Trade Services", "Record packaging functions and locations", "Review product-specific requirements", "Coordinate completion and dispatch handoff"],
    platformBenefits: ["Linkage to the underlying requirement", "Coordination with suppliers and labs", "Readiness milestone visibility", "Connected warehouse or transport handoff"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your packaging company", registrationIntent: "SERVICE",
    seo: { title: "Commodity Packaging Companies on OBAOL | Associate Role", description: "Learn how registered packaging companies support commodity readiness and dispatch handoffs through OBAOL.", keywords: ["commodity packaging", "export packaging", "packing services"] },
    faqs: [{ question: "Can a packaging company join without trading?", answer: "Yes. Choose Provide Trade Services and record packaging capabilities." }, { question: "Are packaging standards set by OBAOL?", answer: "Requirements come from the product, transaction, buyer, and regulatory context." }],
    relatedRoles: ["suppliers", "quality-testing-labs", "warehouse-owners"],
  },
  {
    slug: "quality-testing-labs", displayName: "Quality Testing Labs", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "qualityLab",
    shortDescription: "Test commodity parameters and return traceable quality evidence.",
    bestFor: "Registered or accredited laboratories and commodity inspection businesses.",
    longDescription: "Quality Testing Lab Associates provide inspection, sampling, or analytical services. Their results support informed acceptance and quality milestones attached to an order.",
    eligibility: ["A registered laboratory or inspection business", "Relevant tests, certifications, and accepted items", "Contacts for sample and report coordination"],
    responsibilities: ["Publish accurate tests and credentials", "Confirm sample and test suitability", "Perform agreed analysis", "Return reports and milestone updates"],
    workflow: ["Choose Provide Trade Services", "Record tests, certifications, and locations", "Review relevant quality requirements", "Coordinate sampling, testing, and reports"],
    platformBenefits: ["Detailed lab capability profiles", "Quality tasks linked to the trade", "Supplier and buyer coordination", "Report and milestone context"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your testing laboratory", registrationIntent: "SERVICE",
    seo: { title: "Commodity Quality Testing Labs on OBAOL | Associate Role", description: "See how registered commodity laboratories coordinate samples, analysis, and quality reports on OBAOL.", keywords: ["commodity testing lab", "quality inspection", "agri laboratory"] },
    faqs: [{ question: "Should a lab record its specific tests?", answer: "Yes. Tests, certifications, locations, and accepted items describe its genuine capabilities." }, { question: "Does OBAOL certify lab results?", answer: "No. The laboratory remains responsible for its credentials, methods, and reports." }],
    relatedRoles: ["suppliers", "exporters", "packaging-companies"],
  },
  {
    slug: "customs-clearance-agencies", displayName: "Customs Clearance Agencies", group: "logistics-quality-compliance", participationModes: ["SERVICE"], iconKey: "customs",
    shortDescription: "Coordinate border filings, clearance steps, and customs handoffs.",
    bestFor: "Registered customs brokers, clearance agencies, and border-documentation companies.",
    longDescription: "Customs Clearance Agency Associates support compliant border movement. OBAOL connects their clearance activity with the importer, exporter, freight, and shipment record.",
    eligibility: ["A registered business authorized for its services", "Relevant port or market coverage", "Qualified customs coordination staff"],
    responsibilities: ["Confirm shipment and jurisdiction requirements", "Coordinate filings and supporting documents", "Maintain clearance status", "Manage release handoffs"],
    workflow: ["Choose Provide Trade Services", "Record clearance capabilities and locations", "Review international-trade requirements", "Coordinate documents, clearance, and release"],
    platformBenefits: ["Context from the underlying trade", "Connected document milestones", "Importer, exporter, and forwarder coordination", "Authorized visibility of clearance progress"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your clearance agency", registrationIntent: "SERVICE",
    seo: { title: "Customs Clearance Agencies on OBAOL | Associate Role", description: "Learn how registered customs agencies coordinate commodity documents, clearance, and handoffs through OBAOL.", keywords: ["customs clearance agency", "customs broker", "border documentation"] },
    faqs: [{ question: "Can an agency support imports and exports?", answer: "Yes, when authorized and capable in the relevant jurisdictions." }, { question: "Does OBAOL provide customs approval?", answer: "No. Authorized companies and authorities remain responsible for regulated decisions." }],
    relatedRoles: ["importers", "exporters", "freight-forwarders"],
  },
  {
    slug: "finance-partners", displayName: "Finance Partners", group: "finance-technology", participationModes: ["SERVICE"], iconKey: "finance",
    shortDescription: "Evaluate and support eligible trade-finance requirements.",
    bestFor: "Regulated lenders, trade-finance providers, and registered financial institutions.",
    longDescription: "Finance Partner Associates may evaluate finance needs connected to genuine trade activity. Each provider retains its own eligibility, diligence, pricing, and approval process.",
    eligibility: ["An appropriately authorized finance business", "A defined trade-finance capability", "Qualified representatives for diligence"],
    responsibilities: ["State product requirements accurately", "Conduct independent diligence", "Coordinate authorized documents", "Maintain relevant finance status"],
    workflow: ["Choose Provide Trade Services", "Record finance capabilities and markets", "Review eligible execution-linked requirements", "Complete provider-led diligence and decisions"],
    platformBenefits: ["Underlying trade context", "Structured access to authorized documents", "Milestone coordination", "Clear provider ownership of approval"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your finance company", registrationIntent: "SERVICE",
    seo: { title: "Trade Finance Partners on OBAOL | Associate Role", description: "See how authorized finance businesses evaluate eligible execution-linked trade requirements through OBAOL.", keywords: ["trade finance provider", "commodity finance", "finance company"] },
    faqs: [{ question: "Does OBAOL guarantee finance approval?", answer: "No. Every provider applies its own eligibility, diligence, risk, pricing, and approval process." }, { question: "Is OBAOL the lender?", answer: "No. The finance company provides the financial service; OBAOL supports the connected workflow." }],
    relatedRoles: ["traders", "importers", "insurance-partners"],
  },
  {
    slug: "insurance-partners", displayName: "Insurance Partners", group: "finance-technology", participationModes: ["SERVICE"], iconKey: "customs",
    shortDescription: "Evaluate suitable cargo and trade-risk coverage requirements.",
    bestFor: "Authorized insurers, brokers, and registered trade-risk service companies.",
    longDescription: "Insurance Partner Associates support suitable risk-cover requirements. Coverage, pricing, issuance, and claims remain subject to the provider’s terms and authority.",
    eligibility: ["An appropriately authorized insurance business", "Relevant cargo or trade-risk capability", "Qualified underwriting representatives"],
    responsibilities: ["Define coverage accurately", "Conduct provider-led assessment", "Coordinate policy documents", "Support claims-readiness records"],
    workflow: ["Choose Provide Trade Services", "Record insurance capabilities and markets", "Review suitable coverage requirements", "Complete provider-led assessment and documentation"],
    platformBenefits: ["Coverage context linked to execution", "Structured document coordination", "Movement milestone visibility", "Provider ownership of underwriting"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your insurance company", registrationIntent: "SERVICE",
    seo: { title: "Commodity Insurance Partners on OBAOL | Associate Role", description: "Learn how authorized insurance businesses coordinate suitable cargo and trade-risk coverage requirements through OBAOL.", keywords: ["cargo insurance", "commodity insurance", "trade risk"] },
    faqs: [{ question: "Does OBAOL guarantee coverage?", answer: "No. Coverage is subject to provider assessment, terms, exclusions, pricing, and approval." }, { question: "Who handles claims?", answer: "The insurer or authorized provider handles claims under the applicable policy terms." }],
    relatedRoles: ["finance-partners", "freight-forwarders", "exporters"],
  },
  {
    slug: "agritech-companies", displayName: "Agritech Companies", group: "finance-technology", participationModes: ["SERVICE"], iconKey: "agritech",
    shortDescription: "Contribute verified technology capabilities to commodity execution.",
    bestFor: "Registered agritech, traceability, inspection-tech, and trade-enablement companies.",
    longDescription: "Agritech Company Associates provide technology or data-enabled services for sourcing, traceability, quality, or execution. The company registers a specific capability, not a generic listing.",
    eligibility: ["A registered technology business", "A capability relevant to commodity trade", "An accountable delivery team"],
    responsibilities: ["Describe capability limits accurately", "Confirm fit before accepting work", "Coordinate service delivery", "Maintain progress and handoffs"],
    workflow: ["Choose Provide Trade Services", "Record technology functions and markets", "Review aligned requirements", "Coordinate agreed delivery within the trade workflow"],
    platformBenefits: ["A role based on genuine capability", "Underlying commodity context", "Supply and quality collaboration", "Structured service progress"],
    prerequisites: servicePrerequisites, ctaLabel: "Register your agritech company", registrationIntent: "SERVICE",
    seo: { title: "Agritech Companies on OBAOL | Associate Role", description: "See how registered agritech companies contribute traceability, quality, sourcing, or execution capabilities through OBAOL.", keywords: ["agritech company", "commodity traceability", "trade technology"] },
    faqs: [{ question: "Can any software company register?", answer: "The company should offer a defined capability relevant to commodity sourcing, quality, traceability, or execution." }, { question: "Does registration create an integration?", answer: "No. Integration depends on capability fit, review, scope, and an agreed implementation path." }],
    relatedRoles: ["quality-testing-labs", "procurement-partners", "suppliers"],
  },
];

const capabilityStatusBySlug: Record<string, Pick<AssociateRoleDefinition, "cardFeatures" | "availableNow" | "comingNext" | "collaborationOpportunities">> = {
  traders: {
    cardFeatures: ["Product catalogue and samples", "Buying and selling enquiries"],
    availableNow: [
      {
        problem: "Suitable products are hard to find.",
        solution: "Browse the product catalogue and use suitable listed products in your own buyer or supplier conversations.",
      },
      {
        problem: "Buying and selling conversations get scattered.",
        solution: "Raise buying enquiries or respond to selling opportunities while keeping the trade linked to your company.",
      },
      {
        problem: "Samples and trade milestones are hard to follow.",
        solution: "Request samples and coordinate the selected trade through its execution milestones.",
      },
    ],
    comingNext: [
      {
        problem: "Matching demand with verified supply takes time.",
        solution: "Broader automation for matching trader demand with suitable verified supply.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Repeat trades need a workflow that fits your buyers and suppliers.",
        solution: "Tell us how you find buyers, coordinate suppliers, or run repeat trades. We’ll explore a workflow with you.",
      },
    ],
  },
  importers: {
    cardFeatures: ["Incoming product workspace", "Import execution coordination"],
    availableNow: [
      {
        problem: "Shipment details and arrival dates are scattered.",
        solution: "Record incoming products, shipment details, and expected arrivals in the importer workspace.",
      },
      {
        problem: "Buyers need to assess supply before committing.",
        solution: "Create sourcing enquiries, review catalogue supply, and request samples before confirming a purchase.",
      },
      {
        problem: "Freight, customs, and storage handoffs are hard to coordinate.",
        solution: "Coordinate freight, customs, warehouse, and destination-side milestones in the connected workflow.",
      },
    ],
    comingNext: [
      {
        problem: "Buyers need to reserve stock before it arrives.",
        solution: "Automated advance booking and reservation against incoming inventory.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your import or distribution workflow may have specific requirements.",
        solution: "Share how you manage recurring imports, destination distribution, or another importer workflow. We’ll explore what OBAOL could build with you.",
      },
    ],
  },
  exporters: {
    cardFeatures: ["Export-ready product discovery", "Buyer enquiry responses"],
    availableNow: [
      {
        problem: "Export-ready products are hard to find.",
        solution: "Browse export-suitable commodity listings, including organic and other differentiated products.",
      },
      {
        problem: "Buyer enquiries and samples are hard to manage together.",
        solution: "Respond to genuine buyer enquiries and request or coordinate samples before commercial confirmation.",
      },
      {
        problem: "Export teams must coordinate documents, quality, and shipment.",
        solution: "Track quality, packaging, documents, freight, and shipment activity around the trade.",
      },
    ],
    comingNext: [
      {
        problem: "Finding buyers in new markets takes time.",
        solution: "Expanded international buyer matching and export-market discovery automation.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your products or target markets may need a tailored export workflow.",
        solution: "Share your buyer discovery or export needs, including any quality or documentation requirements.",
      },
    ],
  },
  suppliers: {
    cardFeatures: ["Verified product listings", "Buyer enquiries and samples"],
    availableNow: [
      {
        problem: "Buyers lack consistent product and supply details.",
        solution: "List products and maintain the product, origin, quantity, and company information buyers need.",
      },
      {
        problem: "Buyer enquiries and sample requests are hard to track.",
        solution: "Respond to relevant enquiries and manage sample requests linked to interested buyers.",
      },
      {
        problem: "Quality, packing, and dispatch updates get scattered.",
        solution: "Coordinate quality, packaging, dispatch, and other fulfilment milestones after confirmation.",
      },
    ],
    comingNext: [
      {
        problem: "Qualified supply is hard to put in front of the right buyers.",
        solution: "More automated promotion of qualified supply to matching buyer requirements.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your products may need a tailored way to reach buyers.",
        solution: "Tell us what makes your supply distinctive and where you need help reaching buyers or managing sales.",
      },
    ],
  },
  "procurement-partners": {
    cardFeatures: ["Structured sourcing enquiries", "Supplier response review"],
    availableNow: [
      {
        problem: "Sourcing requirements are hard to communicate clearly.",
        solution: "Record the company’s sourcing capabilities and create structured procurement enquiries.",
      },
      {
        problem: "Supplier offers and samples are hard to compare.",
        solution: "Review supplier responses, samples, and supporting product information.",
      },
      {
        problem: "Selected supply needs coordinated service handoffs.",
        solution: "Coordinate selected supply with quality, packaging, logistics, and other execution providers.",
      },
    ],
    comingNext: [
      {
        problem: "Local procurement jobs are hard to assign.",
        solution: "Location-aware assignment of suitable on-ground procurement work.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your origin, commodity, or recurring purchase may need a tailored workflow.",
        solution: "Share what you source, where you source it, and what makes your procurement process different.",
      },
    ],
  },
  "warehouse-owners": {
    cardFeatures: ["Warehouse facility listings", "Direct rental coordination"],
    availableNow: [
      {
        problem: "Customers need reliable information about your facilities.",
        solution: "List warehouse locations, facility details, storage capabilities, and contact information.",
      },
      {
        problem: "Businesses struggle to find storage near key locations.",
        solution: "Become discoverable to companies looking for storage near an origin, port, or destination.",
      },
      {
        problem: "Storage requirements need direct coordination.",
        solution: "Coordinate rental requirements directly with interested businesses.",
      },
    ],
    comingNext: [
      {
        problem: "Checking availability and booking space takes time.",
        solution: "Automated warehouse availability, pricing, and in-platform booking.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your storage or handling process may need a tailored workflow.",
        solution: "Tell us how you onboard facilities, store goods, or handle inventory so we can explore a workflow with you.",
      },
    ],
  },
  "inland-transportation": {
    cardFeatures: ["Matched transport opportunities", "Execution bidding"],
    availableNow: [
      {
        problem: "Shippers need to know which routes and vehicles you cover.",
        solution: "Register route coverage, vehicle capabilities, and operating locations.",
      },
      {
        problem: "Relevant transport jobs are hard to find and bid on.",
        solution: "Review matched execution opportunities and submit service bids.",
      },
      {
        problem: "Pickup, delivery, and exceptions are hard to track together.",
        solution: "Coordinate awarded pickup, transit, delivery, and exception milestones.",
      },
    ],
    comingNext: [
      {
        problem: "Route capacity and shipment movement change quickly.",
        solution: "Richer live movement tracking and automated route-capacity matching.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your recurring routes may need a tailored transport workflow.",
        solution: "Share your first-mile, port, warehouse, or last-mile needs so we can explore a workflow for your routes.",
      },
    ],
  },
  "freight-forwarders": {
    cardFeatures: ["International freight requests", "Lane-based service bidding"],
    availableNow: [
      {
        problem: "Shippers need to understand your lanes and cargo capabilities.",
        solution: "Publish supported lanes, transport modes, cargo capabilities, and service locations.",
      },
      {
        problem: "Suitable freight opportunities are hard to find.",
        solution: "Review matched international freight requirements and submit bids through the execution panel.",
      },
      {
        problem: "Booking, documents, and handoffs span several parties.",
        solution: "Coordinate bookings, shipment milestones, documents, and partner handoffs for awarded work.",
      },
    ],
    comingNext: [
      {
        problem: "Carrier schedules, rates, and tracking are spread across systems.",
        solution: "Deeper carrier schedule, rate, and shipment-tracking integrations.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your regular freight lanes may need a tailored workflow.",
        solution: "Tell us about your priority lanes and recurring shipments so we can explore a workflow with you.",
      },
    ],
  },
  "logistics-providers": {
    cardFeatures: ["Multi-leg service opportunities", "Milestone coordination"],
    availableNow: [
      {
        problem: "Companies need to know which logistics services you cover.",
        solution: "Register the company’s genuine logistics functions, service areas, and operating locations.",
      },
      {
        problem: "Relevant logistics work is hard to identify and bid on.",
        solution: "Review capability-matched execution requirements and submit bids.",
      },
      {
        problem: "Multi-leg shipments are hard to coordinate across handoffs.",
        solution: "Manage accepted multi-leg work, handoffs, milestones, and exceptions.",
      },
    ],
    comingNext: [
      {
        problem: "Tracking across multiple providers takes manual work.",
        solution: "Expanded orchestration and tracking across multi-provider logistics plans.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your repeat commodity movements may need a tailored logistics workflow.",
        solution: "Share how you coordinate recurring commodity shipments so we can explore a workflow with your team.",
      },
    ],
  },
  "packaging-companies": {
    cardFeatures: ["Packaging requirements", "Readiness and handoffs"],
    availableNow: [
      {
        problem: "Buyers need to know which packaging materials and formats you offer.",
        solution: "Register packaging formats, materials, facilities, and operating locations.",
      },
      {
        problem: "Packaging jobs are hard to find and quote for.",
        solution: "Review packaging requirements linked to active execution and submit a service bid.",
      },
      {
        problem: "Packing readiness and dispatch handoffs are hard to coordinate.",
        solution: "Coordinate accepted packing, readiness, and warehouse or transport handoffs.",
      },
    ],
    comingNext: [
      {
        problem: "Matching packaging specs with available capacity takes time.",
        solution: "More detailed packaging specification templates and capacity matching.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your commodity or market may need a tailored packaging workflow.",
        solution: "Share your commodity, export, or sustainability requirements so we can explore a packaging workflow.",
      },
    ],
  },
  "quality-testing-labs": {
    cardFeatures: ["Testing capability listings", "Sample and report workflows"],
    availableNow: [
      {
        problem: "Customers need to find labs with the right tests and accreditations.",
        solution: "List laboratory locations, supported tests, accreditations, and accepted commodities.",
      },
      {
        problem: "Sampling and testing requests are hard to route.",
        solution: "Review matched sampling or quality requirements through the execution workflow.",
      },
      {
        problem: "Sample receipt, progress, and reports are hard to track together.",
        solution: "Coordinate sample receipt, testing progress, reports, and quality milestones.",
      },
    ],
    comingNext: [
      {
        problem: "Sharing results across lab and trade systems takes manual work.",
        solution: "Expanded structured result exchange and laboratory-system integrations.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your testing panels or quality protocols may need a tailored workflow.",
        solution: "Tell us about your testing panels, protocols, or reports so we can explore how to connect them to OBAOL.",
      },
    ],
  },
  "customs-clearance-agencies": {
    cardFeatures: ["Clearance requirements", "Document and release tracking"],
    availableNow: [
      {
        problem: "Traders need to find agencies that cover their ports and procedures.",
        solution: "Register supported ports, jurisdictions, clearance services, and company credentials.",
      },
      {
        problem: "Relevant clearance jobs are hard to find and bid on.",
        solution: "Review matched clearance requirements and participate through execution bidding.",
      },
      {
        problem: "Filings, document updates, and cargo release are hard to track together.",
        solution: "Coordinate filings, document status, customs progress, and release handoffs for awarded work.",
      },
    ],
    comingNext: [
      {
        problem: "Customs status and filings need manual updates.",
        solution: "Deeper customs-status automation and structured filing integrations.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your ports or repeat shipments may need a tailored clearance workflow.",
        solution: "Share your recurring shipments or port procedures so we can explore a workflow with you.",
      },
    ],
  },
  "finance-partners": {
    cardFeatures: ["Trade-linked finance context", "Provider-led due diligence"],
    availableNow: [
      {
        problem: "Businesses need to find finance providers that cover their market.",
        solution: "Register the finance company, supported markets, and trade-finance capabilities.",
      },
      {
        problem: "Providers need trade context to assess finance requests.",
        solution: "Review eligible execution-linked requirements with the available trade context.",
      },
      {
        problem: "Documents and diligence are hard to coordinate.",
        solution: "Coordinate authorized documents and provider-led diligence around a potential transaction.",
      },
    ],
    comingNext: [
      {
        problem: "Routing requests and tracking decisions takes manual work.",
        solution: "Broader finance-opportunity routing and structured decision-status workflows.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your trade finance programme may need a tailored workflow.",
        solution: "Share your programme needs. We can explore a workflow with you, subject to your own diligence, pricing, and approval.",
      },
    ],
  },
  "insurance-partners": {
    cardFeatures: ["Trade coverage requirements", "Provider-led assessment"],
    availableNow: [
      {
        problem: "Businesses need to find providers that cover their trade risks.",
        solution: "Register supported insurance products, markets, and cargo or trade-risk capabilities.",
      },
      {
        problem: "Providers need shipment context to assess coverage needs.",
        solution: "Review suitable coverage requirements in the context of an active trade or shipment.",
      },
      {
        problem: "Risk assessment and policy documents are hard to coordinate.",
        solution: "Coordinate assessment and policy documentation under the provider’s own process.",
      },
    ],
    comingNext: [
      {
        problem: "Routing eligible trades to suitable providers takes time.",
        solution: "Broader automated routing of eligible trades to suitable coverage providers.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your cargo or trade risks may require a tailored coverage workflow.",
        solution: "Share your coverage requirements. We can explore a workflow with you, subject to underwriting and policy terms.",
      },
    ],
  },
  "agritech-companies": {
    cardFeatures: ["Agritech capability profiles", "Trade workflow pilots"],
    availableNow: [
      {
        problem: "Trade teams need to know which agritech services fit their operation.",
        solution: "Register a specific agritech capability and the commodities, markets, and locations it supports.",
      },
      {
        problem: "Relevant technology services are hard to discover.",
        solution: "Present relevant preparation, testing, traceability, quality, or execution services.",
      },
      {
        problem: "Agreed technology services are hard to coordinate within a trade.",
        solution: "Review aligned service requirements and coordinate agreed delivery within a trade workflow.",
      },
    ],
    comingNext: [
      {
        problem: "Data exchange across platforms takes manual work.",
        solution: "Deeper data exchange and platform integrations for approved agritech capabilities.",
      },
    ],
    collaborationOpportunities: [
      {
        problem: "Your technology may address a gap in the trade workflow.",
        solution: "Share a traceability, quality, or execution problem your technology could solve. We can explore a pilot together.",
      },
    ],
  },
};

const pausedPartnerRoles = new Set(["finance-partners", "insurance-partners"]);

export const associateRoleDefinitions: AssociateRoleDefinition[] = roles
  .filter((role) => !pausedPartnerRoles.has(role.slug))
  .map((role) => ({
    ...role,
    ...capabilityStatusBySlug[role.slug],
    relatedRoles: role.relatedRoles.filter((slug) => !pausedPartnerRoles.has(slug)),
  }));
export const associateRoleSlugs = associateRoleDefinitions.map((role) => role.slug);
export const getAssociateRolePath = (slug: string) => `/roles/associate/${slug}`;
export const getAssociateRoleBySlug = (slug: string) => associateRoleDefinitions.find((role) => role.slug === slug);
export const getAssociateRolesByGroup = (group: AssociateRoleGroup) => associateRoleDefinitions.filter((role) => role.group === group);
