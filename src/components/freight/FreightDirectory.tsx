"use client";
import {  useState } from "react";
import { Button, Card, CardBody, Chip, Input, Pagination, Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {  FiMail,  FiPhone, FiSearch } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { getData } from "@/core/api/apiHandler";
import { freightForwardingRoutes as api } from "@/core/api/apiRoutes";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import { freightLabel } from "@/types/freightProfile";
import { trackFreightContact } from "@/utils/freightContact";
const whatsapp=(phone?:string)=>phone?`https://wa.me/${phone.replace(/\D/g,"")}`:undefined;
const FreightForwardersMap=dynamic(()=>import("./FreightForwardersMap"),{ssr:false});
import { DirectoryFilters, DirectoryResults, useDirectoryFilters, type DirectoryView } from "@/components/partners/DirectoryControls";

export default function FreightDirectory() {
  const router = useRouter();
  const filters = useDirectoryFilters({ search: "", modes: "", services: "", originCountries: "", destinationCountries: "", customsArrangements: "" });
  const [view, setView] = useState<DirectoryView>("map");
  const params = { ...filters.applied, page: filters.page, limit: 18 };
  const query = useQuery({
    queryKey: ["freight-directory-v2", params],
    queryFn: async () => (await getData(api.directory, params)).data,
  });
  const payload: any = query.data || {};
  const rows = payload.data || [];
  const facets = payload.facets || {};
  const markers = payload.markers || [];

  const select = (label: string, key: "modes" | "services" | "originCountries" | "destinationCountries" | "customsArrangements", items: Array<string | { _id: string; name: string }> = []) => (
    <Select label={label} selectedKeys={filters.draft[key] ? [filters.draft[key]] : []}
      onSelectionChange={(keys) => filters.set(key, keys === "all" ? "" : String(Array.from(keys)[0] ?? ""))}
    >
      {items.map((item) => (
        <SelectItem key={typeof item === "string" ? item : item._id}>
          {typeof item === "string" ? freightLabel(item) : item.name}
        </SelectItem>
      ))}
    </Select>
  );

  return <>
    <DirectoryFilters title="Filter freight forwarder network" hint="Leave filters empty to explore every approved forwarder."
      count={filters.count} onClear={filters.clear} onApply={filters.apply}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Input label="Company, city, port, or airport" startContent={<FiSearch />} value={filters.draft.search} onValueChange={(value) => filters.set("search", value)} />
        {select("Mode", "modes", facets.modes)}
        {select("Service", "services", facets.services)}
        {select("Origin country", "originCountries", facets.originCountries)}
        {select("Destination country", "destinationCountries", facets.destinationCountries)}
        {select("Customs arrangement", "customsArrangements", facets.customsArrangements)}
      </div>
    </DirectoryFilters>
    <DirectoryResults title="Freight forwarder network" singular="forwarder" total={payload.meta?.total || 0}
      markers={markers.length} view={view} onViewChange={setView} />
    {query.isLoading?<LoadingState title="Loading freight forwarders" message="Finding approved providers and capabilities."/>:query.isError?<ErrorState title="Unable to load the freight directory" onRetry={()=>query.refetch()}/>:!rows.length?<EmptyState title="No forwarders match these filters" message="Try clearing one or more directory filters."/>:view==="map"?<div className="themed-map-frame h-[520px]"><FreightForwardersMap markers={markers} onOpen={id=>router.push(`/dashboard/freight-forwarding/${id}`)}/></div>:<div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{rows.map((row:any)=>{const p=row.published||{},location=p.locations?.[0],wa=whatsapp(p.whatsappPhone);return <Card key={row._id}><CardBody className="gap-4 p-5"><div><div className="flex justify-between gap-2"><h3 className="text-lg font-black">{p.displayName}</h3>{p.credentials?.some((c:any)=>c.verified)&&<Chip color="success" size="sm">Verified</Chip>}</div><p className="text-sm text-default-500">{[location?.city,location?.country].filter(Boolean).join(", ")||row.companyId?.name}</p></div><p className="line-clamp-2 text-sm">{p.summary||"International freight forwarding services"}</p><div className="flex flex-wrap gap-1">{(p.modes||[]).slice(0,4).map((x:string)=><Chip key={x} size="sm" variant="flat">{x}</Chip>)}{p.customsArrangement&&<Chip size="sm" variant="bordered">{freightLabel(p.customsArrangement)}</Chip>}</div><p className="text-xs text-default-500">{(p.originCountries||[]).length} origin countries · {(p.destinationCountries||[]).length} destination countries · {(p.lanes||[]).length} lanes</p><div className="flex flex-wrap gap-2 border-t pt-3"><Button size="sm" isIconOnly as="a" href={p.contactPhone?`tel:${p.contactPhone}`:undefined} isDisabled={!p.contactPhone} onPress={()=>trackFreightContact(row._id,"PHONE")}><FiPhone/></Button><Button size="sm" isIconOnly as="a" href={wa} target={wa?"_blank":undefined} isDisabled={!wa} color="success" variant="flat" onPress={()=>trackFreightContact(row._id,"WHATSAPP")}><FaWhatsapp/></Button><Button size="sm" isIconOnly as="a" href={p.contactEmail?`mailto:${p.contactEmail}`:undefined} isDisabled={!p.contactEmail} onPress={()=>trackFreightContact(row._id,"EMAIL")}><FiMail/></Button><Button size="sm" color="primary" variant="bordered" onPress={()=>router.push(`/dashboard/freight-forwarding/${row._id}`)}>View profile</Button></div></CardBody></Card>})}</div>}
 {(payload.meta?.pages||0)>1&&<div className="flex justify-center"><Pagination page={filters.page} total={payload.meta.pages} onChange={filters.setPage}/></div>}</>;
}
