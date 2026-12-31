"use client";

import { useQuery } from "@tanstack/react-query";
import { getData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { extractDependentOptionRows } from "@/utils/dependentOptionContract";
import { Button, Chip, Progress } from "@nextui-org/react";
import dayjs from "dayjs";
import { FiCheck, FiClock, FiMapPin, FiPackage } from "react-icons/fi";

const value = (input: unknown, fallback = "Not specified") => input === null || input === undefined || input === "" ? fallback : String(input);
const money = (amount: unknown, currency = "INR") => typeof amount === "number"
  ? new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount)
  : "Not specified";

type LocationRef = string | { _id?: string; id?: string; name?: string; label?: string } | null | undefined;
type RouteEndpoint = { country: LocationRef; state: LocationRef; district: LocationRef; port: LocationRef };

const locationId = (ref: LocationRef) => typeof ref === "string" ? ref.trim() : ref?._id || ref?.id || "";
const isLocationId = (id: string) => /^[a-f0-9]{24}$/i.test(id);
const savedLocationName = (ref: LocationRef) => typeof ref === "object" ? ref?.name || ref?.label : undefined;

function locationName(ref: LocationRef, response: unknown) {
  const savedName = savedLocationName(ref);
  if (savedName) return savedName;
  const id = locationId(ref);
  if (!id) return "";
  const payload = response as { data?: { docs?: unknown; data?: { docs?: unknown } } } | undefined;
  const rows = extractDependentOptionRows(payload?.data?.data?.docs ?? payload?.data?.docs ?? response);
  const match = rows.find((row) => [row._id, row.id, row.code, row.loCode].includes(id) && !row.isDeleted);
  return match?.name || match?.label || (isLocationId(id) ? "" : id);
}

function OrderRouteEndpoint({ label, endpoint }: { label: "Origin" | "Destination"; endpoint: RouteEndpoint }) {
  const countryId = locationId(endpoint.country);
  const stateId = locationId(endpoint.state);
  const districtStateId = isLocationId(stateId) ? stateId : "";
  const portId = locationId(endpoint.port);
  const country = useQuery({
    queryKey: ["countries"],
    queryFn: ({ signal }) => getData(apiRoutes.country.getAll, { page: 1, limit: 300 }, { signal }),
    enabled: !savedLocationName(endpoint.country) && (isLocationId(countryId) || /^[a-z]{2}$/i.test(countryId)),
  });
  const state = useQuery({
    queryKey: ["states"],
    queryFn: ({ signal }) => getData(apiRoutes.state.getAll, { page: 1, limit: 500 }, { signal }),
    enabled: !savedLocationName(endpoint.state) && isLocationId(stateId),
  });
  const district = useQuery({
    queryKey: ["districts", districtStateId],
    queryFn: ({ signal }) => getData(apiRoutes.district.getAll, {
      page: 1, limit: districtStateId ? 500 : 2000, ...(districtStateId ? { state: [districtStateId] } : {}),
    }, { signal }),
    enabled: !savedLocationName(endpoint.district) && isLocationId(locationId(endpoint.district)),
  });
  const port = useQuery({
    queryKey: ["order-route-ports", countryId],
    queryFn: ({ signal }) => getData(apiRoutes.enquiry.seaPorts, { country: countryId, page: 1, limit: 300 }, { signal }),
    enabled: !savedLocationName(endpoint.port) && (isLocationId(portId) || (isLocationId(countryId) && Boolean(portId))),
  });
  const names = [
    locationName(endpoint.port, port.data),
    locationName(endpoint.district, district.data),
    locationName(endpoint.state, state.data),
    locationName(endpoint.country, country.data),
  ].filter(Boolean);
  const hasReferences = Object.values(endpoint).some(Boolean);
  const loading = [country, state, district, port].some((query) => query.isLoading);

  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-default-600">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground">
        {[...new Set(names)].join(", ") || (loading ? "Loading location…" : hasReferences ? "Location unavailable" : "Not specified")}
      </dd>
    </div>
  );
}

