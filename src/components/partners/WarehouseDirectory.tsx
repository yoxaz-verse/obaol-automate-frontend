"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, CardBody, Chip, Input } from "@nextui-org/react";
import { DirectoryFilters, DirectoryResults } from "./DirectoryControls";
import AuthContext from "@/context/AuthContext";
import { getData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { showToastMessage } from "@/utils/utils";
import { FiLoader, FiMapPin, FiPhoneCall, FiSearch } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";
import type { WarehouseMapItem } from "@/components/Warehouse/WarehouseRentMap";
import { warehouseWhatsAppHref } from "@/utils/warehouseContact";

const WarehouseRentMap = dynamic(() => import("@/components/Warehouse/WarehouseRentMap"), {
  ssr: false,
  loading: () => <div className="h-[520px] w-full animate-pulse rounded-xl bg-default-100" />,
});

type Warehouse = {
  _id: string;
  name: string;
  address?: string;
  category?: "GENERAL" | "COLD_STORAGE" | "BONDED" | "AGRO";
  storageRatePerUnit?: number;
  unit?: "KG" | "MT";
  listingType?: "PRIVATE" | "RENTAL";
  isRentalActive?: boolean;
  isActive?: boolean;
  contactPhone?: string;
  contactPhoneSecondary?: string;
  whatsappPhone?: string;
  location?: {
    latitude?: number;
    longitude?: number;
    city?: string;
    state?: string;
  } | null;
};


type ApiListResponse<T> = {
  data?: {
    data?: T[];
  } | T[];
};

const toArrayData = <T,>(response: ApiListResponse<T> | null | undefined): T[] => {
  const direct = response?.data;
  if (Array.isArray(direct)) return direct;
  if (Array.isArray(direct?.data)) return direct.data;
  return [];
};

const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;
const SEARCH_RADIUS_KM = 100;

const CATEGORY_COLOR: Record<string, string> = {
  GENERAL: "#f59e0b",
  COLD_STORAGE: "#06b6d4",
  BONDED: "#8b5cf6",
  AGRO: "#22c55e",
};

type SearchPoint = { latitude: number; longitude: number; label: string };
type ViewMode = "map" | "cards";

const toRad = (deg: number) => (deg * Math.PI) / 180;
const haversineKm = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const aa =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 6371 * (2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa)));
};

const toErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error !== "object" || error === null) return fallback;
  const maybeResponse = (error as { response?: { data?: { message?: string } } }).response;
  return maybeResponse?.data?.message || fallback;
};

const toErrorStatus = (error: unknown) => {
  if (typeof error !== "object" || error === null) return 0;
  const status = (error as { response?: { status?: number } }).response?.status;
  return Number(status || 0);
};

const normalizeDialPhone = (value: string) => String(value || "").trim().replace(/[\s()-]/g, "");

