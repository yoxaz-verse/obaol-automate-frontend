"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardBody, Chip, Progress, Skeleton } from "@nextui-org/react";
import { LuGauge } from "react-icons/lu";
import { getData } from "@/core/api/apiHandler";

const labels: Record<string, string> = {
  "selling.publish": "Publish selling rates", "selling.live_listing_limit": "Live listing limit",
  "selling.rate_deviation_percent": "Rate flexibility", "trading.concurrent_deal_limit": "Concurrent deals",
  "payments.custom_terms": "Custom payment terms",
};

export default function TradeScoreCard({ companyId, publicView = false, compact = false }: { companyId?: string; publicView?: boolean; compact?: boolean }) {
  const url = publicView && companyId ? `/trade-score/public/${companyId}` : "/trade-score/me";
  const query = useQuery({ queryKey: ["trade-score", url, publicView ? undefined : companyId], queryFn: async () => (await getData(url)).data.data, enabled: publicView ? Boolean(companyId) : true, staleTime: 60000 });
  if (query.isLoading) return <Card><CardBody><Skeleton className={`${compact ? "h-12" : "h-36"} rounded-xl`} /></CardBody></Card>;
  if (!query.data || query.isError) {
    return compact ? <div className="rounded-2xl border db-border-subtle db-panel p-4">
      <h2 className="font-bold">Trade Score</h2>
      <p className="mt-1 text-sm text-default-500">Score unavailable.</p>
    </div> : null;
  }
  const score = Number(query.data.score || 0), breakdown = query.data.breakdown || [], entitlements = query.data.entitlements || {};
  if (compact) {
    const { tierStanding, tierLabel, tierKey } = query.data;
    const nextTier = tierStanding?.nextTier;
    const highestTier = Boolean(tierStanding && !nextTier);
    return (
      <section aria-label="Trade Score" className="rounded-2xl border border-obaol-500/30 bg-gradient-to-br from-obaol-500/10 to-transparent db-panel p-4">
        <h2 className="flex items-center gap-2 font-bold">
          <LuGauge aria-hidden className="text-obaol-600 dark:text-obaol-300" size={20} />
          Trade Score
        </h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black tabular-nums">{score.toLocaleString()}</span>
            <span className="text-sm text-default-600">/ 1,000</span>
          </p>
          <Chip size="sm" color={highestTier ? "success" : "warning"} variant="flat" className="font-semibold">
            {tierLabel || tierKey}
          </Chip>
        </div>
        <Progress aria-label="Trade score out of 1,000" value={score} maxValue={1000} className="mt-3" size="sm" color={highestTier ? "success" : "warning"} />
        {tierStanding && (
          <p className="mt-3 text-sm text-default-600">
            {highestTier ? "You’re in the highest tier." : `${tierStanding.minScore.toLocaleString()}–${tierStanding.maxScore.toLocaleString()} points in this tier.`}
            {nextTier && (
              <span className="mt-1 block font-semibold text-foreground">
                {(nextTier.minScore - score).toLocaleString()} points to {nextTier.label}
              </span>
            )}
          </p>
        )}
      </section>
    );
  }
  return <Card className="border border-primary-200 shadow-sm"><CardBody className="gap-5 p-5 md:p-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-widest text-primary">OBAOL Trade Score</p><div className="mt-1 flex items-baseline gap-2"><span className="text-4xl font-black">{score}</span><span className="text-default-400">/ 1000</span></div></div><Chip color={score >= 750 ? "success" : score >= 500 ? "primary" : score >= 250 ? "warning" : "danger"} variant="flat">{query.data.tierLabel || query.data.tierKey}</Chip></div>
    <Progress aria-label="Trade score" value={score} maxValue={1000} color={score >= 500 ? "success" : "warning"} />
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">{breakdown.map((item: any) => <div key={item.key} className="rounded-xl bg-default-100 p-3"><div className="flex justify-between gap-2 text-xs font-bold"><span>{item.label}</span><span>{Math.round(Number(item.points || 0) / 10)}</span></div><Progress className="mt-2" size="sm" value={Number(item.rawScore || 0)} /><p className="mt-2 text-[11px] text-default-500">{item.guidance}</p><div className="mt-2 space-y-0.5 text-[10px] text-default-400">{Object.entries(item.metrics || {}).map(([key, value]) => <p key={key}>{key.replace(/([A-Z])/g, " $1")}: {String(value)}</p>)}</div></div>)}</div>
    <div><p className="mb-2 text-xs font-black tracking-wider text-default-500">Current trading access</p><div className="flex flex-wrap gap-2">{Object.entries(entitlements).map(([key, value]) => <Chip key={key} size="sm" variant="bordered">{labels[key] || key}: {typeof value === "boolean" ? (value ? "Unlocked" : "Locked") : Number(value) < 0 ? "Unlimited" : key.includes("percent") ? `${value}%` : String(value)}</Chip>)}</div></div>
    <p className="text-[11px] text-default-400">Algorithm v{query.data.algorithmVersion} · calculated {new Date(query.data.calculatedAt).toLocaleString()}</p>
  </CardBody></Card>;
}
