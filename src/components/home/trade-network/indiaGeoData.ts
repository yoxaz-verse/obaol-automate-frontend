export type MapDot = {
  id: string;
  x: number;
  y: number;
  isIsland?: boolean;
  isIndia?: boolean;
};

export type ParticipantCategory =
  | "buyer"
  | "supplier"
  | "operator"
  | "associate"
  | "sourcing"
  | "procurement"
  | "documentation"
  | "lab"
  | "packaging"
  | "transport"
  | "warehouse"
  | "freight"
  | "maritime";

export type ParticipationModel =
  | "Associate Entity"
  | "Field Operator"
  | "Independent Facility"
  | "Illustrative Corridor";

export type MapCamera = {
  x: number;
  y: number;
  width: number;
  height: number;
  mode: "india" | "regional" | "world";
  markerScale: number;
  contextTag: string;
};

export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1050;

const LNG_MIN = -170;
const LNG_SPAN = 355;
const LAT_MAX = 80;
const PX_PER_DEG_LNG = WORLD_WIDTH / LNG_SPAN;
const PX_PER_DEG_LAT = PX_PER_DEG_LNG / 0.927;

export function projectIndiaGeo(lat: number, lng: number): { x: number; y: number } {
  return {
    x: Number(((lng - LNG_MIN) * PX_PER_DEG_LNG).toFixed(1)),
    y: Number(((LAT_MAX - lat) * PX_PER_DEG_LAT).toFixed(1)),
  };
}

// High-precision India mainland boundary (clockwise from northern crown)
const INDIA_MAINLAND_GEO: ReadonlyArray<readonly [number, number]> = [
  [37.0, 74.7], [36.4, 75.8], [35.6, 77.2], [35.4, 78.9], [34.5, 79.4],
  [33.1, 79.4], [32.3, 78.6], [31.5, 78.9], [30.9, 79.8], [30.1, 80.9],
  [29.4, 80.3], [28.7, 80.1], [27.9, 81.5], [27.4, 83.4], [27.3, 85.4],
  [26.7, 88.0], [27.2, 88.1], [28.1, 88.2], [28.1, 88.9], [27.1, 88.9],
  [26.8, 89.8], [26.9, 91.5], [27.8, 91.7], [28.0, 93.4], [29.2, 95.3],
  [28.2, 97.4], [27.2, 96.4], [26.6, 95.3], [25.6, 94.8], [24.2, 94.3],
  [23.7, 93.3], [22.0, 93.1], [22.0, 92.6], [23.8, 92.2], [24.3, 91.6],
  [23.0, 91.1], [24.3, 92.2], [25.1, 92.4], [25.2, 89.9], [26.1, 89.8],
  [26.3, 88.3], [25.2, 87.8], [24.2, 88.6], [22.8, 88.9], [21.6, 89.1],
  [21.6, 88.1], [21.6, 87.2], [20.7, 87.0], [19.8, 86.2], [19.1, 84.8],
  [17.7, 83.3], [16.3, 81.2], [15.5, 80.3], [13.7, 80.3], [12.0, 79.9],
  [10.3, 79.9], [9.2, 79.3], [8.8, 78.2], [8.1, 77.5], [8.5, 76.9],
  [9.9, 76.2], [11.3, 75.8], [12.9, 74.8], [14.8, 74.1], [16.9, 73.3],
  [19.0, 72.8], [20.4, 72.8], [21.6, 72.6], [22.1, 72.2], [21.5, 72.0],
  [20.7, 70.9], [21.6, 69.6], [22.4, 68.9], [22.8, 70.1], [23.1, 68.9],
  [23.8, 68.2], [24.3, 68.8], [24.4, 70.9], [25.4, 70.5], [26.9, 69.5],
  [27.9, 70.3], [29.1, 72.7], [30.2, 73.9], [31.2, 74.5], [32.3, 74.6],
  [32.9, 74.0], [34.1, 73.7], [34.8, 74.2], [35.8, 73.8], [36.8, 74.2],
];