export default function WarehouseDirectory() {
  const { user } = useContext(AuthContext);
  const roleLower = String(user?.role || "").toLowerCase();
  const isAdmin = roleLower === "admin";

  const [locationQuery, setLocationQuery] = useState("");
  const [appliedLocation, setAppliedLocation] = useState("");
  const [searchPoint, setSearchPoint] = useState<SearchPoint | null>(null);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("map");

  const {
    data: warehousesData,
    isLoading: isLoadingWarehouses,
    isError: isWarehousesError,
    error: warehousesError,
    refetch: refetchWarehouses,
  } = useQuery({
    queryKey: ["warehouse-rentals-directory", roleLower, user?.id],
    queryFn: async () => {
      const res: any = await getData(apiRoutes.warehouses.list, { page: 1, limit: 100 });
      return toArrayData<Warehouse>(res);
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const rentalWarehouses = useMemo(() => {
    const list: Warehouse[] = Array.isArray(warehousesData) ? warehousesData : [];
    return list.filter((w) => w?.listingType === "RENTAL" && w?.isRentalActive !== false);
  }, [warehousesData]);

  const mappableWarehouses = useMemo(() => {
    return rentalWarehouses.filter((warehouse) => {
      const location = warehouse.location;
      if (location?.latitude == null || location.longitude == null) return false;
      const lat = Number(location.latitude);
      const lng = Number(location.longitude);
      return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    });
  }, [rentalWarehouses]);

  const filteredWarehouses = useMemo(() => {
    if (!searchPoint) return rentalWarehouses;
    return mappableWarehouses.filter((warehouse) => {
      const lat = Number(warehouse?.location?.latitude);
      const lng = Number(warehouse?.location?.longitude);
      const distance = haversineKm(searchPoint.latitude, searchPoint.longitude, lat, lng);
      return distance <= SEARCH_RADIUS_KM;
    });
  }, [mappableWarehouses, rentalWarehouses, searchPoint]);

  const mapWarehouses: WarehouseMapItem[] = useMemo(
    () =>
      (searchPoint ? filteredWarehouses : mappableWarehouses).map((warehouse) => ({
        _id: String(warehouse._id || ""),
        name: warehouse.name,
        category: warehouse.category,
        storageRatePerUnit: warehouse.storageRatePerUnit,
        unit: warehouse.unit,
        contactPhone: warehouse.contactPhone,
        contactPhoneSecondary: warehouse.contactPhoneSecondary,
        whatsappPhone: warehouse.whatsappPhone,
        location: warehouse.location,
      })),
    [filteredWarehouses, mappableWarehouses, searchPoint]
  );

  const geocodeLocation = async (query: string): Promise<SearchPoint | null> => {
    const q = String(query || "").trim();
    if (!q) return null;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = Number(data[0]?.lat);
    const lon = Number(data[0]?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return {
      latitude: lat,
      longitude: lon,
      label: String(data[0]?.display_name || q),
    };
  };

  const handleLocationSearch = async () => {
    const q = String(locationQuery || "").trim();
    if (!q) {
      setSearchPoint(null);
      setAppliedLocation("");
      return true;
    }
    try {
      setIsSearchingLocation(true);
      const result = await geocodeLocation(q);
      if (!result) {
        showToastMessage({ type: "warning", message: "Location not found. Try a more specific area." });
        return false;
      }
      setSearchPoint(result);
      setAppliedLocation(q);
      return true;
    } catch {
      showToastMessage({ type: "warning", message: "Unable to search location right now." });
      return false;
    } finally {
      setIsSearchingLocation(false);
    }
  };

  const handleContact = (warehouse: { name: string; contactPhone?: string }) => {
    const phone = String(warehouse.contactPhone || "").trim();
    if (!phone) {
      showToastMessage({ type: "warning", message: "Contact number is not available for this warehouse yet." });
      return;
    }
    const dialPhone = normalizeDialPhone(phone);
    if (typeof window !== "undefined") {
      window.location.href = `tel:${dialPhone}`;
    }
    showToastMessage({ type: "success", message: `Calling ${warehouse.name}: ${phone}` });
  };

  const warehousesErrorStatus = toErrorStatus(warehousesError);
  const warehousesErrorMessage =
    warehousesErrorStatus === 403
      ? "Access denied for your role."
      : toErrorMessage(warehousesError, "Unable to load warehouse contact listings right now.");
  const [isWarehouseLoadSlow, setIsWarehouseLoadSlow] = useState(false);

  useEffect(() => {
    if (!isLoadingWarehouses) {
      setIsWarehouseLoadSlow(false);
      return;
    }
    const t = window.setTimeout(() => setIsWarehouseLoadSlow(true), 3500);
    return () => window.clearTimeout(t);
  }, [isLoadingWarehouses]);

  const renderDirectoryState = () => {
    if (isLoadingWarehouses) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 border border-dashed border-default-300 rounded-3xl">
          <FiLoader className="mb-4 animate-spin text-obaol-700 dark:text-obaol-300" size={24} />
          <span className="text-sm font-semibold text-default-500">Loading warehouses…</span>
          {isWarehouseLoadSlow ? (
            <div className="mt-4 flex flex-col items-center gap-3">
              <span className="text-[11px] text-default-400">Still loading. You can retry now.</span>
              <Button size="sm" color="primary" variant="flat" onPress={() => refetchWarehouses()}>
                Retry
              </Button>
            </div>
          ) : null}
        </motion.div>
      );
    }

    if (isWarehousesError) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 border border-dashed border-danger-500/30 rounded-3xl text-center px-6">
          <span className="text-sm font-semibold text-danger-500">{warehousesErrorMessage}</span>
        </motion.div>
      );
    }

    if (filteredWarehouses.length === 0) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 border border-dashed border-default-300 rounded-3xl text-center px-6">
          <span className="text-sm font-semibold text-default-500">No warehouses match these filters.</span>
        </motion.div>
      );
    }

    return null;
  };

  const renderWarehouseCard = (warehouse: Warehouse, idx: number) => {
    const color = CATEGORY_COLOR[warehouse.category || "GENERAL"];
    const whatsAppHref = warehouseWhatsAppHref(warehouse.name, warehouse.whatsappPhone);

    return (
      <motion.div key={warehouse._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04, duration: 0.22 }} whileHover={{ y: -1 }}>
        <Card className="group h-full overflow-hidden rounded-2xl border border-default-200/70 bg-content1/90 shadow-sm transition-all hover:bg-content2/70 hover:border-default-300 dark:border-default-100/20 dark:bg-content1/40">
          <CardBody className="p-6">
            <div className="flex justify-between items-start gap-4">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-2.5 h-2.5 rounded-full mt-2 shrink-0" style={{ background: color, boxShadow: `0 0 0 4px ${color}22` }} />
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold tracking-tight text-foreground group-hover:text-obaol-400 transition-colors truncate">{warehouse.name}</h3>
                  <div className="mt-2 flex items-center gap-2 text-default-400 min-w-0">
                    <FiMapPin size={13} className="text-default-500 shrink-0" />
                    <span className="text-sm truncate">{warehouse.address || "Location not specified"}</span>
                  </div>
                </div>
              </div>
              <Chip size="sm" variant="flat" className="border border-default-200 bg-default-100 px-2 text-[10px] font-bold tracking-wide" color="primary">
                Available
              </Chip>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 mb-4">
              <div className="rounded-xl border border-default-200/70 bg-content2/60 p-3">
                <div className="text-[11px] font-semibold text-default-400 mb-1">Category</div>
                <div className="text-sm font-semibold text-foreground">{(warehouse.category || "GENERAL").replace("_", " ")}</div>
              </div>
              <div className="rounded-xl border border-default-200/70 bg-content2/60 p-3">
                <div className="text-[11px] font-semibold text-default-400 mb-1">Rate</div>
                <div className="text-sm font-semibold text-obaol-400">
                  {warehouse.storageRatePerUnit ?? "0"} <span className="text-default-400 font-medium">{warehouse.unit || "MT"}</span>
                </div>
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-default-200/70 bg-content2/60 p-3">
              <div className="text-[11px] font-semibold text-default-400 mb-1">Contact</div>
              <div className="text-sm font-semibold text-foreground">{warehouse.contactPhone || "Not available yet"}</div>
              {warehouse.contactPhoneSecondary ? <div className="text-xs text-default-500 mt-1">Alt: {warehouse.contactPhoneSecondary}</div> : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button
                color="primary"
                size="md"
                fullWidth
                isDisabled={!warehouse.contactPhone}
                onPress={() => handleContact(warehouse)}
                className="font-bold tracking-wide text-sm rounded-xl h-11"
                startContent={<FiPhoneCall />}
              >
                Contact
              </Button>
              {whatsAppHref ? (
                <Button
                  as="a"
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  color="success"
                  variant="flat"
                  size="md"
                  fullWidth
                  className="font-bold tracking-wide text-sm rounded-xl h-11"
                  startContent={<FaWhatsapp />}
                >
                  Contact on WhatsApp
                </Button>
              ) : null}
              {isAdmin ? (
                <Button color="default" variant="bordered" size="md" fullWidth isDisabled className="font-bold tracking-wide text-sm rounded-xl h-11">
                  Book Now (Coming Soon)
                </Button>
              ) : null}
            </div>
          </CardBody>
        </Card>
      </motion.div>
    );
  };

  return (
    <>
      <DirectoryFilters
        title="Filter warehouse network"
        hint="Search by city, district, or state to find nearby warehouses."
        count={appliedLocation ? 1 : 0}
        onApply={handleLocationSearch}
        busy={isSearchingLocation}
        onClear={() => { setLocationQuery(""); setAppliedLocation(""); setSearchPoint(null); }}
      >
        <Input label="Location" placeholder="Search city, district, or state" variant="bordered"
          value={locationQuery} onValueChange={setLocationQuery} startContent={<FiSearch />}
        />
      </DirectoryFilters>
      <DirectoryResults title="Warehouse network" singular="warehouse" total={filteredWarehouses.length}
        markers={mapWarehouses.length} view={viewMode} onViewChange={setViewMode}
      />
      {renderDirectoryState() || (viewMode === "map" && mapWarehouses.length > 0 ? (
        <div className="themed-map-frame h-[520px]">
          <WarehouseRentMap center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} searchPoint={searchPoint}
            warehouses={mapWarehouses} onContact={handleContact} showBookNow={isAdmin}
          />
        </div>
      ) : (
        <>
          {viewMode === "map" && <p className="text-sm text-default-500">These warehouses do not have map locations and are shown as cards.</p>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredWarehouses.map(renderWarehouseCard)}
          </div>
        </>
      ))}
    </>
  );
}
