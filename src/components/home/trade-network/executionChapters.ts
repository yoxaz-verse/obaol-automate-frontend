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
    activeNodeIds: ["central-transport", "central-procurement", "south-packaging", "west-port", "west-docs", "east-port"],
    primaryLabelNodeIds: ["central-transport", "west-port", "east-port"],
    secondaryNodeIds: ["south-warehouse", "east-warehouse"],
    hotspots: [
      { nodeId: "central-transport", radius: 24 },
      { nodeId: "west-port", radius: 20 },
      { nodeId: "east-port", radius: 20 },
    ],
    connections: [
      { id: "log-1", from: "central-procurement", to: "west-port", curveOffset: -14, packetKind: "cargo" },
      { id: "log-2", from: "central-transport", to: "west-docs", curveOffset: -14, packetKind: "cargo" },
      { id: "log-3", from: "south-packaging", to: "south-warehouse", curveOffset: 12, packetKind: "cargo" },
      { id: "log-4", from: "central-transport", to: "east-port", curveOffset: 14, packetKind: "cargo" },
    ],
    activeRoles: ["transport", "associate", "operator"],
    obaolLayerNote: "Registered transport partners move cargo between facilities, warehouses, and port gateways.",
  },
  warehouse: {
    chapterId: "warehouse",
    camera: MAP_CAMERAS.storageCorridors,
    activeNodeIds: ["south-warehouse", "east-warehouse", "west-docs", "west-port"],
    primaryLabelNodeIds: ["south-warehouse", "east-warehouse", "west-port"],
    secondaryNodeIds: ["central-transport", "east-port"],
    hotspots: [
      { nodeId: "south-warehouse", radius: 24 },
      { nodeId: "east-warehouse", radius: 22 },
      { nodeId: "west-port", radius: 20 },
    ],
    connections: [
      { id: "wh-1", from: "central-transport", to: "east-warehouse", curveOffset: -16, packetKind: "cargo" },
      { id: "wh-2", from: "south-warehouse", to: "east-port", curveOffset: 12, packetKind: "cargo" },
      { id: "wh-3", from: "west-docs", to: "west-port", curveOffset: -12, packetKind: "cargo" },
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
    primaryLabelNodeIds: ["world-india-hub", "world-gulf", "world-europe", "world-east-asia"],
    secondaryNodeIds: [],
    hotspots: [
      { nodeId: "world-india-hub", radius: 135 },
    ],
    connections: [
      { id: "fr-out-1", from: "world-india-hub", to: "world-gulf", curveOffset: -55, packetKind: "maritime-outbound" },
      { id: "fr-out-2", from: "world-gulf", to: "world-europe", curveOffset: -70, packetKind: "maritime-outbound" },
      { id: "fr-out-3", from: "world-india-hub", to: "world-americas", curveOffset: -240, packetKind: "maritime-outbound" },
      { id: "fr-out-4", from: "world-india-hub", to: "world-sea", curveOffset: 45, packetKind: "maritime-outbound" },
      { id: "fr-out-5", from: "world-sea", to: "world-east-asia", curveOffset: 50, packetKind: "maritime-outbound" },
      { id: "fr-in-1", from: "world-africa", to: "world-india-hub", curveOffset: 55, packetKind: "maritime-inbound" },
      { id: "fr-in-2", from: "world-oceania", to: "world-sea", curveOffset: -65, packetKind: "maritime-inbound" },
      { id: "fr-in-3", from: "world-sea", to: "world-india-hub", curveOffset: -40, packetKind: "maritime-inbound" },
    ],
    activeRoles: ["freight", "warehouse", "documentation", "associate", "buyer"],
    obaolLayerNote: "Illustrative outbound export and inbound import connectivity coordinated via India-first freight partners.",
  },
};
