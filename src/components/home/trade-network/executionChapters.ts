import type { ComponentType } from "react";
import { FiCheckCircle, FiFileText, FiPackage, FiSearch, FiShoppingBag, FiTarget, FiTruck } from "react-icons/fi";
import { FaShip, FaWarehouse } from "react-icons/fa6";
import { type MapCamera, type ParticipantCategory } from "@/components/home/trade-network/indiaGeoData";
import { MAP_CAMERAS } from "@/components/home/trade-network/tradeNodesData";

export type ServiceChapter = {
  id: string;
  title: string;
  role: string;
  description: string;
  outcome: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  accent: string;
  visualMode: "responsibility-flow" | "geographic-map";
  responsibleActor: string;
  responsibility: string;
  handoffOutcome: string;
  receivingActor: string;
  supportingDetail: string;
};

export type PacketKind =
  | "signal"
  | "route"
  | "document"
  | "sample"
  | "packaging"
  | "cargo"
  | "maritime-outbound"
  | "maritime-inbound";

export type NetworkConnection = {
  id: string;
  from: string;
  to: string;
  curveOffset: number;
  packetKind: PacketKind;
};

export type HotspotRegion = {
  nodeId: string;
  radius: number;
};

export type ChapterNetworkConfig = {
  chapterId: string;
  camera: MapCamera;
  activeNodeIds: readonly string[];
  primaryLabelNodeIds: readonly string[];
  secondaryNodeIds: readonly string[];
  hotspots: readonly HotspotRegion[];
  connections: readonly NetworkConnection[];
  activeRoles: readonly ParticipantCategory[];
  obaolLayerNote: string;
};

export type RoleTaxonomyItem = {
  id: ParticipantCategory;
  label: string;
  participationModel: "Associate" | "Operator" | "Independent";
};

export const ROLE_TAXONOMY: readonly RoleTaxonomyItem[] = [
  { id: "buyer", label: "Buyers", participationModel: "Associate" },
  { id: "supplier", label: "Suppliers", participationModel: "Associate" },
  { id: "sourcing", label: "Sourcing partners", participationModel: "Associate" },
  { id: "procurement", label: "Procurement partners", participationModel: "Associate" },
  { id: "documentation", label: "Documentation specialists", participationModel: "Associate" },
  { id: "lab", label: "Independent labs", participationModel: "Independent" },
  { id: "packaging", label: "Packaging providers", participationModel: "Associate" },
  { id: "transport", label: "Transport partners", participationModel: "Associate" },
  { id: "warehouse", label: "Warehouse providers", participationModel: "Associate" },
  { id: "freight", label: "Freight forwarders", participationModel: "Associate" },
  { id: "operator", label: "Operators", participationModel: "Operator" },
  { id: "associate", label: "Associates", participationModel: "Associate" },
];

