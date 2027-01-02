"use client";
import { Suspense, useContext, useState } from "react";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { Button, Card, CardBody, Chip, Input, Tab, Tabs, Textarea } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import AuthContext from "@/context/AuthContext";
import { deleteData, postData, putData } from "@/core/api/apiHandler";
import { packagingRoutes } from "@/core/api/apiRoutes";
import { usePackagingRequirements } from "@/core/data/usePackagingRequirements";
import { partnerDirectoryHref } from "@/utils/partnersDirectory";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";

const message=(e:any)=>e?.response?.data?.message||"Unable to complete the request.";
const sealedBidPrivacyNotice="Provider identities and prices unlock after closing";
export default function PackagingServicesPage() {
  return <Suspense fallback={<LoadingState title="Loading Packaging Services" />}>
    <PackagingServices />
  </Suspense>;
}

function PackagingServices() {
  const search = useSearchParams();
  if (search.get("view") === "directory") redirect(partnerDirectoryHref("packaging"));
  return <PackagingDirectoryOperations />;
}

function PackagingDirectoryOperations() {
  const { user } = useContext(AuthContext);
  const qc = useQueryClient();
  const provider = (user?.providedCapabilities || []).includes("packaging");
  const seeker = (user?.soughtCapabilities || []).includes("packaging") || !provider;
  const search = useSearchParams();
  const requestedView = search?.get("view");
  const [selectedView, setView] = useState<string | null>(null);
  const preferredView = selectedView ?? requestedView;
  const canOpenPreferredView = (preferredView === "providing" && provider) ||
    (preferredView === "seeking" && seeker);
  const view = canOpenPreferredView ? preferredView : seeker ? "seeking" : "providing";
  const openOnly = view === "providing" && search?.get("status") === "OPEN";
  const [active, setActive] = useState<any>(null);
  const [problem, setProblem] = useState("");
  const [offer, setOffer] = useState<any>({ price: "", pricingBasis: "Per MT", capacityCommitted: "", turnaroundDays: "", validUntil: "", note: "" });
  const requirements = usePackagingRequirements(String(user?.associateCompanyId || ""), view, Boolean(user), openOnly ? "OPEN" : undefined);
  const refresh = () => qc.invalidateQueries({ queryKey: ["packaging-requirements"] });
  const act=useMutation({mutationFn:({url,body={},method="post"}:any)=>method==="delete"?deleteData(url):postData(url,body),onSuccess:()=>{setProblem("");setActive(null);refresh()},onError:e=>setProblem(message(e))});const submit=useMutation({mutationFn:()=>putData(packagingRoutes.offer(active._id),{...offer,price:Number(offer.price),capacityCommitted:Number(offer.capacityCommitted),turnaroundDays:Number(offer.turnaroundDays),validUntil:offer.validUntil||null}),onSuccess:()=>{setActive(null);refresh()},onError:e=>setProblem(message(e))});return <main className="space-y-6 pb-16"><header className="rounded-3xl border border-warning-300/30 bg-warning-50/50 p-6 dark:bg-warning-900/10"><div className="flex flex-wrap justify-between gap-4"><div><p className="text-[10px] font-black tracking-[.3em] text-warning-600">Packaging network</p><h1 className="mt-2 text-3xl font-black">Packaging Services</h1><p className="mt-2 text-default-500">Manage packaging requirements and sealed offers.</p></div>{seeker&&<Button as={Link} href="/dashboard/requirements/new?service=packaging" color="warning">Create requirement</Button>}</div></header>{problem&&<p className="rounded-xl bg-danger-50 p-3 text-danger">{problem}</p>}<Link href={partnerDirectoryHref("packaging")} className="text-sm font-semibold text-primary">Browse the Partners Directory</Link><Tabs selectedKey={view} onSelectionChange={k=>setView(String(k))} color="warning" variant="underlined">{seeker&&<Tab key="seeking" title="My requirements"/>}{provider&&<Tab key="providing" title="Bid opportunities"/>}</Tabs><><div className="flex justify-end">{view==="seeking"&&<Button as={Link} href="/dashboard/requirements/new?service=packaging" color="warning">Create requirement</Button>}</div>{requirements.isLoading?<LoadingState title="Loading packaging activity" message="Checking the latest requirements and opportunities."/>:requirements.isError?<p role="alert" className="text-sm text-danger">Packaging requirements are unavailable.</p>:!requirements.data?.length?<EmptyState title={view==="providing"?"No matching opportunities are open":"No packaging requirements yet"} message={view==="providing"?"New compatible packaging requirements will appear here.":"Create a packaging requirement to start collecting sealed offers."}/>:<div className="grid gap-4 xl:grid-cols-2">{requirements.data.map((r:any)=><Card key={r._id}><CardBody className="gap-4 p-5"><div className="flex justify-between"><div><p className="text-xs font-bold text-warning-600">{r.commodityId?.name||"Packaging"}</p><h2 className="text-xl font-black">{r.title}</h2></div><Chip color={r.status==="OPEN"?"success":"default"}>{r.status}</Chip></div><p className="text-sm">{r.quantity} {r.unit} · {r.deliveryLocation}</p><p className="text-sm text-default-500">{r.offerCount||0} sealed offers</p>{view==="providing"&&r.status==="OPEN"&&<Button color="warning" onPress={()=>{setActive(r);setOffer(r.ownOffer||{price:"",pricingBasis:"Per MT",capacityCommitted:r.quantity,turnaroundDays:"",validUntil:"",note:""})}}>{r.ownOffer?"Revise offer":"Submit sealed offer"}</Button>}{view==="seeking"&&r.status==="OPEN"&&<Button onPress={()=>act.mutate({url:packagingRoutes.close(r._id)})}>Close now</Button>}{view==="seeking"&&(r.offers||[]).map((o:any)=><div key={o._id} className="flex justify-between rounded-xl border p-3"><div><b>{o.providerCompany?.name}</b><p className="text-xs">{o.price} · {o.turnaroundDays} days</p></div>{r.status==="CLOSED"&&<Button size="sm" color="warning" onPress={()=>act.mutate({url:packagingRoutes.award(r._id),body:{offerId:o._id}})}>Award</Button>}</div>)}</CardBody></Card>)}</div>}</>{active&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form className="w-full max-w-xl rounded-3xl bg-content1 p-6" onSubmit={e=>{e.preventDefault();submit.mutate()}}><h2 className="text-2xl font-black">Sealed packaging offer</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="Price" type="number" value={offer.price} onValueChange={v=>setOffer({...offer,price:v})}/><Input label="Pricing basis" value={offer.pricingBasis} onValueChange={v=>setOffer({...offer,pricingBasis:v})}/><Input label="Capacity committed" type="number" value={String(offer.capacityCommitted)} onValueChange={v=>setOffer({...offer,capacityCommitted:v})}/><Input label="Turnaround days" type="number" value={offer.turnaroundDays} onValueChange={v=>setOffer({...offer,turnaroundDays:v})}/><Textarea className="md:col-span-2" label="Note" value={offer.note} onValueChange={v=>setOffer({...offer,note:v})}/></div><div className="mt-6 flex justify-end gap-2"><Button variant="light" onPress={()=>setActive(null)}>Cancel</Button><Button type="submit" color="warning" isLoading={submit.isPending}>Seal and submit</Button></div></form></div>}</main>}
