"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, CardBody, Chip, Input, Pagination, Switch } from "@nextui-org/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FiChevronDown, FiChevronUp, FiMail, FiMapPin, FiPhone, FiSearch } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { getData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import SearchableSelect, { SearchableOption } from "@/components/ui/SearchableSelect";
import { showToastMessage } from "@/utils/utils";
import type { CountryOption, LabOption, LabProfile } from "@/types/labProfile";
import { optionName, whatsappHref } from "@/types/labProfile";
import { trackLabContact } from "@/utils/labContact";
import { DirectoryFilters, DirectoryResults, type DirectoryView } from "./DirectoryControls";
import { partnerDirectoryHref } from "@/utils/partnersDirectory";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import { AppButton } from "@/components/ui/AppButton";

const QualityLabsMap = dynamic(() => import("@/components/Labs/QualityLabsMap"), { ssr: false });
type Filters = { search: string; state: string; city: string; source: string[]; physicalCountryIds: string[]; destinationCountryIds: string[]; commodityIds: string[]; qualityClassifications: string[]; testIds: string[]; parameterIds: string[]; accreditationIds: string[]; verifiedOnly: boolean; latitude: string; longitude: string; radiusKm: string[] };
const EMPTY: Filters = { search: "", state: "", city: "", source: [], physicalCountryIds: [], destinationCountryIds: [], commodityIds: [], qualityClassifications: [], testIds: [], parameterIds: [], accreditationIds: [], verifiedOnly: false, latitude: "", longitude: "", radiusKm: [] };
const filtersFromSearch = (search: { get(key: string): string | null }): Filters => ({ ...EMPTY, search: search.get("search") || "", state: search.get("state") || "", city: search.get("city") || "", latitude: search.get("latitude") || "", longitude: search.get("longitude") || "", verifiedOnly: search.get("verifiedOnly") === "true", source: search.get("source") ? [search.get("source")!] : [], radiusKm: search.get("radiusKm") ? [search.get("radiusKm")!] : [], physicalCountryIds: search.get("physicalCountryIds")?.split(",").filter(Boolean) || [], destinationCountryIds: search.get("destinationCountryIds")?.split(",").filter(Boolean) || [], commodityIds: search.get("commodityIds")?.split(",").filter(Boolean) || [], qualityClassifications: search.get("qualityClassifications")?.split(",").filter(Boolean) || [], testIds: search.get("testIds")?.split(",").filter(Boolean) || [], parameterIds: search.get("parameterIds")?.split(",").filter(Boolean) || [], accreditationIds: search.get("accreditationIds")?.split(",").filter(Boolean) || [] });
const option = (item: { _id: string; name: string }): SearchableOption => ({ key: item._id, label: item.name });

function directoryParams(filters: Filters, page: number) {
  return Object.fromEntries(
    Object.entries({ ...filters, source: filters.source[0] || "", radiusKm: filters.radiusKm[0] || "", page })
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(",") : value])
      .filter(([, value]) => value !== "" && value !== false),
  );
}

