import { projectIndiaGeo, type MapCamera, type ParticipantCategory, type ParticipationModel } from "@/components/home/trade-network/indiaGeoData";

export type TradeNode = {
  id: string;
  label: string;
  regionLabel: string;
  category: ParticipantCategory;
  participationModel: ParticipationModel;
  lat: number;
  lng: number;
  x: number;
  y: number;
  scope: "india" | "regional" | "world";
  labelOffset?: { dx: number; dy: number; anchor?: "start" | "middle" | "end" };
};

export const MAP_CAMERAS = {
  indiaWide: {
    x: 1528,
    y: 298,
    width: 375,
    height: 248,
    mode: "india",
    markerScale: 1,
    contextTag: "India Trade Ecosystem · National View",
  },
  regionalSouth: {
    x: 1608,
    y: 454,
    width: 148,
    height: 98,
    mode: "regional",
    markerScale: 0.45,
    contextTag: "Illustrative Regional Zoom · e.g. Southern India",
  },
  westCentral: {
    x: 1564,
    y: 356,
    width: 240,
    height: 158,
    mode: "regional",
    markerScale: 0.72,
    contextTag: "Regional Supply & Facility Coordination",
  },
  southCentralLabs: {
    x: 1584,
    y: 392,
    width: 215,
    height: 142,
    mode: "regional",
    markerScale: 0.66,
    contextTag: "Independent Laboratory Verification View",
  },
  packagingFacilities: {
    x: 1584,
    y: 398,
    width: 215,
    height: 142,
    mode: "regional",
    markerScale: 0.66,
    contextTag: "Packaging Facilities & Lot Preparation",
  },
  storageCorridors: {
    x: 1546,
    y: 342,
    width: 315,
    height: 208,
    mode: "india",
    markerScale: 0.88,
    contextTag: "Storage & Port Staging Facilities",
  },
  world: {
    x: 10,
    y: 25,
    width: 2370,
    height: 980,
    mode: "world",
    markerScale: 5.4,
    contextTag: "Illustrative Global Import & Export Corridors",
  },
} as const satisfies Record<string, MapCamera>;

type NodeSeed = Omit<TradeNode, "x" | "y">;