export const EXECUTION_SERVICES: readonly ServiceChapter[] = [
  {
    id: "discovery",
    title: "Discovery",
    role: "Buyer and supplier matching",
    description:
      "Buyers publish requirements and find relevant products, suppliers, and service partners through the OBAOL network.",
    outcome: "Right participants identified",
    image: "/images/execution-flow/01-discovery-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of an OBAOL trading panel used to discover products, suppliers, and specialist service partners",
    imagePosition: "center",
    icon: FiSearch,
    accent: "#FFB162",
    visualMode: "geographic-map",
    responsibleActor: "Buyer",
    responsibility: "Provides the requirement and search criteria",
    handoffOutcome: "Relevant suppliers and service partners shortlisted",
    receivingActor: "Buyer",
    supportingDetail: "OBAOL matches the requirement against a distributed network. The available options are not limited to the example locations shown elsewhere in the trade flow.",
  },
  {
    id: "sourcing",
    title: "Sourcing",
    role: "Sourcing partners",
    description:
      "Sourcing partners match exact product specifications with suitable origins and suppliers for the buyer's requirements.",
    outcome: "Requirement matched to origin",
    image: "/images/services/sourcing-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of an Indian sourcing team inspecting commercial spice samples and recording specifications on a tablet",
    imagePosition: "center 42%",
    icon: FiTarget,
    accent: "#E98C50",
    visualMode: "geographic-map",
    responsibleActor: "Sourcing partner",
    responsibility: "Finds suppliers and origins that match the specification",
    handoffOutcome: "Qualified source and product match prepared",
    receivingActor: "Documentation specialist",
    supportingDetail: "Suppliers provide availability and product information while field operators can support readiness checks when required.",
  },
  {
    id: "documentation",
    title: "Documentation & Planning",
    role: "Documentation specialists",
    description:
      "Documentation specialists prepare compliance records, manage export paperwork, and plan the execution requirements.",
    outcome: "Trade file ready for execution",
    image: "/images/services/documentation-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of Indian trade operations professionals coordinating shipment documents in a modern export office",
    imagePosition: "center 40%",
    icon: FiFileText,
    accent: "#FFB162",
    visualMode: "geographic-map",
    responsibleActor: "Documentation specialist",
    responsibility: "Prepares compliance records and the execution plan",
    handoffOutcome: "Complete trade file handed over for verification",
    receivingActor: "Independent lab",
    supportingDetail: "The trade file keeps requirements, supplier records, test needs, and execution documents visible to the relevant participants.",
  },
  {
    id: "quality",
    title: "Quality Testing",
    role: "Independent labs",
    description:
      "Independent labs and verification operators test samples, validate specifications, and reduce uncertainty before shipment.",
    outcome: "Specifications verified before shipment",
    image: "/images/services/quality-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of a food laboratory technician testing grain and spice samples with professional equipment and PPE",
    imagePosition: "center 42%",
    icon: FiCheckCircle,
    accent: "#FFB162",
    visualMode: "geographic-map",
    responsibleActor: "Independent lab",
    responsibility: "Tests the sample against the agreed specification",
    handoffOutcome: "Verified result released for the buying decision",
    receivingActor: "Procurement partner",
    supportingDetail: "The supplier or field operator provides the sample. The independent lab records the result without becoming the buyer, seller, or owner of the goods.",
  },
  {
    id: "procurement",
    title: "Procurement",
    role: "Procurement partners",
    description:
      "Procurement partners inspect availability, negotiate readiness, and prepare confirmed lots for execution.",
    outcome: "Supply secured and purchase locked",
    image: "/images/services/procurement-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of a procurement operator and supplier verifying a weighed commodity lot at an organized collection facility",
    imagePosition: "center 43%",
    icon: FiShoppingBag,
    accent: "#E98C50",
    visualMode: "geographic-map",
    responsibleActor: "Procurement partner",
    responsibility: "Confirms availability, commercial readiness, and the selected lot",
    handoffOutcome: "Verified supply secured for preparation",
    receivingActor: "Packaging provider",
    supportingDetail: "The supplier provides the confirmed lot and the procurement partner coordinates the commercial handoff after quality verification.",
  },
  {
    id: "packaging",
    title: "Packaging",
    role: "Packaging providers",
    description:
      "Packaging providers handle bags, cartons, labeling, and export-ready preparation based on buyer and commodity needs.",
    outcome: "Lots packed and load-ready",
    image: "/images/services/packaging-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of an Indian packaging team weighing, sealing, and palletizing agricultural commodities in a hygienic facility",
    imagePosition: "center 43%",
    icon: FiPackage,
    accent: "#E98C50",
    visualMode: "geographic-map",
    responsibleActor: "Packaging provider",
    responsibility: "Grades, packs, seals, and labels the verified lot",
    handoffOutcome: "Load-ready cargo released for pickup",
    receivingActor: "Transport partner",
    supportingDetail: "Packaging requirements follow the commodity, buyer specification, and destination rules; independent labs or operators may confirm the prepared lot when needed.",
  },
  {
    id: "logistics",
    title: "Logistics",
    role: "Transport partners",
    description:
      "Transport partners and dispatch teams coordinate pickup, inland movement, and live shipment handoffs.",
    outcome: "Pickup moved reliably to port",
    image: "/images/services/logistics-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of dispatch professionals coordinating trucks, forklifts, and palletized cargo between warehouse and port",
    imagePosition: "center 43%",
    icon: FiTruck,
    accent: "#FFB162",
    visualMode: "geographic-map",
    responsibleActor: "Transport partner",
    responsibility: "Collects the load and coordinates inland movement",
    handoffOutcome: "Cargo delivered to the assigned storage or port facility",
    receivingActor: "Warehouse or port operator",
    supportingDetail: "The active route shows an illustrative movement corridor. Actual origin, facility, and port depend on the confirmed trade.",
  },
  {
    id: "warehouse",
    title: "Warehouse",
    role: "Warehouse operators",
    description:
      "Warehouse operators manage capacity, stock visibility, staging, and release windows inside the execution flow.",
    outcome: "Inventory visible and dispatch-ready",
    image: "/images/services/warehouse-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of an inventory team scanning organized agricultural stock in a modern Indian commodity warehouse",
    imagePosition: "center 41%",
    icon: FaWarehouse,
    accent: "#E98C50",
    visualMode: "geographic-map",
    responsibleActor: "Warehouse operator",
    responsibility: "Receives, stores, stages, and releases the cargo",
    handoffOutcome: "Inventory made visible and dispatch-ready",
    receivingActor: "Freight forwarder",
    supportingDetail: "Warehouse providers coordinate capacity and release windows while operators maintain stock and handoff visibility.",
  },
  {
    id: "freight",
    title: "Freight Forwarding",
    role: "Freight forwarders",
    description:
      "Freight forwarders coordinate customs, vessel planning, port documents, and shipment milestones through closing.",
    outcome: "Cargo cleared and moving to buyer",
    image: "/images/services/freight-trade-art-v2.webp",
    imageAlt:
      "Expressive ink-and-watercolor artwork of freight professionals coordinating container and vessel operations at an international terminal",
    imagePosition: "center 42%",
    icon: FaShip,
    accent: "#FFB162",
    visualMode: "geographic-map",
    responsibleActor: "Freight forwarder",
    responsibility: "Coordinates customs, port documents, vessel planning, and milestones",
    handoffOutcome: "Cleared cargo dispatched toward the buyer",
    receivingActor: "Buyer or destination partner",
    supportingDetail: "The world routes are illustrative corridors, not a fixed or exhaustive list of destinations available through the network.",
  },
] as const;

