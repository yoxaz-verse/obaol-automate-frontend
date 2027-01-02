"use client";
import dynamic from "next/dynamic"; import { useState } from "react"; import { Button,Card,CardBody,Chip,Input,Pagination,Select,SelectItem,Switch } from "@nextui-org/react"; import { useQuery } from "@tanstack/react-query"; import { useRouter } from "next/navigation"; import { FiMail,FiPhone,FiSearch } from "react-icons/fi"; import { FaWhatsapp } from "react-icons/fa"; import { getData } from "@/core/api/apiHandler"; import { packagingRoutes } from "@/core/api/apiRoutes"; import { trackPackagingContact } from "@/utils/packagingContact";
import EmptyState from "@/components/ui/EmptyState"; import ErrorState from "@/components/ui/ErrorState"; import LoadingState from "@/components/ui/LoadingState";
const Map=dynamic(()=>import("./PackagingUnitsMap"),{ssr:false}); const wa=(p?:string)=>p?`https://wa.me/${p.replace(/\D/g,"")}`:undefined;
import { DirectoryFilters, DirectoryResults, useDirectoryFilters, type DirectoryView } from "@/components/partners/DirectoryControls";

export default function PackagingDirectory() {
  const router = useRouter();
  const filters = useDirectoryFilters({ search: "", serviceIds: "", formatIds: "", materialIds: "", commodityIds: "", country: "", verifiedOnly: false as boolean });
  const [view, setView] = useState<DirectoryView>("map");
  const params = { ...filters.applied, page: filters.page, limit: 18 };
  const q = useQuery({
    queryKey: ["packaging-directory-v2", params],
    queryFn: async () => (await getData(packagingRoutes.directory, params)).data,
  });
  const p: any = q.data || {};
  const rows = p.data || [];
  const facets = p.facets || {};
  const markers = p.markers || [];

  const select = (label: string, key: "serviceIds" | "formatIds" | "materialIds" | "commodityIds" | "country", items: Array<string | { _id: string; name: string }> = []) => (
    <Select label={label} selectedKeys={filters.draft[key] ? [filters.draft[key]] : []}
      onSelectionChange={(keys) => filters.set(key, keys === "all" ? "" : String(Array.from(keys)[0] ?? ""))}
    >
      {items.map((item) => (
        <SelectItem key={typeof item === "string" ? item : item._id}>
          {typeof item === "string" ? item : item.name}
        </SelectItem>
      ))}
    </Select>
  );

  return <>
    <DirectoryFilters title="Filter packaging unit network" hint="Leave filters empty to explore every approved packaging unit."
      count={filters.count} onClear={filters.clear} onApply={filters.apply}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Input label="Unit, company, or location" startContent={<FiSearch />} value={filters.draft.search} onValueChange={(value) => filters.set("search", value)} />
        {select("Service", "serviceIds", facets.services)}
        {select("Format", "formatIds", facets.formats)}
        {select("Material", "materialIds", facets.materials)}
        {select("Commodity", "commodityIds", facets.commodities)}
        {select("Service country", "country", facets.countries)}
        <Switch isSelected={filters.draft.verifiedOnly} onValueChange={(value) => filters.set("verifiedOnly", value)}>Verified credentials only</Switch>
      </div>
    </DirectoryFilters>
    <DirectoryResults title="Packaging unit network" singular="packaging unit" total={p.meta?.total || 0}
      markers={markers.length} view={view} onViewChange={setView} />
    {q.isLoading?<LoadingState title="Loading packaging units" message="Finding approved units and capabilities."/>:q.isError?<ErrorState title="Unable to load packaging units" onRetry={()=>q.refetch()}/>:!rows.length?<EmptyState title="No packaging units match these filters" message="Try clearing one or more directory filters."/>:view==="map"?<div className="themed-map-frame h-[520px]"><Map markers={markers} onOpen={id=>router.push(`/dashboard/packaging/${id}`)}/></div>:<div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{rows.map((row:any)=>{const x=row.published||{},loc=x.locations?.[0]||{},services=Array.from(new Set((x.capabilities||[]).flatMap((c:any)=>(c.serviceIds||[]).map((s:any)=>s.name||s)))),whatsapp=wa(x.whatsappPhone);return <Card key={row._id}><CardBody className="gap-4 p-5"><div><h3 className="text-lg font-black">{x.displayName}</h3><p className="text-sm text-default-500">{row.companyId?.name} · {[loc.city,loc.country].filter(Boolean).join(", ")}</p></div><p className="line-clamp-2 text-sm">{x.summary||"Packaging services and production capacity"}</p><div className="flex flex-wrap gap-1">{services.slice(0,4).map((s:any)=><Chip key={s} size="sm" variant="flat">{s}</Chip>)}</div><p className="text-xs text-default-500">{x.capabilities?.length||0} capabilities · {x.capabilities?.reduce((n:number,c:any)=>n+Number(c.capacityPerDay||0),0)||0} daily capacity</p><div className="flex gap-2 border-t pt-3"><Button isIconOnly size="sm" as="a" href={x.contactPhone?`tel:${x.contactPhone}`:undefined} isDisabled={!x.contactPhone} onPress={()=>trackPackagingContact(row._id,"PHONE")}><FiPhone/></Button><Button isIconOnly size="sm" as="a" href={whatsapp} target="_blank" isDisabled={!whatsapp} color="success" variant="flat" onPress={()=>trackPackagingContact(row._id,"WHATSAPP")}><FaWhatsapp/></Button><Button isIconOnly size="sm" as="a" href={x.contactEmail?`mailto:${x.contactEmail}`:undefined} isDisabled={!x.contactEmail} onPress={()=>trackPackagingContact(row._id,"EMAIL")}><FiMail/></Button><Button size="sm" color="warning" variant="bordered" onPress={()=>router.push(`/dashboard/packaging/${row._id}`)}>View unit</Button></div></CardBody></Card>})}</div>}{(p.meta?.pages||0)>1&&<div className="flex justify-center"><Pagination page={filters.page} total={p.meta.pages} onChange={filters.setPage}/></div>}</>}
