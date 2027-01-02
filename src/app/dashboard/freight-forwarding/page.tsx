"use client";
import { Suspense, useContext, useState } from "react";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { Button, Card, CardBody, Input, Tab, Tabs, Textarea } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AuthContext from "@/context/AuthContext";
import { getData, postData, putData } from "@/core/api/apiHandler";
import { freightForwardingRoutes as api } from "@/core/api/apiRoutes";
import { FreightHeader, StatusChip, freightMessage } from "@/components/freight/FreightUI";
import { partnerDirectoryHref } from "@/utils/partnersDirectory";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
export default function FreightMarketplacePage() {
  return (
    <Suspense fallback={<LoadingState title="Loading Freight Forwarding" />}>
      <FreightMarketplace />
    </Suspense>
  );
}

function FreightMarketplace(){
  const search = useSearchParams();
  if (search.get("view") === "directory") redirect(partnerDirectoryHref("freight"));
  return <FreightDirectoryOperations />;
}

function FreightDirectoryOperations() {
 const {user}=useContext(AuthContext),qc=useQueryClient(),provided=user?.providedCapabilities||[],sought=user?.soughtCapabilities||[];
 const normalizeCapability=(value:string)=>String(value||"").trim().toLowerCase().replace(/_/g,"-");
 const provider=provided.some((x:string)=>normalizeCapability(x)==="freight-forwarding");
 const seeker=sought.some((x:string)=>normalizeCapability(x)==="freight-forwarding")||!provider;
 const requestedTab = useSearchParams().get("view");
 const [selectedTab,setTab]=useState<string | null>(null),[active,setActive]=useState<any>(null),[error,setError]=useState(""),[offer,setOffer]=useState<any>({amount:"",currency:"INR",transitDays:"",freeDays:"",inclusions:"Freight",exclusions:"Duties and taxes"});
 const preferredTab = selectedTab ?? requestedTab;
 const tab = (preferredTab === "providing" && provider) || (preferredTab === "seeking" && seeker)
   ? preferredTab : seeker ? "seeking" : "providing";
 const requirements=useQuery({queryKey:["freight-requirements",tab],queryFn:async()=>(await getData(api.requirements,{mode:tab})).data.data||[]}),refresh=()=>qc.invalidateQueries({queryKey:["freight-requirements"]});
 const submit=useMutation({mutationFn:()=>putData(api.offer(active._id),{...offer,amount:Number(offer.amount),transitDays:Number(offer.transitDays),freeDays:Number(offer.freeDays),inclusions:String(offer.inclusions).split(",").filter(Boolean),exclusions:String(offer.exclusions).split(",").filter(Boolean)}),onSuccess:()=>{setActive(null);refresh()},onError:e=>setError(freightMessage(e))});
 const action=useMutation({mutationFn:({url,body}:any)=>postData(url,body||{}),onSuccess:refresh,onError:e=>setError(freightMessage(e))});
 return <main className="space-y-6 pb-16"><FreightHeader eyebrow="Multimodal · Freight" title="Freight Forwarding" description="Run confidential quotation events and continue awarded work into shipment execution." actionHref="/dashboard/freight-forwarding/shipments" actionLabel="Open shipments"/>{error&&<p className="rounded-xl bg-danger-50 p-3 text-sm text-danger">{error}</p>}
 <Link href={partnerDirectoryHref("freight")} className="text-sm font-semibold text-primary">Browse the Partners Directory</Link><Tabs selectedKey={tab} onSelectionChange={key=>setTab(String(key))} color="primary" variant="underlined">{seeker&&<Tab key="seeking" title="My freight requests"/>}{provider&&<Tab key="providing" title="Quote opportunities"/>}</Tabs>
 <>{seeker&&tab==="seeking"&&<div className="flex justify-end"><Button as={Link} href="/dashboard/requirements/new?service=freight" color="primary">Create freight requirement</Button></div>}{requirements.isLoading?<LoadingState title="Loading freight activity" message="Checking the latest requests and quote opportunities."/>:!(requirements.data||[]).length?<EmptyState title={tab==="providing"?"No matching quote opportunities":"No freight requests yet"} message={tab==="providing"?"New compatible freight requirements will appear here.":"Create a freight requirement to start collecting sealed quotes."}/>:<div className="grid gap-4 xl:grid-cols-2">{(requirements.data||[]).map((r:any)=><Card key={r._id}><CardBody className="gap-4 p-5"><div className="flex justify-between"><div><p className="text-xs font-bold text-primary">{(r.modes||[]).join(" + ")} · {r.movementType}</p><h2 className="text-xl font-black">{r.title}</h2></div><StatusChip value={r.status}/></div><p className="text-sm">{r.origin?.name} → {r.destination?.name}</p><p className="text-sm text-default-500">{r.offerCount||0} sealed quotes · {r.incoterm} · {r.currency}</p>{tab==="providing"&&r.status==="OPEN"&&<Button color="primary" onPress={()=>setActive(r)}>{r.ownOffer?"Revise quote":"Submit sealed quote"}</Button>}{tab==="seeking"&&r.status==="OPEN"&&<Button variant="bordered" onPress={()=>action.mutate({url:api.close(r._id)})}>Close quotations</Button>}{tab==="seeking"&&(r.offers||[]).map((o:any)=><div key={o._id} className="flex items-center justify-between rounded-xl border p-3"><div><b>{o.providerCompany?.name}</b><p className="text-xs">{o.currency} {o.amount} · {o.transitDays} days</p></div>{r.status==="CLOSED"&&<Button size="sm" color="primary" onPress={()=>action.mutate({url:api.award(r._id),body:{offerId:o._id}})}>Award</Button>}</div>)}</CardBody></Card>)}</div>}</>
 {active&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><form className="w-full max-w-xl rounded-3xl bg-content1 p-6" onSubmit={e=>{e.preventDefault();submit.mutate()}}><h2 className="text-2xl font-black">Sealed freight quotation</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="Amount" type="number" value={offer.amount} onValueChange={v=>setOffer({...offer,amount:v})}/><Input label="Currency" value={offer.currency} onValueChange={v=>setOffer({...offer,currency:v.toUpperCase()})}/><Input label="Transit days" type="number" value={offer.transitDays} onValueChange={v=>setOffer({...offer,transitDays:v})}/><Input label="Free days" type="number" value={offer.freeDays} onValueChange={v=>setOffer({...offer,freeDays:v})}/><Textarea label="Inclusions" value={offer.inclusions} onValueChange={v=>setOffer({...offer,inclusions:v})}/><Textarea label="Exclusions" value={offer.exclusions} onValueChange={v=>setOffer({...offer,exclusions:v})}/></div><div className="mt-6 flex justify-end gap-2"><Button variant="light" onPress={()=>setActive(null)}>Cancel</Button><Button type="submit" color="primary" isLoading={submit.isPending}>Seal and submit</Button></div></form></div>}
 </main>;
}
