export type TradeScoreEntitlements = Record<string, boolean | number>;

export type TradeScoreTierGuide = { key: string; label: string; minScore: number; maxScore: number | null; entitlements: TradeScoreEntitlements };
export type TradeScoreComponentGuide = { key: string; label: string; weight: number; enabled: boolean; summary: string; calculation: string; parameters: string[]; caps: string[]; specialCases: string[] };
export type TradeScoreAdminGuide = {
  algorithmVersion: number;
  configStatus: string;
  general: { summary: string; adjustment: string };
  rules: { activityWindowDays: number; rateBenchmarkWindowDays: number; rateGoodDeviationPercent: number };
  components: TradeScoreComponentGuide[];
  tiers: TradeScoreTierGuide[];
};

export const formatTierRange = (tier: Pick<TradeScoreTierGuide, "minScore" | "maxScore">) => tier.maxScore == null ? `${tier.minScore}+` : `${tier.minScore}–${tier.maxScore}`;

const entitlementLabels: Record<string, string> = {
  "selling.publish": "Publish selling rates",
  "selling.live_listing_limit": "Live listings",
  "selling.rate_deviation_percent": "Rate flexibility",
  "trading.concurrent_deal_limit": "Concurrent deals",
  "payments.custom_terms": "Custom payment terms",
};

export function formatEntitlement(key: string, value: boolean | number) {
  const label = entitlementLabels[key] || key;
  if (typeof value === "boolean") return { label, value: value ? "Unlocked" : "Locked" };
  if (value === -1) return { label, value: "Unlimited" };
  if (key.endsWith("_percent")) return { label, value: `${value}%` };
  return { label, value: String(value) };
}