// Simplified world continent polygons
const WORLD_CONTINENTS_GEO: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[70, -165], [71, -155], [69, -135], [70, -115], [68, -95], [62, -78], [55, -78], [52, -56], [46, -60], [41, -70], [35, -75], [25, -80], [30, -85], [29, -95], [21, -97], [21, -87], [15, -83], [9, -79], [8, -78], [14, -92], [19, -104], [24, -110], [32, -117], [40, -124], [49, -125], [58, -137], [61, -150], [56, -162], [63, -166]],
  [[83, -35], [81, -18], [74, -20], [69, -25], [60, -44], [67, -53], [76, -68], [81, -55]],
  [[11, -75], [12, -70], [10, -62], [6, -53], [0, -49], [-5, -35], [-15, -39], [-23, -42], [-34, -53], [-42, -65], [-54, -68], [-55, -71], [-45, -75], [-33, -72], [-18, -71], [-5, -81], [4, -77]],
  [[36, -9], [43, -9], [43, -2], [48, -4], [51, 2], [54, 9], [57, 8], [61, 5], [69, 16], [71, 27], [69, 32], [65, 40], [60, 30], [55, 21], [54, 14], [48, 17], [45, 14], [40, 18], [38, 15], [44, 9], [43, 4], [39, 0], [36, -5]],
  [[50, -5], [54, -3], [58, -5], [58, -2], [52, 1], [51, -1]],
  [[35, -6], [37, 10], [32, 15], [31, 32], [20, 38], [12, 44], [11, 51], [2, 45], [-10, 40], [-25, 35], [-34, 20], [-22, 14], [-6, 12], [4, 9], [5, -4], [10, -15], [20, -17], [30, -10]],
  [[-12, 49], [-18, 50], [-25, 47], [-24, 44], [-16, 45]],
  [[41, 29], [42, 41], [46, 48], [55, 60], [67, 68], [72, 85], [73, 115], [70, 145], [66, 175], [60, 164], [52, 141], [42, 131], [36, 129], [35, 126], [39, 122], [32, 121], [23, 116], [20, 106], [12, 109], [8, 105], [12, 100], [2, 103], [6, 98], [16, 96], [21, 92], [26, 90], [28, 85], [30, 80], [36, 75], [34, 71], [25, 66], [25, 57], [29, 49], [22, 59], [13, 45], [18, 41], [29, 34], [36, 36]],
  [[31, 130], [35, 137], [39, 141], [44, 145], [43, 140], [37, 137], [34, 131]],
  [[5, 95], [-5, 105], [-8, 114], [-6, 105]],
  [[6, 117], [1, 118], [-3, 114], [1, 109]],
  [[18, 120], [14, 122], [8, 125], [10, 122]],
  [[-12, 131], [-12, 136], [-15, 136], [-12, 142], [-20, 149], [-28, 153], [-37, 150], [-38, 141], [-34, 135], [-32, 126], [-34, 115], [-22, 114], [-15, 124]],
  [[-35, 174], [-41, 175], [-46, 168], [-42, 171]],
];

const PROJECTED_MAINLAND = INDIA_MAINLAND_GEO.map(([lat, lng]) => projectIndiaGeo(lat, lng));
const PROJECTED_WORLD_POLYS = WORLD_CONTINENTS_GEO.map((poly) => poly.map(([lat, lng]) => projectIndiaGeo(lat, lng)));

export const INDIA_OUTLINE_PATH =
  PROJECTED_MAINLAND.map((pt, index) => `${index === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ") + " Z";

export const WORLD_OUTLINE_PATHS: readonly string[] = PROJECTED_WORLD_POLYS.map(
  (poly) => poly.map((pt, index) => `${index === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ") + " Z",
);

function isPointInPolygon(x: number, y: number, polygon: ReadonlyArray<{ x: number; y: number }>): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

const ISLAND_COORDS: ReadonlyArray<readonly [number, number]> = [
  [11.1, 72.7], [10.6, 72.6], [10.1, 72.8], [9.3, 73.0],
  [13.3, 92.9], [12.7, 92.8], [12.1, 92.7], [11.6, 92.7],
  [10.7, 92.5], [9.2, 92.8], [8.0, 93.4], [7.0, 93.8],
];

function buildIndiaDotMatrix(step = 3.6): readonly MapDot[] {
  const dots: MapDot[] = [];
  let row = 0;
  for (let y = 308; y <= 538; y += step) {
    const xShift = row % 2 === 1 ? step * 0.5 : 0;
    for (let x = 1605 + xShift; x <= 1814; x += step) {
      if (isPointInPolygon(x, y, PROJECTED_MAINLAND)) {
        dots.push({
          id: `in-${Math.round(x * 10)}-${Math.round(y * 10)}`,
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          isIndia: true,
        });
      }
    }
    row += 1;
  }
  ISLAND_COORDS.forEach(([lat, lng], index) => {
    const pt = projectIndiaGeo(lat, lng);
    dots.push({ id: `in-isl-${index}`, x: pt.x, y: pt.y, isIsland: true, isIndia: true });
  });
  return dots;
}

function buildWorldDotMatrix(step = 24): readonly MapDot[] {
  const dots: MapDot[] = [];
  let row = 0;
  for (let y = 20; y <= WORLD_HEIGHT - 20; y += step) {
    const xShift = row % 2 === 1 ? step * 0.5 : 0;
    for (let x = 20 + xShift; x <= WORLD_WIDTH - 20; x += step) {
      const inIndia = isPointInPolygon(x, y, PROJECTED_MAINLAND);
      const inWorld = inIndia || PROJECTED_WORLD_POLYS.some((poly) => isPointInPolygon(x, y, poly));
      if (inWorld) {
        dots.push({
          id: `wd-${Math.round(x)}-${Math.round(y)}`,
          x: Number(x.toFixed(1)),
          y: Number(y.toFixed(1)),
          isIndia: inIndia,
        });
      }
    }
    row += 1;
  }
  return dots;
}

export const INDIA_DOTS: readonly MapDot[] = buildIndiaDotMatrix(3.6);
export const WORLD_DOTS: readonly MapDot[] = buildWorldDotMatrix(24);