export function OrderOverviewPanel({ order, snapshot, isExternal }: { order: any; snapshot: any; isExternal: boolean }) {
  const product = snapshot?.product || order?.externalProduct || {};
  const commercial = snapshot?.commercial || {};
  const parties = snapshot?.parties || {
    buyer: order?.externalBuyer,
    supplier: order?.externalSeller,
  };
  const tradeParties = [
    { label: isExternal ? "Consignee (buyer)" : "Buyer", party: parties.buyer, email: isExternal ? order.externalBuyer?.email : undefined },
    { label: isExternal ? "Consignor (seller)" : "Supplier", party: parties.supplier, email: isExternal ? order.externalSeller?.email : undefined },
    { label: "Mediator", party: parties.mediator },
  ];
  const route = snapshot?.delivery?.executionContext || order?.executionContext || {};

  return (
    <section id="overview" aria-labelledby="order-overview-title" className="min-w-0 space-y-4">
      <h2 id="order-overview-title" className="text-xl font-bold tracking-tight">Deal overview</h2>
      <section aria-labelledby="order-route-title" className="rounded-xl bg-content1 px-4 py-4 sm:px-5">
        <h3 id="order-route-title" className="flex items-center gap-2 text-sm font-semibold">
          <FiMapPin aria-hidden="true" className="text-obaol-500" /> Route
        </h3>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <OrderRouteEndpoint label="Origin" endpoint={{ country: route.originCountry, state: route.originState, district: route.originDistrict, port: route.originPort }} />
          <OrderRouteEndpoint label="Destination" endpoint={{ country: route.destinationCountry, state: route.destinationState, district: route.destinationDistrict, port: route.destinationPort }} />
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 rounded-xl bg-content1 p-4 sm:p-5 xl:col-span-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black tracking-[0.18em] text-default-400">Product</p>
              <h3 className="mt-2 text-xl font-black text-foreground">{value(product.name, "Product not specified")}</h3>
              {product.variant && <p className="mt-1 text-sm font-semibold text-default-500">{product.variant}</p>}
            </div>
            <div className="rounded-2xl bg-obaol-500/10 p-3 text-obaol-600"><FiPackage size={22} /></div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div><p className="text-xs font-bold text-default-400">Quantity</p><p className="mt-1 font-black text-foreground">{value(product.quantity)} {value(product.unit, "")}</p></div>
            <div><p className="text-xs font-bold text-default-400">Unit rate</p><p className="mt-1 font-black text-foreground">{money(commercial.unitRate, commercial.currency)}</p></div>
            <div className="col-span-2"><p className="text-xs font-bold text-default-400">Agreed order value</p><p className="mt-1 text-2xl font-black text-obaol-600">{money(commercial.totalValue, commercial.currency)}</p></div>
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-content1 p-4 sm:p-5 xl:col-span-4">
          <p className="text-[10px] font-black tracking-[0.18em] text-default-400">Trade parties</p>
          <div className="mt-5 space-y-4">
            {tradeParties.filter(({ party, email }) => party || email).map(({ label, party, email }) => (
              <div key={label} className="grid gap-1">
                <span className="text-xs font-bold text-default-500">{label}</span>
                <span className="break-words text-sm font-semibold text-foreground">{value(party?.name)}</span>
                {email && <span className="break-words text-xs text-default-600">{email}</span>}
              </div>
            ))}
            {tradeParties.every(({ party, email }) => !party && !email) && <p className="text-sm text-default-500">No trade parties specified</p>}
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-content1 p-4 sm:p-5 xl:col-span-3">
          <p className="text-[10px] font-black tracking-[0.18em] text-default-400">Commitments</p>
          <div className="mt-5 space-y-4">
            <div><p className="text-xs font-bold text-default-400">Incoterm</p><p className="mt-1 font-black text-foreground">{value(commercial.incoterm)}</p></div>
            <div><p className="text-xs font-bold text-default-400">Payment term</p><p className="mt-1 font-black text-foreground">{value(commercial.paymentTerm)}</p></div>
            <div><p className="text-xs font-bold text-default-400">Delivery target</p><p className="mt-1 font-black text-foreground">{snapshot?.delivery?.commitmentDate ? dayjs(snapshot.delivery.commitmentDate).format("DD MMM YYYY") : "Not specified"}</p></div>
          </div>
        </div>
      </div>

      {(product.specifications || product.packagingSpecifications) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-divider bg-default-100/40 p-5"><p className="text-xs font-black text-default-400">PRODUCT SPECIFICATION</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{value(product.specifications)}</p></div>
          <div className="rounded-2xl border border-divider bg-default-100/40 p-5"><p className="text-xs font-black text-default-400">PACKAGING AGREEMENT</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{value(product.packagingSpecifications)}</p></div>
        </div>
      )}
    </section>
  );
}