export const CHAPTER_NETWORK_CONFIG: Record<string, ChapterNetworkConfig> = {
  discovery: {
    chapterId: "discovery",
    camera: MAP_CAMERAS.indiaWide,
    activeNodeIds: ["north-buyer", "north-origin", "west-origin", "south-origin", "east-warehouse", "kerala-origin"],
    primaryLabelNodeIds: ["north-buyer", "west-origin", "south-origin", "east-warehouse"],
    secondaryNodeIds: ["west-docs", "central-procurement", "south-central-lab"],
    hotspots: [
      { nodeId: "north-buyer", radius: 26 },
      { nodeId: "west-origin", radius: 22 },
      { nodeId: "south-origin", radius: 22 },
      { nodeId: "east-warehouse", radius: 20 },
    ],
    connections: [
      { id: "disc-1", from: "north-buyer", to: "west-origin", curveOffset: -18, packetKind: "signal" },
      { id: "disc-2", from: "north-buyer", to: "north-origin", curveOffset: -10, packetKind: "signal" },
      { id: "disc-3", from: "north-buyer", to: "south-origin", curveOffset: 22, packetKind: "signal" },
      { id: "disc-4", from: "north-buyer", to: "east-warehouse", curveOffset: -18, packetKind: "signal" },
    ],
    activeRoles: ["buyer", "supplier", "associate", "sourcing"],
    obaolLayerNote: "Technology layer connecting buyers, commodity suppliers, and service Associates across India.",
  },
  sourcing: {
    chapterId: "sourcing",
    camera: MAP_CAMERAS.regionalSouth,
    activeNodeIds: ["kerala-sourcing", "kerala-origin", "kerala-operator", "kerala-lab-port"],
    primaryLabelNodeIds: ["kerala-origin", "kerala-sourcing", "kerala-lab-port"],
    secondaryNodeIds: ["south-packaging", "south-warehouse"],
    hotspots: [
      { nodeId: "kerala-sourcing", radius: 18 },
      { nodeId: "kerala-origin", radius: 20 },
    ],
    connections: [
      { id: "src-1", from: "kerala-origin", to: "kerala-sourcing", curveOffset: -9, packetKind: "route" },
      { id: "src-2", from: "kerala-operator", to: "kerala-origin", curveOffset: 7, packetKind: "route" },
      { id: "src-3", from: "kerala-sourcing", to: "kerala-lab-port", curveOffset: -10, packetKind: "route" },
    ],
    activeRoles: ["sourcing", "supplier", "operator", "buyer", "associate"],
    obaolLayerNote: "Illustrative regional zoom (e.g. Kerala & South India): sourcing Associates match specs while Operators verify readiness.",
  },
  documentation: {
    chapterId: "documentation",
    camera: MAP_CAMERAS.indiaWide,
    activeNodeIds: ["west-docs", "north-buyer", "west-origin", "south-warehouse"],
    primaryLabelNodeIds: ["west-docs", "north-buyer", "south-warehouse"],
    secondaryNodeIds: ["central-procurement", "west-port"],
    hotspots: [
      { nodeId: "west-docs", radius: 24 },
      { nodeId: "north-buyer", radius: 18 },
      { nodeId: "south-warehouse", radius: 18 },
    ],
    connections: [
      { id: "doc-1", from: "west-docs", to: "north-buyer", curveOffset: -20, packetKind: "document" },
      { id: "doc-2", from: "west-docs", to: "west-origin", curveOffset: -14, packetKind: "document" },
      { id: "doc-3", from: "west-docs", to: "south-warehouse", curveOffset: 16, packetKind: "document" },
    ],
    activeRoles: ["documentation", "buyer", "supplier", "associate"],
    obaolLayerNote: "Documentation specialists coordinate shared digital contracts and compliance workflows.",
  },
  procurement: {
    chapterId: "procurement",
    camera: MAP_CAMERAS.westCentral,
    activeNodeIds: ["central-procurement", "west-origin", "nw-operator", "central-transport"],
    primaryLabelNodeIds: ["west-origin", "central-procurement", "central-transport"],
    secondaryNodeIds: ["west-docs", "west-port"],
    hotspots: [
      { nodeId: "central-procurement", radius: 26 },
      { nodeId: "west-origin", radius: 22 },
    ],
    connections: [
      { id: "proc-1", from: "west-origin", to: "central-procurement", curveOffset: -12, packetKind: "route" },
      { id: "proc-2", from: "nw-operator", to: "central-procurement", curveOffset: 12, packetKind: "route" },
      { id: "proc-3", from: "central-procurement", to: "central-transport", curveOffset: -10, packetKind: "cargo" },
    ],
    activeRoles: ["procurement", "supplier", "operator", "associate"],
    obaolLayerNote: "Procurement partners coordinate stock lock alongside independent Field Operators.",
  },
  quality: {
    chapterId: "quality",
    camera: MAP_CAMERAS.southCentralLabs,
    activeNodeIds: ["south-central-lab", "kerala-lab-port", "south-origin", "west-origin"],
    primaryLabelNodeIds: ["west-origin", "south-central-lab", "kerala-lab-port"],
    secondaryNodeIds: ["central-procurement", "south-packaging"],
    hotspots: [
      { nodeId: "south-central-lab", radius: 24 },
      { nodeId: "kerala-lab-port", radius: 20 },
    ],
    connections: [
      { id: "qual-1", from: "west-origin", to: "south-central-lab", curveOffset: 16, packetKind: "sample" },
      { id: "qual-2", from: "south-origin", to: "south-central-lab", curveOffset: -12, packetKind: "sample" },
      { id: "qual-3", from: "south-origin", to: "kerala-lab-port", curveOffset: 18, packetKind: "sample" },
    ],
    activeRoles: ["lab", "operator", "supplier"],
    obaolLayerNote: "Independent laboratories test physical samples — third-party operated, not OBAOL-owned.",
  },
  packaging: {
    chapterId: "packaging",
    camera: MAP_CAMERAS.packagingFacilities,
    activeNodeIds: ["south-packaging", "south-central-lab", "south-warehouse", "kerala-lab-port"],
    primaryLabelNodeIds: ["south-central-lab", "south-packaging", "south-warehouse"],
    secondaryNodeIds: ["south-origin", "west-docs"],
    hotspots: [
      { nodeId: "south-packaging", radius: 24 },
      { nodeId: "south-warehouse", radius: 18 },
    ],
    connections: [
      { id: "pack-1", from: "south-central-lab", to: "south-packaging", curveOffset: -12, packetKind: "packaging" },
      { id: "pack-2", from: "kerala-lab-port", to: "south-packaging", curveOffset: 12, packetKind: "packaging" },
      { id: "pack-3", from: "south-packaging", to: "south-warehouse", curveOffset: -8, packetKind: "packaging" },
    ],
    activeRoles: ["packaging", "associate", "lab"],
    obaolLayerNote: "Independent packaging facilities grade, seal, and label verified lots for export movement.",
  },
  logistics: {
    chapterId: "logistics",
    camera: MAP_CAMERAS.indiaWide,
    activeNodeIds: ["central-transport", "east-port"],
    primaryLabelNodeIds: ["central-transport", "east-port"],
    secondaryNodeIds: [],
    hotspots: [
      { nodeId: "central-transport", radius: 24 },
      { nodeId: "east-port", radius: 20 },
    ],
    connections: [
      { id: "log-4", from: "central-transport", to: "east-port", curveOffset: 14, packetKind: "cargo" },
    ],
    activeRoles: ["transport", "associate", "operator"],
    obaolLayerNote: "Registered transport partners move cargo between facilities, warehouses, and port gateways.",
  },
  warehouse: {
    chapterId: "warehouse",
    camera: MAP_CAMERAS.storageCorridors,
    activeNodeIds: ["central-transport", "east-warehouse"],
    primaryLabelNodeIds: ["central-transport", "east-warehouse"],
    secondaryNodeIds: [],
    hotspots: [
      { nodeId: "east-warehouse", radius: 22 },
    ],
    connections: [
      { id: "wh-1", from: "central-transport", to: "east-warehouse", curveOffset: -16, packetKind: "cargo" },
    ],
    activeRoles: ["warehouse", "associate", "operator"],
    obaolLayerNote: "Independent warehouse providers coordinate storage capacity, staging, and dispatch windows.",
  },
  freight: {
    chapterId: "freight",
    camera: MAP_CAMERAS.world,
    activeNodeIds: [
      "world-india-hub",
      "world-gulf",
      "world-europe",
      "world-americas",
      "world-africa",
      "world-sea",
      "world-east-asia",
      "world-oceania",
    ],
    primaryLabelNodeIds: ["world-india-hub", "world-europe", "world-east-asia", "world-americas"],
    secondaryNodeIds: [],
    hotspots: [
      { nodeId: "world-india-hub", radius: 135 },
    ],
    connections: [
      { id: "fr-out-1", from: "world-india-hub", to: "world-gulf", curveOffset: -55, packetKind: "maritime-outbound" },
      { id: "fr-out-2", from: "world-gulf", to: "world-europe", curveOffset: -70, packetKind: "maritime-outbound" },
      { id: "fr-out-3", from: "world-europe", to: "world-americas", curveOffset: -85, packetKind: "maritime-outbound" },
      { id: "fr-out-4", from: "world-india-hub", to: "world-sea", curveOffset: 45, packetKind: "maritime-outbound" },
      { id: "fr-out-5", from: "world-sea", to: "world-east-asia", curveOffset: 50, packetKind: "maritime-outbound" },
      { id: "fr-in-1", from: "world-africa", to: "world-india-hub", curveOffset: 65, packetKind: "maritime-inbound" },
      { id: "fr-in-2", from: "world-oceania", to: "world-india-hub", curveOffset: 95, packetKind: "maritime-inbound" },
    ],
    activeRoles: ["freight", "warehouse", "documentation", "associate", "buyer"],
    obaolLayerNote: "Illustrative outbound export and inbound import connectivity coordinated via India-first freight partners.",
  },
};