export default function LabDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilters = useMemo(() => filtersFromSearch(searchParams), [searchParams]);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [applied, setApplied] = useState<Filters>(initialFilters);
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get("page")) || 1));
  const [viewMode, setViewMode] = useState<DirectoryView>("map");
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(() => new Set());
  const params = useMemo(() => directoryParams(applied, page), [applied, page]);

  function updateResults(nextFilters: Filters, nextPage: number) {
    const href = partnerDirectoryHref("labs", Object.fromEntries(
      Object.entries(directoryParams(nextFilters, nextPage)).map(([key, value]) => [key, String(value)]),
    ));
    setApplied(nextFilters);
    setPage(nextPage);
    if (window.location.pathname + window.location.search !== href) window.history.replaceState(null, "", href);
  }
  const query = useQuery({ queryKey: ["lab-directory-v3", params], queryFn: async () => (await getData(apiRoutes.labProfiles.directory, { ...params, limit: 18 })).data });
  const payload: any = query.data || {};
  const labs: Array<LabProfile & { capabilityStatus?: string }> = Array.isArray(payload.data) ? payload.data : [];
  const markers: any[] = Array.isArray(payload.markers) ? payload.markers : [];
  const taxonomy: LabOption[] = payload.facets?.taxonomy || [];
  const countries: CountryOption[] = payload.facets?.countries || [];
  const byKind = (kind: string) => taxonomy.filter((item) => item.kind === kind);
  const tests = byKind("TEST").filter((item) => !filters.commodityIds.length || !item.parentIds?.length || item.parentIds.some((id) => filters.commodityIds.includes(String(id))));
  const parameters = byKind("PARAMETER").filter((item) => !filters.testIds.length || !item.parentIds?.length || item.parentIds.some((id) => filters.testIds.includes(String(id))));
  const activeEntries = Object.entries(applied).filter(([, value]) => Array.isArray(value) ? value.length : Boolean(value));
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((current) => ({ ...current, [key]: value }));
  const clear = () => { setFilters(EMPTY); updateResults(EMPTY, 1); };
  const removeFilter = (key: keyof Filters) => {
    const reset = key === "latitude" ? { latitude: "", longitude: "" } : { [key]: EMPTY[key] };
    setFilters((current) => ({ ...current, ...reset }));
    updateResults({ ...applied, ...reset }, 1);
  };
  const filterLabel = (key: string) => ({ search: "Search", state: "State", city: "City", source: "Source", physicalCountryIds: "Lab country", destinationCountryIds: "Export destination", commodityIds: "Commodity", qualityClassifications: "Quality", testIds: "Tests", parameterIds: "Parameters", accreditationIds: "Accreditation", verifiedOnly: "Verified credentials", latitude: "Location", longitude: "Location", radiusKm: "Radius" } as Record<string, string>)[key] || key;
  const useMyLocation = () => navigator.geolocation?.getCurrentPosition(({ coords }) => setFilters((current) => ({ ...current, latitude: String(coords.latitude), longitude: String(coords.longitude), radiusKm: current.radiusKm.length ? current.radiusKm : ["100"] })), () => showToastMessage({ type: "warning", message: "Location permission was not available." }));
  const searchable = (label: string, options: SearchableOption[], value: string[], onChange: (value: string[]) => void, props: any = {}) => <SearchableSelect label={label} options={options} value={value} onChange={onChange} {...props} />;

  return <>
    <DirectoryFilters
      title="Filter laboratory network"
      hint="Leave filters empty to explore every published lab."
      count={activeEntries.length}
      onClear={clear}
      onApply={() => updateResults(filters, 1)}
      extras={<AppButton intent="secondary" startContent={<FiMapPin />} onPress={useMyLocation}>Use my location</AppButton>}
    >
      <div><h3 className="mb-3 text-xs font-bold  tracking-wider text-default-500">Lab location</h3><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><Input label="Lab name, location, or capability" labelPlacement="outside" placeholder="Search names, descriptions, cities, or addresses" value={filters.search} onValueChange={(value) => set("search", value)} startContent={<FiSearch />} variant="bordered" classNames={{ inputWrapper: "h-12" }} />{searchable("Physical country", countries.map(option), filters.physicalCountryIds, (value) => set("physicalCountryIds", value))}<Input label="State / region" labelPlacement="outside" placeholder="Enter state or region" value={filters.state} onValueChange={(value) => set("state", value)} variant="bordered" classNames={{ inputWrapper: "h-12" }} /><Input label="City / district" labelPlacement="outside" placeholder="Enter city or district" value={filters.city} onValueChange={(value) => set("city", value)} variant="bordered" classNames={{ inputWrapper: "h-12" }} /></div></div>
      <div><h3 className="mb-3 text-xs font-bold  tracking-wider text-default-500">Export and product coverage</h3><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{searchable("Export destination", countries.map(option), filters.destinationCountryIds, (value) => set("destinationCountryIds", value))}{searchable("Commodity / product", byKind("COMMODITY").map(option), filters.commodityIds, (value) => setFilters((current) => ({ ...current, commodityIds: value, testIds: [], parameterIds: [] })))}{searchable("Quality classification", ["ORGANIC", "CONVENTIONAL", "IPM"].map((label) => ({ key: label, label })), filters.qualityClassifications, (value) => set("qualityClassifications", value))}{searchable("Directory source", [{ key: "SPICES_BOARD_QEL", label: "Spices Board QEL" }, { key: "SPICES_BOARD_EMPANELLED", label: "Spices Board Empanelled" }], filters.source, (value) => set("source", value), { multiple: false, allowSelectAll: false })}</div></div>
      <div><h3 className="mb-3 text-xs font-bold  tracking-wider text-default-500">Testing and verification</h3><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{searchable("Test or package", tests.map(option), filters.testIds, (value) => setFilters((current) => ({ ...current, testIds: value, parameterIds: [] })))}{searchable("Test parameters", parameters.map(option), filters.parameterIds, (value) => set("parameterIds", value))}{searchable("Certificate / accreditation", byKind("ACCREDITATION").map(option), filters.accreditationIds, (value) => set("accreditationIds", value))}{searchable("Distance radius", [25, 50, 100, 250].map((value) => ({ key: String(value), label: `${value} km` })), filters.radiusKm, (value) => set("radiusKm", value), { multiple: false, allowSelectAll: false, helperText: "Use my location before applying a radius." })}</div></div>
      <Switch color="primary" isSelected={filters.verifiedOnly} onValueChange={(value) => set("verifiedOnly", value)} size="sm">Only valid, verified credentials</Switch>
    </DirectoryFilters>
    {activeEntries.length ? <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-semibold text-default-500">Active filters:</span>{activeEntries.filter(([key]) => key !== "longitude").map(([key]) => <Chip key={key} variant="flat" color="primary" onClose={() => removeFilter(key as keyof Filters)}>{filterLabel(key)}</Chip>)}</div> : null}
    <DirectoryResults title="Laboratory network" singular="lab" total={payload.meta?.total || 0} markers={markers.length} view={viewMode} onViewChange={setViewMode} />
    {query.isLoading ? <LoadingState title="Loading laboratory network" message="Finding published labs and their testing capabilities." /> : query.isError ? <ErrorState title="Unable to load the laboratory directory" onRetry={() => query.refetch()} /> : !(payload.meta?.total || 0) ? <EmptyState title={activeEntries.length ? "No labs match these filters" : "No published labs are available yet"} message={activeEntries.length ? "Remove one or more filters and try again." : "Published laboratories will appear here once available."} /> : <>
      {viewMode === "map" ? <>
        <div className="themed-map-frame h-[520px]"><QualityLabsMap center={[20.5937, 78.9629]} zoom={5} searchPoint={applied.latitude && applied.longitude ? { latitude: Number(applied.latitude), longitude: Number(applied.longitude), label: "Search center" } : null} labs={markers} /></div>
        {labs.some((lab) => !Number.isFinite(Number(lab.published?.location?.latitude)) || !Number.isFinite(Number(lab.published?.location?.longitude))) ? <p className="text-xs text-default-500">Some labs do not have map coordinates and are available in Card view.</p> : null}
      </> : <>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{labs.map((lab) => { const profile = lab.published!; const legacy = lab.capabilityStatus === "LEGACY_REQUIRES_MAPPING"; const products = legacy ? profile.legacyCapabilities?.acceptedItems || [] : profile.productCapabilityTemplates.map((template) => optionName(template.commodityId)); const hasLocation = Number.isFinite(Number(profile.location?.latitude)) && Number.isFinite(Number(profile.location?.longitude)); const locationLabel = profile.location?.label || [optionName(profile.city as any), optionName(profile.state as any), optionName(profile.physicalCountryId)].filter(Boolean).join(", ") || profile.address; const whatsAppUrl = whatsappHref(profile.whatsappPhone); const descriptionId = `lab-description-${lab._id}`; const descriptionExpanded = expandedDescriptions.has(lab._id); const canExpandDescription = Boolean(profile.summary && (profile.summary.length > 180 || profile.summary.split("\n").length > 3)); return <Card key={lab._id} className="border border-default-200 shadow-sm"><CardBody className="gap-4 p-5"><div><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-black">{profile.displayName}</h3><Chip color={legacy ? "warning" : "success"} variant="flat" size="sm">{legacy ? "Requires mapping" : "Structured"}</Chip></div><p className="mt-2 flex items-center gap-2 text-sm text-default-500"><FiMapPin />{locationLabel}</p>{!hasLocation ? <p className="mt-1 text-xs text-warning-600">Map location not supplied</p> : null}</div><div><p id={descriptionId} className={`${descriptionExpanded ? "" : "line-clamp-3"} whitespace-pre-wrap break-words text-sm leading-6 text-default-600`}>{profile.summary || "No public description provided."}</p>{canExpandDescription ? <Button size="sm" variant="light" className="mt-1 h-8 min-w-0 px-1 font-semibold" aria-expanded={descriptionExpanded} aria-controls={descriptionId} endContent={descriptionExpanded ? <FiChevronUp /> : <FiChevronDown />} onPress={() => setExpandedDescriptions((current) => { const next = new Set(current); if (next.has(lab._id)) next.delete(lab._id); else next.add(lab._id); return next; })}>{descriptionExpanded ? "Show less" : "Show more"}</Button> : null}</div><div className="flex flex-wrap gap-2">{products.slice(0, 3).map((name: string) => <Chip key={name} size="sm" variant="flat">{name}</Chip>)}{products.length > 3 ? <Chip size="sm" variant="flat">+{products.length - 3} products</Chip> : null}{lab.companyId?.externalListingSource ? <Chip size="sm" variant="bordered">{lab.companyId.externalListingSource.replaceAll("_", " ")}</Chip> : null}</div><div className="flex flex-wrap gap-2 border-t border-default-200 pt-3"><Button size="sm" variant="flat" startContent={<FiPhone />} as="a" href={profile.contactPhone ? `tel:${profile.contactPhone}` : undefined} isDisabled={!profile.contactPhone} onPress={() => trackLabContact(lab._id, "PHONE")}>Call</Button><Button size="sm" color="success" variant="flat" startContent={<FaWhatsapp />} as="a" href={whatsAppUrl} target={whatsAppUrl ? "_blank" : undefined} rel={whatsAppUrl ? "noopener noreferrer" : undefined} isDisabled={!whatsAppUrl} onPress={() => trackLabContact(lab._id, "WHATSAPP")}>WhatsApp</Button><Button size="sm" variant="flat" startContent={<FiMail />} as="a" href={profile.contactEmail ? `mailto:${profile.contactEmail}` : undefined} isDisabled={!profile.contactEmail} onPress={() => trackLabContact(lab._id, "EMAIL")}>Email</Button>{!legacy ? <Button size="sm" color="success" variant="bordered" onPress={() => router.push(`/dashboard/quality-labs/${lab._id}`)}>View profile</Button> : null}</div></CardBody></Card>; })}</div>
        {(payload.meta?.pages || 0) > 1 ? <div className="flex justify-center"><Pagination page={page} total={payload.meta.pages} onChange={(nextPage) => updateResults(applied, nextPage)} color="primary" /></div> : null}
      </>}
    </>}
  </>;
}