export function OrderPaymentsPanel({ milestones, incoterm, paymentTerm, canManage, busy, onStatus }: { milestones: any[]; incoterm: string; paymentTerm: string; canManage: boolean; busy: boolean; onStatus: (index: number, status: "DUE" | "PAID") => void }) {
  const paid = milestones.filter((item) => item.status === "PAID").reduce((sum, item) => sum + Number(item.percent || 0), 0);
  const paymentAmount = (item: any) => Number.isFinite(Number(item?.amount))
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: String(item?.currency || "INR"), maximumFractionDigits: 2 }).format(Number(item.amount))
    : null;
  return (
    <section id="payments" aria-labelledby="order-payments-title" className="rounded-xl bg-content1 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h2 id="order-payments-title" className="mt-1 text-2xl font-black text-foreground">Payment milestones</h2><p className="mt-1 text-sm text-default-500">{incoterm} · {paymentTerm}</p></div>
        <div className="min-w-44"><div className="mb-2 flex justify-between text-xs font-bold"><span className="text-default-500">Paid</span><span>{paid}%</span></div><Progress aria-label="Payment progress" value={paid} color="success" /></div>
      </div>
      <div className="mt-6 space-y-3">
        {milestones.length === 0 ? <div className="rounded-2xl border border-dashed border-divider p-8 text-center text-sm text-default-500">No payment milestones are configured.</div> : milestones.map((item, index) => (
          <div key={`${item.label}-${index}`} className="flex flex-col gap-4 rounded-2xl border border-divider bg-default-100/30 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 rounded-full p-2 ${item.status === 'PAID' ? 'bg-success-500/15 text-success-600' : 'bg-warning-500/15 text-warning-600'}`}>{item.status === 'PAID' ? <FiCheck /> : <FiClock />}</div>
              <div><p className="font-black text-foreground">{item.label}</p><p className="mt-1 text-xs text-default-500">{item.dueAtStageKey ? `Due at ${String(item.dueAtStageKey).replaceAll('_', ' ')}` : item.dueAtDocType ? `Due after verified ${String(item.dueAtDocType).replaceAll('_', ' ')}` : 'Configured payment milestone'}</p></div>
            </div>
            <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-right"><span className="block text-lg font-black">{Number(item.percent || 0)}%</span>{paymentAmount(item) && <span className="block text-xs font-semibold text-default-500">{paymentAmount(item)}</span>}</span><Chip size="sm" color={item.status === 'PAID' ? 'success' : item.status === 'DUE' ? 'warning' : 'default'} variant="flat">{item.status || 'PENDING'}</Chip>{canManage && item.status === 'DUE' && <Button size="sm" color="success" variant="flat" isLoading={busy} onPress={() => onStatus(index, 'PAID')}>Mark paid</Button>}{canManage && item.status === 'PAID' && <Button size="sm" variant="light" isLoading={busy} onPress={() => onStatus(index, 'DUE')}>Reopen</Button>}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
