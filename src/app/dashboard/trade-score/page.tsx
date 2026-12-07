"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Accordion, AccordionItem, Button, Card, CardBody, Chip, Input, Progress, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { getData, postData, putData } from "@/core/api/apiHandler";
import { formatEntitlement, formatTierRange, TradeScoreAdminGuide } from "@/features/trade-score/adminGuide";
import { showToastMessage } from "@/utils/utils";

function ScoringGuide({ guide, hasDraft }: { guide?: TradeScoreAdminGuide; hasDraft: boolean }) {
  if (!guide) return null;
  const standard = guide.tiers.find((tier) => tier.key === "STANDARD");
  return <Accordion variant="bordered" className="px-0" aria-label="Trade Score explanation">
    <AccordionItem key="trade-score-guide" aria-label="How the Trade Score works" title="How the Trade Score works" subtitle="See every parameter, exact calculation rule, and Standard access">
      <div className="space-y-5 pb-4">
        {hasDraft && <div className="rounded-xl border border-warning-300 bg-warning-50 p-4 text-sm text-warning-800">These explanations use the draft values shown on this page. Existing company scores still use the published algorithm until Publish &amp; rebuild succeeds.</div>}
        <div className="rounded-xl bg-default-100 p-4 text-sm">
          <p>{guide.general.summary}</p><p className="mt-2 text-default-500">{guide.general.adjustment}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip size="sm" variant="flat">Activity window: {guide.rules.activityWindowDays} days</Chip>
            <Chip size="sm" variant="flat">Rate benchmark: {guide.rules.rateBenchmarkWindowDays} days</Chip>
            <Chip size="sm" variant="flat">Maximum rate deviation: {guide.rules.rateGoodDeviationPercent}%</Chip>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">{guide.components.map((component) => <Card key={component.key} className="border border-default-200 shadow-none"><CardBody className="gap-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold">{component.label}</h3><p className="text-sm text-default-500">{component.summary}</p></div><Chip size="sm" variant="flat">{component.weight}% weight{component.enabled ? "" : " · Disabled"}</Chip></div>
          <div><p className="text-xs font-bold text-default-400">Parameters</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{component.parameters.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div><p className="text-xs font-bold text-default-400">Exact rule</p><p className="mt-1 text-sm">{component.calculation}</p></div>
          {!!component.caps.length && <div><p className="text-xs font-bold text-default-400">Caps</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{component.caps.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          {!!component.specialCases.length && <div><p className="text-xs font-bold text-default-400">Fallbacks and special cases</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{component.specialCases.map((item) => <li key={item}>{item}</li>)}</ul></div>}
        </CardBody></Card>)}</div>
        {standard && <div className="rounded-xl border border-primary-200 bg-primary-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">Standard access</h3><p className="text-sm text-default-500">Score range {formatTierRange(standard)}</p></div><Chip color="primary" variant="flat">STANDARD</Chip></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(standard.entitlements).map(([key, value]) => { const item = formatEntitlement(key, value); return <div key={key} className="rounded-lg bg-background p-3"><p className="text-xs text-default-500">{item.label}</p><p className="font-bold">{item.value}</p></div>; })}</div>
        </div>}
      </div>
    </AccordionItem>
  </Accordion>;
}