const NODE_SEEDS: readonly NodeSeed[] = [
  { id: "north-buyer", label: "Buyer Demand", regionLabel: "North Hub", category: "buyer", participationModel: "Associate Entity", lat: 28.61, lng: 77.21, scope: "india", labelOffset: { dx: 10, dy: -4, anchor: "start" } },
  { id: "north-origin", label: "Origin Supply", regionLabel: "Northern Belt", category: "sourcing", participationModel: "Associate Entity", lat: 29.85, lng: 76.8, scope: "india", labelOffset: { dx: -10, dy: -6, anchor: "end" } },
  { id: "nw-operator", label: "Field Check", regionLabel: "Field Operator", category: "operator", participationModel: "Field Operator", lat: 26.8, lng: 75.5, scope: "india", labelOffset: { dx: -10, dy: 4, anchor: "end" } },
  { id: "west-origin", label: "Supplier Hub", regionLabel: "Western Origin", category: "supplier", participationModel: "Associate Entity", lat: 23.8, lng: 72.3, scope: "india", labelOffset: { dx: -10, dy: -4, anchor: "end" } },
  { id: "west-port", label: "West Port", regionLabel: "Port Gateway", category: "freight", participationModel: "Associate Entity", lat: 22.6, lng: 69.8, scope: "india", labelOffset: { dx: -10, dy: 6, anchor: "end" } },
  { id: "central-procurement", label: "Procurement", regionLabel: "Central Hub", category: "procurement", participationModel: "Associate Entity", lat: 22.7, lng: 75.9, scope: "india", labelOffset: { dx: 10, dy: -4, anchor: "start" } },
  { id: "central-transport", label: "Inland Fleet", regionLabel: "Transit Hub", category: "transport", participationModel: "Associate Entity", lat: 21.15, lng: 79.1, scope: "india", labelOffset: { dx: -14, dy: -9, anchor: "end" } },
  { id: "east-warehouse", label: "Storage Hub", regionLabel: "Eastern Hub", category: "warehouse", participationModel: "Associate Entity", lat: 22.57, lng: 88.36, scope: "india", labelOffset: { dx: 10, dy: 4, anchor: "start" } },
  { id: "west-docs", label: "Trade Docs", regionLabel: "West Coast Desk", category: "documentation", participationModel: "Associate Entity", lat: 19.07, lng: 72.88, scope: "india", labelOffset: { dx: -10, dy: 4, anchor: "end" } },
  { id: "south-central-lab", label: "Quality Lab", regionLabel: "Independent Lab", category: "lab", participationModel: "Independent Facility", lat: 17.39, lng: 78.49, scope: "india", labelOffset: { dx: 10, dy: -6, anchor: "start" } },
  { id: "south-origin", label: "Origin Supply", regionLabel: "Southern Belt", category: "supplier", participationModel: "Associate Entity", lat: 16.3, lng: 80.4, scope: "india", labelOffset: { dx: 10, dy: 10, anchor: "start" } },
  { id: "east-port", label: "East Port", regionLabel: "Port Gateway", category: "freight", participationModel: "Associate Entity", lat: 17.69, lng: 83.22, scope: "india", labelOffset: { dx: 14, dy: 10, anchor: "start" } },
  { id: "south-packaging", label: "Packaging Unit", regionLabel: "Export Packing", category: "packaging", participationModel: "Associate Entity", lat: 12.97, lng: 77.59, scope: "india", labelOffset: { dx: -10, dy: -4, anchor: "end" } },
  { id: "south-warehouse", label: "Warehouse & CFS", regionLabel: "Southern Port", category: "warehouse", participationModel: "Associate Entity", lat: 13.08, lng: 80.27, scope: "india", labelOffset: { dx: 10, dy: 4, anchor: "start" } },
  { id: "kerala-sourcing", label: "Sourcing Partner", regionLabel: "e.g. North Kerala", category: "sourcing", participationModel: "Associate Entity", lat: 11.4, lng: 75.8, scope: "regional", labelOffset: { dx: -8, dy: -4, anchor: "end" } },
  { id: "kerala-origin", label: "Example Origin", regionLabel: "e.g. Spices Belt", category: "supplier", participationModel: "Associate Entity", lat: 10.1, lng: 76.7, scope: "regional", labelOffset: { dx: 8, dy: -4, anchor: "start" } },
  { id: "kerala-operator", label: "Field Operator", regionLabel: "Origin Readiness", category: "operator", participationModel: "Field Operator", lat: 10.7, lng: 76.3, scope: "regional", labelOffset: { dx: -8, dy: 4, anchor: "end" } },
  { id: "kerala-lab-port", label: "Lab & Port", regionLabel: "e.g. Coast Hub", category: "lab", participationModel: "Independent Facility", lat: 9.4, lng: 76.3, scope: "regional", labelOffset: { dx: 8, dy: 6, anchor: "start" } },
  { id: "world-india-hub", label: "India Ports", regionLabel: "Execution Hub", category: "freight", participationModel: "Associate Entity", lat: 18.8, lng: 73.1, scope: "world", labelOffset: { dx: 0, dy: -11, anchor: "middle" } },
  { id: "world-gulf", label: "Middle East", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: 25.2, lng: 55.3, scope: "world", labelOffset: { dx: -8, dy: -9, anchor: "end" } },
  { id: "world-europe", label: "Europe", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: 51.0, lng: 4.5, scope: "world", labelOffset: { dx: 0, dy: -11, anchor: "middle" } },
  { id: "world-americas", label: "North America", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: 39.5, lng: -74.5, scope: "world", labelOffset: { dx: 0, dy: -11, anchor: "middle" } },
  { id: "world-africa", label: "East Africa", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: -4.0, lng: 39.7, scope: "world", labelOffset: { dx: -8, dy: 12, anchor: "end" } },
  { id: "world-sea", label: "Southeast Asia", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: 1.5, lng: 103.8, scope: "world", labelOffset: { dx: 0, dy: 14, anchor: "middle" } },
  { id: "world-east-asia", label: "East Asia", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: 31.2, lng: 121.5, scope: "world", labelOffset: { dx: -8, dy: -10, anchor: "end" } },
  { id: "world-oceania", label: "Oceania", regionLabel: "", category: "maritime", participationModel: "Illustrative Corridor", lat: -33.8, lng: 151.2, scope: "world", labelOffset: { dx: -8, dy: 13, anchor: "end" } },
];

export const TRADE_NODES: readonly TradeNode[] = NODE_SEEDS.map((seed) => {
  const projected = projectIndiaGeo(seed.lat, seed.lng);
  return { ...seed, x: projected.x, y: projected.y };
});

export const TRADE_NODES_BY_ID: Record<string, TradeNode> = Object.fromEntries(
  TRADE_NODES.map((node) => [node.id, node]),
);
