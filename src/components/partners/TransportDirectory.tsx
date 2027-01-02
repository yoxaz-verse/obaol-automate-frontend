"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button, Card, CardBody, Chip, Input, Pagination, Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { LuTruck } from "react-icons/lu";
import { getData } from "@/core/api/apiHandler";
import { inlandTransportationRoutes as api } from "@/core/api/apiRoutes";
import { DirectoryFilters, DirectoryResults, useDirectoryFilters, type DirectoryView } from "./DirectoryControls";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";

const TruckMap = dynamic(() => import("@/components/inland-transportation/TruckDirectoryMap"), { ssr: false });
const one = (value: any) => String(Array.from(value)[0] || "");
const age = (value?: string) => value ? `${Math.max(0, Math.floor((Date.now() - +new Date(value)) / 3600000))}h ago` : "Location not shared";

export default function TransportDirectory() {
  const router = useRouter();
  const filters = useDirectoryFilters({ search: "", manufacturer: "", vehicleType: "", bodyType: "", status: "", minCapacity: "" });
  const { search, manufacturer, vehicleType, bodyType, status, minCapacity } = filters.draft;
  const [view, setView] = useState<DirectoryView>("map");
  const params = { ...filters.applied, page: filters.page, limit: 50 };
  const query = useQuery({ queryKey: ["transport-directory", params], queryFn: async () => (await getData(api.directory, params)).data });
  const payload: any = query.data || {}, facets = payload.facets || {}, rows = payload.data || [], markers = payload.markers || [];
  const filter = (label: string, key: "manufacturer" | "vehicleType" | "bodyType" | "status", current: string, items: string[]) => (
    <Select label={label} selectedKeys={current ? [current] : []} onSelectionChange={(keys) => filters.set(key, one(keys))}>
      {(items || []).map((item) => <SelectItem key={item}>{item}</SelectItem>)}
    </Select>
  );
  const cards = <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.map((truck: any) => <Card key={truck._id}><CardBody className="gap-4 p-5"><div className="flex justify-between gap-3"><div><h2 className="text-xl font-black">{truck.publicAlias}</h2><p className="text-sm text-default-500">{truck.registrationSuffix} · {truck.company.name}</p></div><Chip color={truck.status === "AVAILABLE" ? "success" : "primary"}>{truck.status}</Chip></div><div className="flex items-center gap-3"><LuTruck size={34} /><div><p className="font-semibold">{[truck.manufacturer, truck.model, truck.modelYear].filter(Boolean).join(" ") || truck.vehicleType}</p><p className="text-sm text-default-500">{truck.bodyType || truck.vehicleType} · {truck.capacity} {truck.capacityUnit}</p></div></div><div className="flex flex-wrap gap-1">{(truck.supportedCargo || []).slice(0, 4).map((cargo: string) => <Chip key={cargo} size="sm" variant="flat">{cargo}</Chip>)}</div><p className="text-xs text-default-500">{truck.approximateLocation ? `Approximate area: ${truck.approximateLocation.label} · Updated ${age(truck.approximateLocation.recordedAt)}` : "Approximate location is temporarily unavailable."}</p><Button color="primary" variant="bordered" onPress={() => router.push(`/dashboard/inland-transportation/directory/${truck._id}`)}>View truck</Button></CardBody></Card>)}</div>;
  return <>
    <DirectoryFilters title="Filter transport fleet" hint="Explore listed trucks using privacy-safe approximate locations."
      count={filters.count} onClear={filters.clear} onApply={filters.apply}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Input label="Alias, brand, model, type, or area" startContent={<FiSearch />} value={search} onValueChange={(value) => filters.set("search", value)} />
        {filter("Brand", "manufacturer", manufacturer, facets.manufacturers)}
        {filter("Vehicle type", "vehicleType", vehicleType, facets.vehicleTypes)}
        {filter("Body type", "bodyType", bodyType, facets.bodyTypes)}
        {filter("Availability", "status", status, facets.statuses)}
        <Input label="Minimum capacity (MT)" type="number" value={minCapacity} onValueChange={(value) => filters.set("minCapacity", value)} />
      </div>
    </DirectoryFilters>
    <DirectoryResults title="Transportation fleet" singular="truck" total={payload.meta?.total || 0} markers={markers.length} view={view} onViewChange={setView} />
    {query.isLoading ? <LoadingState title="Loading published trucks" message="Finding eligible, compliant fleet units." /> : query.isError ? <ErrorState title="Truck directory could not be loaded" onRetry={() => query.refetch()} /> : !rows.length ? <Card><CardBody className="items-center gap-3 py-14 text-center"><LuTruck className="text-4xl text-default-300"/><h2 className="text-xl font-black">{filters.count > 0 ? "No trucks match these filters" : "No published trucks available"}</h2><p className="max-w-lg text-sm text-default-500">{filters.count > 0 ? "Clear the active filters to see all eligible published trucks." : "Eligible trucks will appear after their transport profile, compliance, and public listing are active."}</p>{filters.count > 0 ? <Button color="primary" variant="bordered" onPress={filters.clear}>Clear filters</Button> : null}</CardBody></Card> : view === "map" && markers.length ? <div className="themed-map-frame h-[520px]"><TruckMap rows={markers} onOpen={(id) => router.push(`/dashboard/inland-transportation/directory/${id}`)} /></div> : cards}{view === "map" && rows.length > 0 && markers.length === 0 ? <p className="rounded-xl bg-warning-50 p-3 text-sm text-warning-800">These published trucks do not currently share a mappable location, so they are shown as cards.</p> : null}{(payload.meta?.pages || 0) > 1 && <div className="flex justify-center"><Pagination page={filters.page} total={payload.meta.pages} onChange={filters.setPage} /></div>}</>;
}