export default function TradeScoreAdminPage() {
  const client = useQueryClient();
  const [search, setSearch] = useState(""); const [amount, setAmount] = useState(""); const [reason, setReason] = useState(""); const [companyId, setCompanyId] = useState("");
  const overview = useQuery({ queryKey: ["trade-score-admin"], queryFn: async () => (await getData("/trade-score/admin/overview", { limit: 500 })).data.data });
  const active = overview.data?.configs?.find((x: any) => x.status === "PUBLISHED"); const draft = overview.data?.configs?.find((x: any) => x.status === "DRAFT");
  const [weights, setWeights] = useState<Record<string, string>>({});
  const rows = useMemo(() => (overview.data?.snapshots || []).filter((x: any) => String(x.companyId?.name || "").toLowerCase().includes(search.toLowerCase())), [overview.data, search]);
  const refresh = () => client.invalidateQueries({ queryKey: ["trade-score-admin"] });
  const rebuild = useMutation({ mutationFn: () => postData("/trade-score/admin/rebuild", {}), onSuccess: (r) => { refresh(); showToastMessage({ type: "success", message: `Recalculated ${r.data.data.recalculatedCompanies} companies.` }); } });
  const save = useMutation({ mutationFn: () => { const base = draft || active; return putData("/trade-score/admin/config/draft", { components: base.components.map((x: any) => ({ ...x, weight: Number(weights[x.key] ?? x.weight) })), tiers: base.tiers, rules: base.rules }); }, onSuccess: () => { refresh(); showToastMessage({ type: "success", message: "Trade Score draft saved." }); } });
  const publish = useMutation({ mutationFn: () => postData("/trade-score/admin/config/publish", {}), onSuccess: () => { refresh(); showToastMessage({ type: "success", message: "Trade Score algorithm published." }); } });
  const adjust = useMutation({ mutationFn: () => postData(`/trade-score/admin/companies/${companyId}/adjustments`, { amount: Number(amount), reason }), onSuccess: () => { setAmount(""); setReason(""); refresh(); showToastMessage({ type: "success", message: "Audited adjustment applied." }); } });
  const config = draft || active;

  return <div className="space-y-6 p-4 md:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-black">Trade Score</h1><p className="text-default-500">Configure the algorithm, audit company scores, and control trading eligibility.</p></div><Button color="primary" isLoading={rebuild.isPending} onPress={() => rebuild.mutate()}>Recalculate all</Button></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{(overview.data?.distribution || []).map((x: any) => <Card key={x._id}><CardBody><p className="text-xs font-bold text-default-500">{x._id}</p><p className="text-3xl font-black">{x.count}</p></CardBody></Card>)}</div>
    {config && <Card><CardBody className="gap-4">
      <div className="flex items-center justify-between"><div><h2 className="text-xl font-black">Algorithm v{config.version}</h2><Chip size="sm" color={config.status === "DRAFT" ? "warning" : "success"}>{config.status}</Chip></div><div className="flex gap-2"><Button variant="flat" isLoading={save.isPending} onPress={() => save.mutate()}>Save draft</Button>{draft && <Button color="warning" isLoading={publish.isPending} onPress={() => publish.mutate()}>Publish &amp; rebuild</Button>}</div></div>
      <ScoringGuide guide={overview.data?.scoringGuide} hasDraft={Boolean(draft)} />
      <div className="grid gap-3 md:grid-cols-5">{config.components.map((x: any) => <Input key={x.key} type="number" label={x.label} description="Weight %" value={weights[x.key] ?? String(x.weight)} onValueChange={(value) => setWeights((old) => ({ ...old, [x.key]: value }))} />)}</div>
      <div className="grid gap-3 md:grid-cols-4">{config.tiers.map((tier: any) => <div key={tier.key} className="rounded-xl bg-default-100 p-4"><b>{tier.label}</b><p className="text-sm text-default-500">Starts at {tier.minScore}</p></div>)}</div>
    </CardBody></Card>}
    <Card><CardBody className="gap-4"><h2 className="text-xl font-black">Audited adjustment</h2><div className="grid gap-3 md:grid-cols-3"><Input label="Company ID" value={companyId} onValueChange={setCompanyId}/><Input type="number" label="Points (+/-)" value={amount} onValueChange={setAmount}/><Input label="Mandatory reason" value={reason} onValueChange={setReason}/></div><Button className="self-start" color="primary" isDisabled={!companyId || !amount || reason.trim().length < 5} isLoading={adjust.isPending} onPress={() => adjust.mutate()}>Apply adjustment</Button></CardBody></Card>
    <Card><CardBody className="gap-4"><Input label="Search companies" value={search} onValueChange={setSearch}/><Table aria-label="Company Trade Scores"><TableHeader><TableColumn>Company</TableColumn><TableColumn>Score</TableColumn><TableColumn>Tier</TableColumn><TableColumn>Calculated</TableColumn></TableHeader><TableBody emptyContent="No calculated Trade Scores.">{rows.map((row: any) => <TableRow key={row._id}><TableCell><b>{row.companyId?.name || "Unknown"}</b><p className="text-xs text-default-400">{row.companyId?._id}</p></TableCell><TableCell><div className="w-40"><div className="flex justify-between text-xs"><b>{row.score}</b><span>/1000</span></div><Progress size="sm" value={row.score} maxValue={1000}/></div></TableCell><TableCell><Chip size="sm">{row.tierLabel}</Chip></TableCell><TableCell>{new Date(row.calculatedAt).toLocaleString()}</TableCell></TableRow>)}</TableBody></Table></CardBody></Card>
  </div>;
}
