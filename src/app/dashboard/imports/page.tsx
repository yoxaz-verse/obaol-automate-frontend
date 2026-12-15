"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import RevealImage from "@/components/ui/RevealImage";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Autocomplete,
  AutocompleteItem,
  Select,
  SelectItem,
  Chip,
} from "@nextui-org/react";
import { Tabs, Tab } from "@nextui-org/react";
import AuthContext from "@/context/AuthContext";
import { deleteDataBody, getData, patchData, postData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { DEFAULT_STALE_TIME, extractList, useImportReservations, useImportsList } from "@/core/data";
import Title from "@/components/titles";
import { DashboardGridSkeleton } from "@/components/ui/DashboardSkeleton";
import { AppButton } from "@/components/ui/AppButton";
import { useDashboardNavigation } from "@/context/DashboardNavigationContext";
import { showToastMessage } from "@/utils/utils";
import { useCompanyAccess } from "@/utils/companyAccess";
import { getDashboardRouteLabel } from "@/utils/dashboardAccess";
import { formatImportReservationDate, getImportReservationPresentation } from "@/utils/importReservationPresentation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FiPackage, 
  FiMapPin, 
  FiCalendar, 
  FiPlus, 
  FiTrendingUp, 
  FiMoreVertical, 
  FiClock, 
  FiArrowRight,
  FiUser,
  FiBriefcase,
  FiLock,
  FiActivity,
  FiTruck,
  FiEdit3,
  FiX,
  FiExternalLink,
  FiCheck
} from "react-icons/fi";
import { 
  LuFileCheck, 
  LuShip, 
  LuPackage, 
  LuCalendar, 
  LuChevronRight,
  LuTrash2,
  LuClock,
  LuCheck,
  LuLoader,
  LuMapPin,
  LuShieldCheck
} from "react-icons/lu";

type ImportTab = "all" | "mine" | "reservations";

export function ImportsWorkspace({ mode = "all" }: { mode?: ImportTab }) {
  const isValidObjectId = (value: any) => /^[a-f0-9]{24}$/i.test(String(value || "").trim());
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { navigate, prefetch } = useDashboardNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const roleLower = String(user?.role || "").toLowerCase();
  const reservationPageLabel = getDashboardRouteLabel("/dashboard/imports/reservations", roleLower);
  const { actionsAllowed } = useCompanyAccess();
  const canCreate = (roleLower !== "associate" || actionsAllowed) && (roleLower === "associate" || roleLower === "admin" || roleLower === "operator" || roleLower === "team");
  const needsCompanySelect = roleLower === "admin" || roleLower === "operator" || roleLower === "team";
  const canSetCommission = roleLower === "admin" || roleLower === "operator" || roleLower === "team";
  const canEditAny = roleLower === "admin" || roleLower === "operator" || roleLower === "team";
  const canReserve = (roleLower !== "associate" || actionsAllowed) && (roleLower === "associate" || roleLower === "admin" || roleLower === "operator" || roleLower === "team");
  const canEditListing = (listing: any) => {
    if (roleLower === "admin") return true;
    if (roleLower === "operator" || roleLower === "team") {
      const assignedOperator = listing?.importerCompanyId?.assignedOperator;
      return String(assignedOperator || "") === String(user?.id || "");
    }
    if (roleLower === "associate") {
      if (!actionsAllowed) return false;
      return String(listing?.importerAssociateId?._id || listing?.importerAssociateId || "") === String(user?.id || "");
    }
    return false;
  };
  const canSyncReserves = (listing: any) => {
    if (roleLower === "admin") return true;
    if (roleLower === "associate") {
      if (!actionsAllowed) return false;
      return String(listing?.importerAssociateId?._id || listing?.importerAssociateId || "") === String(user?.id || "");
    }
    return false;
  };
  const associateCompanyId = String(user?.associateCompanyId || "");
  const reserveNeedsCompany = needsCompanySelect;

  const activeTab: ImportTab = mode;
  useEffect(() => {
    if (pathname !== "/dashboard/imports") return;
    const legacy = searchParams.get("tab") || (typeof window !== "undefined" ? window.location.hash.replace("#", "") : "");
    if (legacy === "mine") router.replace("/dashboard/imports/my-listings");
    if (legacy === "reservations") router.replace("/dashboard/imports/reservations");
  }, [pathname, router, searchParams]);
  const [createOpen, setCreateOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editReservationOpen, setEditReservationOpen] = useState(false);
  const [deleteReservationOpen, setDeleteReservationOpen] = useState(false);
  const [deleteAuthorization, setDeleteAuthorization] = useState<{ id: string; maskedEmail: string } | null>(null);
  const [deleteOtp, setDeleteOtp] = useState("");
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [selectedReservation, setSelectedReservation] = useState<any>(null);
  const [pendingReservationId, setPendingReservationId] = useState<string | null>(null);
  const [closingListingId, setClosingListingId] = useState<string | null>(null);
  const [lockErrorById, setLockErrorById] = useState<Record<string, string>>({});
  const [actionErrorById, setActionErrorById] = useState<Record<string, string>>({});
  const [redirectingEnquiryId, setRedirectingEnquiryId] = useState<string | null>(null);
  const isFormOpen = createOpen || editOpen || reserveOpen;

  const [createForm, setCreateForm] = useState({
    productId: "",
    productVariant: "",
    totalQuantity: "",
    quantityUnit: "MT",
    price: "",
    priceUnit: "KG",
    adminCommission: "",
    expectedArrivalDate: "",
    arrivalWindowDays: "",
    portId: "",
    portName: "",
    importerCompanyId: "",
  });

  const [editForm, setEditForm] = useState({
    productId: "",
    productVariant: "",
    totalQuantity: "",
    quantityUnit: "MT",
    price: "",
    priceUnit: "KG",
    adminCommission: "",
    expectedArrivalDate: "",
    arrivalWindowDays: "",
    portId: "",
    portName: "",
    importerCompanyId: "",
  });

  const [reserveQty, setReserveQty] = useState("");
  const [reserveCompanyId, setReserveCompanyId] = useState("");
  const [editReservationQty, setEditReservationQty] = useState("");
  const [reserveFeedback, setReserveFeedback] = useState("");
  const [reserveStatus, setReserveStatus] = useState<"idle" | "success" | "error">("idle");
  const reserveSameCompany =
    !!reserveCompanyId &&
    String(reserveCompanyId) === String(selectedListing?.importerCompanyId?._id || selectedListing?.importerCompanyId || "");

  const {
    data: importsResponse,
    isLoading: importsLoading,
    isError: importsError,
    refetch: refetchImports,
  } = useImportsList(
    {
      mine: activeTab === "mine",
      limit: 20,
    },
    { enabled: true }
  );

  const {
    data: reservationsResponse,
    isLoading: reservationsLoading,
    isError: reservationsError,
    refetch: refetchReservations,
  } = useImportReservations(
    {
      mine: activeTab === "reservations",
      listingId: selectedListing?._id,
      limit: 20,
    },
    { enabled: activeTab === "reservations" || !!selectedListing?._id }
  );

  const imports = importsResponse?.list ?? extractList(importsResponse?.raw ?? importsResponse);
  const reservations = reservationsResponse?.list ?? extractList(reservationsResponse?.raw ?? reservationsResponse);
  const resolveReservationStatus = (reservation: any) =>
    String(reservation?.reservationStatus || reservation?.status || "PENDING").toUpperCase();
  const reservationToneClasses = (tone: ReturnType<typeof getImportReservationPresentation>["tone"]) => {
    if (tone === "success") return "border-success-500/20 bg-success-500/10 text-success-600 dark:text-success-400";
    if (tone === "danger") return "border-danger-500/20 bg-danger-500/10 text-danger-600 dark:text-danger-400";
    if (tone === "neutral") return "border-default-300 bg-default-100 text-default-600 dark:border-white/10 dark:bg-white/5 dark:text-default-300";
    return "border-obaol-500/20 bg-obaol-500/10 text-obaol-700 dark:text-obaol-300";
  };
  const resolveImportStatus = (listing: any) =>
    String(listing?.importStatus || "LISTED").toUpperCase();
  const isTerminalListing = (listing: any) => String(listing?.status || "").toUpperCase() === "CLOSED";
  const importFlowLabels: Record<string, string> = {
    DRAFT: "Draft",
    LISTED: "Listed",
    RESERVED: "Reserved",
    APPROVED: "Approved",
    LOCKED: "Locked",
    ENQUIRY_CREATED: "Enquiry Created",
  };

  const { data: countriesResponse } = useQuery({
    queryKey: ["countries"],
    queryFn: () => getData(apiRoutes.country.getAll, { limit: 200 }),
    enabled: isFormOpen,
    staleTime: DEFAULT_STALE_TIME,
    refetchOnWindowFocus: false,
  });
  const countries = extractList(countriesResponse?.data);
  const india = useMemo(() => countries.find((c: any) => String(c?.name || "").toLowerCase() === "india"), [countries]);

  const { data: portsResponse } = useQuery({
    queryKey: ["sea-ports", india?._id],
    queryFn: () => getData(apiRoutes.enquiry.seaPorts, { country: india?._id, limit: 500 }),
    enabled: !!india?._id && isFormOpen,
    staleTime: DEFAULT_STALE_TIME,
    refetchOnWindowFocus: false,
  });
  const ports = extractList(portsResponse?.data);

  const { data: productsResponse } = useQuery({
    queryKey: ["products"],
    queryFn: () => getData(apiRoutes.product.getAll, { limit: 200 }),
    enabled: isFormOpen,
    staleTime: DEFAULT_STALE_TIME,
    refetchOnWindowFocus: false,
  });
  const products = extractList(productsResponse?.data);
  const sortedProducts = useMemo(
    () =>
      [...products].sort((left: any, right: any) =>
        String(left?.name || "").localeCompare(String(right?.name || ""), undefined, {
          sensitivity: "base",
          numeric: true,
        })
      ),
    [products]
  );

  const { data: companiesResponse } = useQuery({
    queryKey: ["associate-companies"],
    queryFn: () => getData(apiRoutes.associateCompany.getAll, { limit: 200 }),
    enabled: isFormOpen,
    staleTime: DEFAULT_STALE_TIME,
    refetchOnWindowFocus: false,
  });
  const companies = extractList(companiesResponse?.data);

  const { data: variantsResponse } = useQuery({
    queryKey: ["product-variants", createForm.productId],
    queryFn: () =>
      getData(apiRoutes.productVariant.getAll, {
        limit: 200,
        product: createForm.productId || undefined,
      }),
    enabled: !!createForm.productId && isFormOpen,
    staleTime: DEFAULT_STALE_TIME,
    refetchOnWindowFocus: false,
  });
  const variants = extractList(variantsResponse?.data);

  const createMutation = useMutation({
    mutationFn: (payload: any) => postData(apiRoutes.imports.create, payload),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Import listing created." });
      setCreateOpen(false);
      setCreateForm({
        productId: "",
        productVariant: "",
        totalQuantity: "",
        quantityUnit: "MT",
        price: "",
        priceUnit: "KG",
        adminCommission: "",
        expectedArrivalDate: "",
        arrivalWindowDays: "",
        portId: "",
        portName: "",
        importerCompanyId: "",
      });
      queryClient.invalidateQueries({ queryKey: ["imports"] });
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to create listing.",
      });
    },
  });

  const reserveMutation = useMutation({
    mutationFn: (payload: any) => postData(apiRoutes.imports.reserve(payload.id), payload.data),
    onSuccess: (response: any) => {
      const updatedExisting = Boolean(response?.data?.meta?.updatedExisting);
      const message = updatedExisting
        ? "Reservation updated. Waiting for buyer approval."
        : "Quantity reserved. Waiting for buyer approval.";
      showToastMessage({ type: "success", message });
      setReserveFeedback(
        updatedExisting
          ? "Your existing reservation has been updated. The buyer will review your updated request."
          : "Your quantity is being reserved. The buyer will approve your request."
      );
      setReserveStatus("success");
      setReserveQty("");
      setReserveCompanyId("");
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to reserve quantity.";
      setReserveFeedback(message);
      setReserveStatus("error");
      showToastMessage({
        type: "error",
        message,
      });
    },
  });

  const editReservationMutation = useMutation({
    mutationFn: (payload: { listingId: string; reservationId: string; quantityRequested: number }) =>
      patchData(apiRoutes.imports.reservationEdit(payload.listingId, payload.reservationId), {
        quantityRequested: payload.quantityRequested,
      }),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Reservation updated." });
      setEditReservationOpen(false);
      setEditReservationQty("");
      setSelectedReservation(null);
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to update reservation.",
      });
    },
  });

  const cancelReservationMutation = useMutation({
    mutationFn: (payload: { listingId: string; reservationId: string }) =>
      patchData(apiRoutes.imports.reservationCancel(payload.listingId, payload.reservationId), {}),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Reservation cancelled." });
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to cancel reservation.",
      });
    },
  });

  const lockReservationMutation = useMutation({
    mutationFn: (payload: { listingId: string; reservationId: string }) =>
      patchData(apiRoutes.imports.reservationLock(payload.listingId, payload.reservationId), {}),
    onSuccess: (response: any) => {
      showToastMessage({ type: "success", message: "Reservation locked. Enquiry created." });
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
      setPendingReservationId(null);
      const linked = response?.data?.data?.linkedEnquiryId;
      const enquiryId = String(typeof linked === "string" ? linked : linked?._id || "").trim();
      if (isValidObjectId(enquiryId)) {
        if (response?.config?.data) {
          try {
            const parsed = JSON.parse(response.config.data);
            if (parsed?.reservationId) setRedirectingEnquiryId(parsed.reservationId);
          } catch (e) {}
        }
        router.push(`/dashboard/enquiries/${enquiryId}`);
      } else {
        showToastMessage({ type: "info", message: "Enquiry created, but a valid enquiry link was not returned. Please check the Enquiries list." });
      }
      // Clear any inline error for this reservation
      if (response?.config?.data) {
        try {
          const parsed = JSON.parse(response.config.data);
          if (parsed?.reservationId) {
            setLockErrorById((prev) => ({ ...prev, [parsed.reservationId]: "" }));
          }
        } catch {
          // ignore
        }
      }
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Failed to lock reservation.";
      showToastMessage({
        type: "error",
        message,
      });
      if (pendingReservationId) {
        setLockErrorById((prev) => ({ ...prev, [pendingReservationId]: message }));
      }
      setPendingReservationId(null);
      try {
        const parsed = typeof error?.config?.data === "string" ? JSON.parse(error.config.data) : error?.config?.data;
        if (parsed?.reservationId) {
          setLockErrorById((prev) => ({ ...prev, [parsed.reservationId]: message }));
        }
      } catch {
        // ignore
      }
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (id: string) => patchData(apiRoutes.importReservations.accept(id), {}),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Reservation approved. Lock to create enquiry." });
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
      setPendingReservationId(null);
    },
    onError: (error: any) => {
      console.error("Accept Mutation Error:", error);
      const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
      showToastMessage({
        type: "error",
        message: serverMessage || "Failed to accept reservation. Check console for details.",
      });
      if (pendingReservationId) {
        setActionErrorById((prev) => ({
          ...prev,
          [pendingReservationId]: serverMessage || "Failed to accept reservation.",
        }));
      }
      setPendingReservationId(null);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => patchData(apiRoutes.importReservations.reject(id), {}),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Reservation rejected." });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
      setPendingReservationId(null);
    },
    onError: (error: any) => {
      console.error("Reject Mutation Error:", error);
      const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
      showToastMessage({
        type: "error",
        message: serverMessage || "Failed to reject reservation.",
      });
      if (pendingReservationId) {
        setActionErrorById((prev) => ({
          ...prev,
          [pendingReservationId]: serverMessage || "Failed to reject reservation.",
        }));
      }
      setPendingReservationId(null);
    },
  });

  const requestDeleteVerificationMutation = useMutation({
    mutationFn: async (reservationId: string) => {
      const created = await postData("/authorization-intents", {
        action: "IMPORT_RESERVATION_DELETE",
        payload: { reservationId },
        idempotencyKey: crypto.randomUUID(),
      });
      const id = String(created.data.data.id);
      const sent = await postData(`/authorization-intents/${id}/otp`, {});
      return { id, maskedEmail: String(sent.data.data.maskedEmail || "your verified email") };
    },
    onSuccess: setDeleteAuthorization,
    onError: (error: any) => showToastMessage({
      type: "error",
      message: error?.response?.data?.message || "Could not send the verification code.",
    }),
  });

  const deleteReservationMutation = useMutation({
    mutationFn: async (payload: { id: string; authorizationIntentId: string; code: string }) => {
      await postData(`/authorization-intents/${payload.authorizationIntentId}/otp/verify`, { code: payload.code });
      return deleteDataBody(apiRoutes.importReservations.delete(payload.id), {}, {
        authorizationIntentId: payload.authorizationIntentId,
      });
    },
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Reservation deleted." });
      setDeleteReservationOpen(false);
      setDeleteAuthorization(null);
      setDeleteOtp("");
      setSelectedReservation(null);
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      queryClient.invalidateQueries({ queryKey: ["import-reservations"] });
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to delete reservation.",
      });
    },
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) => patchData(apiRoutes.imports.close(id), {}),
    onSuccess: (_response: any, id: string) => {
      queryClient.setQueriesData({ queryKey: ["imports"] }, (old: any) => {
        if (!old) return old;
        const nextList = extractList(old).filter((item: any) => String(item?._id || "") !== String(id));
        if (Array.isArray(old)) return nextList;
        if (old?.list && Array.isArray(old.list)) return { ...old, list: nextList };
        if (Array.isArray(old?.data?.data?.data)) {
          return {
            ...old,
            data: {
              ...old.data,
              data: {
                ...old.data.data,
                data: nextList,
              },
            },
          };
        }
        return old;
      });
      showToastMessage({ type: "success", message: "Listing terminated and removed from active listings." });
      queryClient.invalidateQueries({ queryKey: ["imports"] });
      setClosingListingId(null);
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to terminate listing.",
      });
      setClosingListingId(null);
    },
  });


  const canViewSensitive = (listing: any) => {
    if (typeof listing?.canViewCommission === "boolean") return listing.canViewCommission;
    if (roleLower === "admin") return true;
    if (roleLower === "operator" || roleLower === "team") {
      const assignedOperator = listing?.importerCompanyId?.assignedOperator;
      return String(assignedOperator || "") === String(user?.id || "");
    }
    if (roleLower === "associate") {
      const importerCompanyId = String(listing?.importerCompanyId?._id || listing?.importerCompanyId || "");
      return Boolean(associateCompanyId && importerCompanyId && importerCompanyId === associateCompanyId);
    }
    return false;
  };

  const canViewImporter = (listing: any) => {
    if (typeof listing?.canViewImporter === "boolean") return listing.canViewImporter;
    return canViewSensitive(listing);
  };

  const maxReservableQty = useMemo(() => {
    if (!selectedListing) return 0;
    return Math.max(0, Number(selectedListing.availableQuantity || 0));
  }, [selectedListing]);

  const getDisplayPrice = (listing: any) => {
    if (listing?.displayPrice !== undefined && listing?.displayPrice !== null) {
      return listing.displayPrice;
    }
    return Number(listing?.price || 0);
  };

  const editMutation = useMutation({
    mutationFn: (payload: { id: string; data: any }) => patchData(apiRoutes.imports.update(payload.id), payload.data),
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Import listing updated." });
      setEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ["imports"] });
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to update listing.",
      });
    },
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex flex-col items-center justify-start min-h-screen p-6 md:p-12 bg-background overflow-hidden"
    >
      {/* --- CINEMATIC LOGISTICS BACKGROUND --- */}
      <div className="absolute inset-0 pointer-events-none z-0">
         <RevealImage
            src="/high_tech_logistics_bg_png_1774979381331.png" 
            alt="" 
            fill
            sizes="100vw"
            className="object-cover opacity-[0.03] dark:opacity-[0.05] grayscale mix-blend-luminosity scale-110"
         />
         <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      </div>

      {/* --- AMBIENT DECO --- */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-obaol-500/[0.02] rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-obaol-500/[0.01] rounded-full blur-[120px] pointer-events-none" />
      <div className="relative z-10 w-full max-w-[1500px]">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-obaol-500/5 border border-obaol-500/20 backdrop-blur-md shadow-sm">
                <div className="relative">
                  <div className="w-2 h-2 bg-obaol-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(207,152,60,0.6)]" />
                  <div className="absolute -inset-1 bg-obaol-500/20 rounded-full blur-sm" />
                </div>
                <span className="text-[11px] font-black tracking-[0.25em]  text-obaol-600 dark:text-obaol-500">Imports to India</span>
                <div className="h-4 w-px bg-obaol-500/30 mx-1" />
                <div className="flex items-center gap-2 text-[9px] font-black text-obaol-600 bg-obaol-500/10 px-2.5 py-0.5 rounded-lg border border-obaol-500/10">
                  <span className="tracking-tighter italic">INBOUND</span>
                  <div className="w-1 h-1 rounded-full bg-obaol-500" />
                  <span>IND</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                 <Title title="Import Listings" visuallyHidden />
              </div>
              <p className="text-default-500 text-xs font-semibold tracking-tight max-w-lg opacity-90 leading-relaxed mt-1">
                Unified logistics portal for incoming shipments, inventory reserves, and network-wide trade synchronization for the Indian market.
              </p>
            </div>
            
            {/* Decal: Global Stream */}
          </div>

          {canCreate && activeTab === "mine" && (
             <Button 
                size="md"
                className="h-11 rounded-xl font-bold  tracking-wider text-[11px] bg-warning text-black shadow-md hover:scale-105 active:scale-95 transition-all px-8"
                onClick={() => setCreateOpen(true)}
                startContent={<FiPlus size={18} />}
             >
                Create Listing
             </Button>
          )}
        </header>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-divider/40 pb-2">
            <Tabs
              aria-label="Import tabs"
              selectedKey={activeTab}
              onSelectionChange={(key) => navigate(key === "mine" ? "/dashboard/imports/my-listings" : key === "reservations" ? "/dashboard/imports/reservations" : "/dashboard/imports")}
              onMouseEnter={() => {
                prefetch("/dashboard/imports");
                prefetch("/dashboard/imports/my-listings");
                prefetch("/dashboard/imports/reservations");
              }}
              variant="underlined"
              color="warning"
              classNames={{
                base: "import-workspace-tabs",
                tabList: "gap-12 relative rounded-none p-0",
                cursor: "bg-warning w-full h-[3px] rounded-t-full shadow-[0_-1px_10px_rgba(var(--nextui-warning),0.4)]",
                tab: "max-w-fit px-4 h-14",
                tabContent: "font-semibold  tracking-wider text-[11px] text-default-400 group-data-[selected=true]:text-warning group-data-[selected=true]:scale-105 transition-transform"
              }}
            >
              <Tab key="all" title="Import Opportunities" />
              <Tab key="mine" title="My Import Listings" />
              <Tab key="reservations" title={reservationPageLabel} />
            </Tabs>
          </div>


          <AnimatePresence mode="wait">
            {activeTab !== "reservations" && importsLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <DashboardGridSkeleton />
              </motion.div>
            )}

            {activeTab === "reservations" && reservationsLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <DashboardGridSkeleton cards={4} />
              </motion.div>
            )}

            {activeTab !== "reservations" && importsError && !importsLoading && (
              <div role="alert" className="rounded-2xl border border-danger-500/25 bg-danger-500/10 p-6 text-sm text-danger-700 dark:text-danger-300">
                <p className="font-semibold">We could not load these import listings.</p>
                <Button className="mt-4" size="sm" variant="bordered" color="danger" onPress={() => void refetchImports()}>Try again</Button>
              </div>
            )}

            {activeTab === "reservations" && reservationsError && !reservationsLoading && (
              <div role="alert" className="rounded-2xl border border-danger-500/25 bg-danger-500/10 p-6 text-sm text-danger-700 dark:text-danger-300">
                <p className="font-semibold">We could not load {reservationPageLabel.toLowerCase()}.</p>
                <Button className="mt-4" size="sm" variant="bordered" color="danger" onPress={() => void refetchReservations()}>Try again</Button>
              </div>
            )}

            {activeTab !== "reservations" && !importsLoading && !importsError && (
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8"
              >
                {imports.map((listing: any, idx: number) => (
                  <motion.div
                    key={listing._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="rounded-[2.5rem] bg-content1 dark:bg-content1 border border-default-300 dark:border-white/20 shadow-none overflow-hidden group hover:border-obaol-500/30 transition-all duration-500 h-full">
                      <CardHeader className="flex flex-col gap-4 p-8 pb-4">
                        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                          <div className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-[9px] font-bold  tracking-wider text-obaol-500">Import Details</span>
                            <h4 className="line-clamp-2 break-words text-lg font-bold  tracking-tight text-foreground">
                              {listing.commodityName}
                            </h4>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-2">
                             <div className="flex max-w-[9rem] items-center gap-2 rounded-full border border-obaol-500/20 bg-obaol-500/10 px-3 py-1 shadow-sm">
                                <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-obaol-500" />
                                <span className="truncate text-[9px] font-bold  tracking-widest text-warning-500">{listing.status}</span>
                                <div className="h-2.5 w-px bg-obaol-500/30 mx-0.5" />
                                <span className="text-[8px] font-black text-obaol-600 dark:text-obaol-500  tracking-tighter italic">IND</span>
                             </div>
                          </div>
                        </div>

                        <div className="grid w-full grid-cols-1 gap-3 text-default-400 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                           <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-foreground/5 bg-foreground/[0.03] px-3 py-1.5 shadow-sm">
                             <LuMapPin size={12} className="shrink-0 text-obaol-500/50" />
                             <span className="min-w-0 flex-1 truncate text-[9px] font-black  tracking-[0.2em]">{listing.portName || "Port TBD"}</span>
                             <div className="h-1 w-1 shrink-0 rounded-full bg-obaol-500/30" />
                             <span className="shrink-0 text-[8px] font-black  tracking-tighter text-obaol-600/60">IND</span>
                           </div>
                           <div className="flex shrink-0 items-center gap-2">
                             <LuClock size={14} className="shrink-0 text-obaol-500/50" />
                             <span className="whitespace-nowrap text-[10px] font-bold  tracking-widest">
                                ETA {listing.expectedArrivalDate ? new Date(listing.expectedArrivalDate).toLocaleDateString() : "TBD"}
                             </span>
                           </div>
                        </div>
                      </CardHeader>

                      <CardBody className="px-8 pb-8 pt-4 flex flex-col gap-8">
                        {/* Arrival Visual Status */}
                        <div className="p-5 rounded-[2rem] bg-foreground/[0.03] border border-foreground/5 relative overflow-hidden group/eta">
                          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/eta:scale-105 transition-transform">
                             <LuShip size={40} />
                          </div>
                           {listing.expectedArrivalDate && (() => {
                             const diffDays = Math.ceil((new Date(listing.expectedArrivalDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                             let config = { color: "text-primary-500", bg: "bg-primary-500/5", border: "border-primary-500/20", label: `In ${diffDays} Days` };
                             if (diffDays === 0) config = { color: "text-success-500", bg: "bg-success-500/5", border: "border-success-500/20", label: "Arrives Today" };
                             if (diffDays < 0) config = { color: "text-danger-500", bg: "bg-danger-500/5", border: "border-danger-500/20", label: "Arrived Post ETA" };
                             
                             return (
                                <div className={`relative z-10 flex max-w-full items-center justify-start gap-3 rounded-2xl border px-4 py-2 ${config.bg} ${config.border}`}>
                                  <div className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.color.replace('text', 'bg')}`} />
                                  <span className={`min-w-0 text-[10px] font-bold  tracking-widest ${config.color}`}>{config.label}</span>
                                </div>
                              );
                          })()}
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                           <div className="flex flex-col gap-2">
                              <span className="text-[9px] font-bold  tracking-wider text-default-400">Total Quantity</span>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-lg font-bold text-foreground">{listing.totalQuantity}</span>
                                <span className="text-[10px] font-bold text-default-500">{listing.quantityUnit}</span>
                              </div>
                           </div>
                           <div className="flex flex-col gap-2 items-end">
                              <span className="text-[9px] font-bold  tracking-wider text-default-400">Rate</span>
                              <div className="flex items-baseline gap-1.5 justify-end">
                                <span className="text-lg font-bold text-obaol-500 tracking-tighter">
                                  {getDisplayPrice(listing)}
                                </span>
                                <span className="text-[10px] font-bold text-default-500 ">/{listing.priceUnit}</span>
                              </div>
                           </div>
                        </div>

                        <div className="flex flex-col gap-6 pt-6 border-t border-divider/40">
                          {canViewSensitive(listing) && (
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-foreground/[0.03] border border-foreground/5 flex items-center justify-center">
                                <FiBriefcase size={16} className="text-default-400" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-[9px] font-bold  tracking-wider text-default-400 block mb-0.5">Importer</span>
                                <p className="break-words text-xs font-bold ">{listing.importerCompanyId?.name || "Confidential"}</p>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2.5">
                            {activeTab === "all" && canReserve && (
                               <Button
                                 fullWidth
                                 isDisabled={isTerminalListing(listing)}
                                 className="app-button app-button--primary h-10 text-[10px] tracking-widest"
                                 onClick={() => {
                                   setSelectedListing(listing);
                                   setReserveOpen(true);
                                   setReserveFeedback("");
                                   setReserveStatus("idle");
                                   setReserveQty("");
                                   setReserveCompanyId("");
                                 }}
                               >
                                 Reserve Quantity
                               </Button>
                            )}
                            
                            {!isTerminalListing(listing) && (
                            <div className="grid grid-cols-2 gap-2.5 w-full">
                              {canEditListing(listing) && (
                                 <Button
                                   variant="flat"
                                   className="h-10 rounded-xl font-bold  tracking-[0.1em] text-[9px] bg-foreground/5 hover:bg-foreground/10"
                                   onClick={() => {
                                     setSelectedListing(listing);
                                     const productId = listing?.productVariant?.product?._id || listing?.productId || "";
                                     const productVariant = listing?.productVariant?._id || listing?.productVariant || "";
                                     const arrivalDate = listing?.expectedArrivalDate
                                       ? new Date(listing.expectedArrivalDate).toISOString().slice(0, 10)
                                       : "";
                                     setEditForm({
                                       productId: productId ? String(productId) : "",
                                       productVariant: productVariant ? String(productVariant) : "",
                                       totalQuantity: String(listing.totalQuantity || ""),
                                       quantityUnit: listing.quantityUnit || "MT",
                                       price: String(listing.price || ""),
                                       priceUnit: listing.priceUnit || "KG",
                                       adminCommission: String(listing.adminCommission || ""),
                                       expectedArrivalDate: arrivalDate,
                                       arrivalWindowDays: String(listing.arrivalWindowDays || ""),
                                       portId: listing.portId?._id || listing.portId || "",
                                       portName: listing.portName || "",
                                       importerCompanyId: listing.importerCompanyId?._id || listing.importerCompanyId || "",
                                     });
                                     setEditOpen(true);
                                   }}
                                   startContent={<FiEdit3 size={14} />}
                                  >
                                    Edit
                                   </Button>
                              )}
                              {canSyncReserves(listing) && (
                                <Button
                                  variant="flat"
                                  className="h-10 rounded-xl font-bold  tracking-[0.1em] text-[9px] bg-foreground/5 hover:bg-foreground/10"
                                  onClick={() => {
                                    setSelectedListing(listing);
                                    setManageOpen(true);
                                  }}
                                  startContent={<FiActivity size={14} />}
                                >
                                  Sync Reserves
                                </Button>
                              )}
                            </div>
                            )}

                            {canEditListing(listing) && !isTerminalListing(listing) && (
                               <Button
                                   size="sm"
                                   color="danger"
                                   variant="bordered"
                                   isLoading={closeMutation.isPending && closingListingId === listing._id}
                                   isDisabled={closeMutation.isPending}
                                   className="h-8 px-3 rounded-lg font-semibold  tracking-wider text-[9px] border-danger-500/30 text-danger-400 bg-transparent hover:bg-danger-500/10"
                                   onClick={() => {
                                     if (confirm("Are you sure you want to close this listing?")) {
                                       setClosingListingId(listing._id);
                                       closeMutation.mutate(listing._id);
                                     }
                                   }}
                                >
                                   Terminate Listing
                                </Button>
                            )}
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === "reservations" && !reservationsLoading && !reservationsError && (
              <motion.div 
                key="reservations"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:grid-cols-3"
              >
                {reservations.map((reservation: any, idx: number) => {
                  const status = resolveReservationStatus(reservation);
                  const presentation = getImportReservationPresentation(status);
                  const listing = reservation.listingId || {};
                  const variantName = typeof listing.productVariant === "object" ? listing.productVariant?.name : "";
                  return (
                    <motion.div
                      key={reservation._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="h-full overflow-hidden rounded-[2rem] border border-default-300 bg-content1 shadow-none transition-all duration-300 hover:border-obaol-500/40 dark:border-white/15 dark:bg-content1">
                        <CardHeader className="flex flex-col items-stretch gap-4 p-6 pb-3 sm:p-7 sm:pb-3">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <span className="mb-1 block text-[9px] font-bold  tracking-[0.2em] text-obaol-600 dark:text-obaol-400">Import Reservation</span>
                              <h4 className="break-words text-lg font-bold leading-snug tracking-tight text-foreground">
                                {listing.commodityName || "Product not available"}
                              </h4>
                              {variantName && !String(listing.commodityName || "").toLowerCase().includes(String(variantName).toLowerCase()) && (
                                <p className="mt-1 text-xs font-semibold text-default-500">Variant: {variantName}</p>
                              )}
                            </div>
                            <span className={`w-fit shrink-0 rounded-full border px-3 py-1.5 text-[9px] font-black  tracking-widest ${reservationToneClasses(presentation.tone)}`}>
                              {presentation.label}
                            </span>
                          </div>
                          <div className={`rounded-2xl border px-4 py-3 text-xs font-medium leading-relaxed ${reservationToneClasses(presentation.tone)}`}>
                            {presentation.description}
                          </div>
                        </CardHeader>

                        <CardBody className="gap-5 px-6 pb-6 pt-3 sm:px-7 sm:pb-7">
                          <div className="grid grid-cols-2 gap-x-5 gap-y-5 rounded-2xl border border-foreground/5 bg-foreground/[0.03] p-5">
                            <div className="flex min-w-0 flex-col gap-1">
                              <span className="text-[9px] font-bold  tracking-widest text-default-400">Reserved Quantity</span>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-bold text-foreground">{reservation.quantityRequested ?? "Not available"}</span>
                                {reservation.quantityRequested != null && <span className="text-[10px] font-bold  text-default-500">{listing.quantityUnit || "MT"}</span>}
                              </div>
                            </div>
                            <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                              <span className="text-[9px] font-bold  tracking-widest text-default-400">Expected Arrival</span>
                              <span className="text-xs font-bold text-foreground">{formatImportReservationDate(listing.expectedArrivalDate)}</span>
                            </div>
                            <div className="col-span-2 h-px bg-divider/50" />
                            <div className="flex min-w-0 flex-col gap-1">
                              <span className="text-[9px] font-bold  tracking-widest text-default-400">Destination Port</span>
                              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                                <LuMapPin size={13} className="shrink-0 text-obaol-500" />
                                <span className="truncate">{listing.portName || listing.portId?.name || "Not available"}</span>
                              </span>
                            </div>
                            <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                              <span className="text-[9px] font-bold  tracking-widest text-default-400">Requested On</span>
                              <span className="text-xs font-bold text-foreground">{formatImportReservationDate(reservation.requestedAt || reservation.createdAt)}</span>
                            </div>
                          </div>

                          {canViewSensitive(listing) && (
                            <div className="flex items-center gap-3 rounded-2xl border border-foreground/5 px-4 py-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.03]">
                                <FiUser size={15} className="text-default-400" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="block text-[9px] font-bold  tracking-widest text-default-400">Importer</span>
                                <p className="truncate text-xs font-bold text-foreground">{listing.importerCompanyId?.name || "Not available"}</p>
                              </div>
                            </div>
                          )}

                        {status === "PENDING" && (
                          <div className="grid grid-cols-2 gap-3 mt-2">
                             <Button
                               className="app-button app-button--primary h-10 text-[10px] tracking-widest"
                               onClick={() => {
                                 setSelectedReservation(reservation);
                                 setEditReservationQty(String(reservation.quantityRequested || ""));
                                 setEditReservationOpen(true);
                               }}
                               startContent={<FiEdit3 size={14} />}
                             >
                               Edit
                             </Button>
                            <Button
                              variant="flat"
                              color="danger"
                              className="h-10 rounded-xl font-bold  tracking-widest text-[10px] border border-danger-500/20"
                              isLoading={cancelReservationMutation.isPending}
                              onClick={() =>
                                cancelReservationMutation.mutate({
                                  listingId: String(reservation.listingId?._id || reservation.listingId || ""),
                                  reservationId: reservation._id,
                                })
                              }
                              startContent={<FiX size={14} />}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                        
                        {(status === "APPROVED" || status === "ACCEPTED") && (
                           <div className="flex flex-col gap-3">
                              <Button
                                fullWidth
                                className="app-button app-button--primary h-10 text-[10px] tracking-widest"
                                onPress={() => lockReservationMutation.mutate({
                                   listingId: String(reservation.listingId?._id || reservation.listingId || ""),
                                   reservationId: reservation._id
                                })}
                                startContent={redirectingEnquiryId !== reservation._id && <FiLock size={16} />}
                                isLoading={lockReservationMutation.isPending || redirectingEnquiryId === reservation._id}
                              >
                                {redirectingEnquiryId === reservation._id ? "Creating enquiry..." : "Lock reservation & create enquiry"}
                              </Button>
                              {lockErrorById[reservation._id] && (
                                <div className="text-xs text-danger-400">{lockErrorById[reservation._id]}</div>
                              )}
                           </div>
                        )}
                        {status === "LOCKED" && (
                          <div className="flex flex-col gap-3">
                            <Button
                              fullWidth
                              className="app-button app-button--primary h-10 text-[10px] tracking-widest"
                              isLoading={redirectingEnquiryId === reservation._id}
                              onPress={() => {
                                const linked = reservation?.linkedEnquiryId;
                                const enquiryId = String(typeof linked === "string" ? linked : linked?._id || "").trim();
                                if (isValidObjectId(enquiryId)) {
                                  setRedirectingEnquiryId(reservation._id);
                                  router.push(`/dashboard/enquiries/${enquiryId}`);
                                } else {
                                  showToastMessage({ type: "info", message: "Enquiry link not available yet. Please refresh." });
                                }
                              }}
                              startContent={redirectingEnquiryId !== reservation._id && <FiExternalLink size={16} />}
                            >
                              {redirectingEnquiryId === reservation._id ? "Opening enquiry..." : "Open enquiry"}
                            </Button>
                          </div>
                        )}
                        {roleLower === "admin" && user?.isSuperAdmin && status !== "LOCKED" && (
                          <Button
                            fullWidth
                            variant="bordered"
                            color="danger"
                            className="h-10 rounded-xl font-bold tracking-widest text-[10px]"
                            startContent={<LuTrash2 size={15} />}
                            onPress={() => {
                              setSelectedReservation(reservation);
                              setDeleteAuthorization(null);
                              setDeleteOtp("");
                              setDeleteReservationOpen(true);
                            }}
                          >
                            Delete reservation
                          </Button>
                        )}
                      </CardBody>
                    </Card>
                  </motion.div>
                  );
                })}
                {reservations.length === 0 && (
                  <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-default-300 bg-content1/60 px-6 py-12 text-center dark:border-white/15">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-obaol-500/20 bg-obaol-500/10 text-obaol-600 dark:text-obaol-300">
                      <FiPackage size={28} />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">No import reservations yet</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-default-500">
                      Reservations will appear here after you reserve an available quantity from an Import Opportunity.
                    </p>
                    <AppButton as={Link} href="/dashboard/imports" intent="primary" className="mt-6 px-6" endContent={<FiArrowRight size={15} />}>
                      Browse import opportunities
                    </AppButton>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <Modal
        isOpen={deleteReservationOpen}
        onOpenChange={(open) => {
          if (!deleteReservationMutation.isPending && !requestDeleteVerificationMutation.isPending) {
            setDeleteReservationOpen(open);
            if (!open) {
              setDeleteAuthorization(null);
              setDeleteOtp("");
              setSelectedReservation(null);
            }
          }
        }}
        isDismissable={!deleteReservationMutation.isPending && !requestDeleteVerificationMutation.isPending}
      >
        <ModalContent>
          <ModalHeader>Delete import reservation</ModalHeader>
          <ModalBody>
            <p className="text-sm text-default-600">
              This removes the reservation and recalculates the listing availability. Only a super admin can continue, and a fresh email code is required.
            </p>
            {deleteAuthorization ? (
              <>
                <p className="text-sm text-default-600">Enter the six-digit code sent to {deleteAuthorization.maskedEmail}.</p>
                <Input
                  label="Email verification code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={deleteOtp}
                  onValueChange={(value) => setDeleteOtp(value.replace(/\D/g, "").slice(0, 6))}
                />
              </>
            ) : (
              <p className="rounded-xl border border-default-200 bg-default-100 p-3 text-sm text-default-600">
                The verification code will be sent to the verified email on your super admin account.
              </p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="light" isDisabled={deleteReservationMutation.isPending || requestDeleteVerificationMutation.isPending} onPress={() => setDeleteReservationOpen(false)}>
              Keep reservation
            </Button>
            {!deleteAuthorization ? (
              <Button
                color="warning"
                isLoading={requestDeleteVerificationMutation.isPending}
                onPress={() => selectedReservation?._id && requestDeleteVerificationMutation.mutate(selectedReservation._id)}
              >
                Send email code
              </Button>
            ) : (
              <Button
                color="danger"
                isLoading={deleteReservationMutation.isPending}
                isDisabled={deleteOtp.length !== 6}
                onPress={() => selectedReservation?._id && deleteReservationMutation.mutate({
                  id: selectedReservation._id,
                  authorizationIntentId: deleteAuthorization.id,
                  code: deleteOtp,
                })}
              >
                Verify and delete
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={createOpen}
        onOpenChange={setCreateOpen}
        size="3xl"
        isDismissable={false}
        isKeyboardDismissDisabled
        shouldCloseOnInteractOutside={() => false}
        classNames={{
          backdrop: "db-overlay backdrop-blur-sm",
          base: "border border-white/10 bg-content1 rounded-[2.5rem] shadow-2xl",
          header: "border-b border-white/5 p-8",
          footer: "border-t border-white/5 p-8",
          body: "p-8",
          closeButton: "hover:bg-white/5 active:bg-white/10 transition-colors top-6 right-6",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="text-xs font-bold text-obaol-500">New import listing</span>
                <h3 className="text-xl font-bold text-white  tracking-tight">Create Import Listing</h3>
              </ModalHeader>
              <ModalBody className="gap-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="space-y-8">
                  {/* Entity & Product Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-sm font-semibold text-default-400">Listing details</span>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {needsCompanySelect && (
                        <Select
                          label="Importer Authority"
                          variant="flat"
                          selectedKeys={createForm.importerCompanyId ? [createForm.importerCompanyId] : []}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setCreateForm((prev) => ({ ...prev, importerCompanyId: key || "" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs",
                            popoverContent: "bg-brand-blue border border-white/10 rounded-2xl",
                          }}
                          popoverProps={{ shouldCloseOnBlur: false }}
                        >
                          {companies.map((company: any) => (
                            <SelectItem key={company._id} value={company._id} className="text-white hover:bg-white/5 rounded-xl">
                              {company.name}
                            </SelectItem>
                          ))}
                        </Select>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Autocomplete
                          label="Commodity Type"
                          variant="flat"
                          placeholder="Search commodities"
                          items={sortedProducts}
                          selectedKey={createForm.productId || null}
                          allowsCustomValue={false}
                          defaultFilter={(textValue, inputValue) =>
                            String(textValue || "").toLocaleLowerCase().includes(String(inputValue || "").trim().toLocaleLowerCase())
                          }
                          listboxProps={{ emptyContent: "No matching commodities found." }}
                          onSelectionChange={(key) => {
                            setCreateForm((prev) => ({ ...prev, productId: String(key || ""), productVariant: "" }));
                          }}
                          classNames={{
                            base: "w-full",
                            listboxWrapper: "text-foreground",
                            popoverContent: "bg-content1 text-foreground border border-default-200 rounded-2xl",
                          }}
                          inputProps={{
                            classNames: {
                              inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                              label: "text-default-500 font-medium",
                              input: "text-foreground font-bold text-xs placeholder:text-default-400",
                            },
                          }}
                          popoverProps={{ shouldCloseOnBlur: false, placement: "bottom-start" }}
                        >
                          {(product: any) => (
                            <AutocompleteItem key={product._id} textValue={product.name} className="text-foreground hover:bg-default-100 rounded-xl">
                              {product.name}
                            </AutocompleteItem>
                          )}
                        </Autocomplete>
                        <Select
                          label="Variant Specification"
                          variant="flat"
                          isDisabled={!createForm.productId}
                          selectedKeys={createForm.productVariant ? [createForm.productVariant] : []}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setCreateForm((prev) => ({ ...prev, productVariant: key || "" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors disabled:opacity-30",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs",
                            popoverContent: "bg-brand-blue border border-white/10 rounded-2xl",
                          }}
                          popoverProps={{ shouldCloseOnBlur: false }}
                        >
                          {variants.map((variant: any) => (
                            <SelectItem key={variant._id} value={variant._id} className="text-white hover:bg-white/5 rounded-xl">
                              {variant.name}
                            </SelectItem>
                          ))}
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Operational Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-[10px] font-bold  tracking-widest text-default-400">Operational Capacity</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex gap-2">
                        <Input
                          label="Target Volume"
                          type="number"
                          variant="flat"
                          placeholder="00.00"
                          value={createForm.totalQuantity}
                          onValueChange={(value) => setCreateForm((prev) => ({ ...prev, totalQuantity: value }))}
                          classNames={{
                            inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors flex-1",
                            label: "text-default-400 font-medium",
                            input: "text-white font-bold  text-sm"
                          }}
                        />
                        <Select
                          label="Unit"
                          variant="flat"
                          selectedKeys={[createForm.quantityUnit]}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setCreateForm((prev) => ({ ...prev, quantityUnit: key || "MT" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl w-24 hover:bg-white/10 transition-colors",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs"
                          }}
                        >
                          <SelectItem key="MT" value="MT" className="text-white">MT</SelectItem>
                          <SelectItem key="KG" value="KG" className="text-white">KG</SelectItem>
                        </Select>
                      </div>

                      <div className="flex gap-2">
                        <Input
                          label="Price Point"
                          type="number"
                          variant="flat"
                          placeholder="0.00"
                          value={createForm.price}
                          onValueChange={(value) => setCreateForm((prev) => ({ ...prev, price: value }))}
                          classNames={{
                            inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors flex-1",
                            label: "text-default-400 font-medium",
                            input: "text-white font-bold  text-sm"
                          }}
                        />
                        <Select
                          label="Rate"
                          variant="flat"
                          selectedKeys={[createForm.priceUnit]}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setCreateForm((prev) => ({ ...prev, priceUnit: key || "KG" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl w-28 hover:bg-white/10 transition-colors",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs"
                          }}
                        >
                          <SelectItem key="KG" value="KG" className="text-white">/ KG</SelectItem>
                          <SelectItem key="MT" value="MT" className="text-white">/ MT</SelectItem>
                        </Select>
                      </div>
                    </div>

                    {canSetCommission && (
                      <Input
                        label="OBAOL Governance Fee (%)"
                        type="number"
                        variant="flat"
                        placeholder="0"
                        value={createForm.adminCommission}
                        onValueChange={(value) => setCreateForm((prev) => ({ ...prev, adminCommission: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm"
                        }}
                      />
                    )}
                  </div>

                  {/* Supply Chain Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-sm font-semibold text-default-400">Logistics details</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Projected ETA"
                        type="date"
                        variant="flat"
                        value={createForm.expectedArrivalDate}
                        onValueChange={(value) => setCreateForm((prev) => ({ ...prev, expectedArrivalDate: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm [color-scheme:dark]"
                        }}
                      />
                      <Input
                        label="Buffer Window (Days)"
                        type="number"
                        variant="flat"
                        placeholder="0"
                        value={createForm.arrivalWindowDays}
                        onValueChange={(value) => setCreateForm((prev) => ({ ...prev, arrivalWindowDays: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm"
                        }}
                      />
                    </div>

                    {ports.length > 0 ? (
                      <Select
                        label="Inbound Nodal Point"
                        variant="flat"
                        selectedKeys={createForm.portId ? [createForm.portId] : []}
                        onSelectionChange={(keys) => {
                          const key = Array.from(keys)[0] as string | undefined;
                          setCreateForm((prev) => ({ ...prev, portId: key || "", portName: "" }));
                        }}
                        classNames={{
                          trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-500 font-medium",
                          value: "text-foreground font-bold text-xs",
                          popoverContent: "bg-content1 text-foreground border border-default-200 rounded-2xl",
                          listbox: "text-foreground",
                        }}
                        popoverProps={{ shouldCloseOnBlur: false }}
                      >
                        {ports.map((port: any) => (
                          <SelectItem key={port._id} value={port._id} className="text-foreground hover:bg-default-100 rounded-xl">
                            {port.name} ({port.loCode})
                          </SelectItem>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        label="Manual Nodal Point Override"
                        variant="flat"
                        placeholder="Enter port location"
                        value={createForm.portName}
                        onValueChange={(value) => setCreateForm((prev) => ({ ...prev, portName: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-500 font-medium",
                          input: "text-foreground font-bold text-sm placeholder:text-default-400"
                        }}
                      />
                    )}
                  </div>
                </div>
              </ModalBody>
              <ModalFooter className="gap-3">
                <Button 
                  variant="flat" 
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-white/5 text-white hover:bg-white/10"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  color="warning"
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-obaol-500 text-black shadow-lg shadow-obaol-500/20 hover:scale-105 active:scale-95 transition-all"
                  isLoading={createMutation.isPending}
                  isDisabled={!createForm.productId || !createForm.productVariant}
                  onClick={() =>
                    createMutation.mutate({
                      productId: createForm.productId || undefined,
                      productVariant: createForm.productVariant || undefined,
                      totalQuantity: Number(createForm.totalQuantity),
                      quantityUnit: createForm.quantityUnit,
                      price: Number(createForm.price),
                      priceUnit: createForm.priceUnit,
                      adminCommission: canSetCommission ? Number(createForm.adminCommission || 0) : undefined,
                      expectedArrivalDate: createForm.expectedArrivalDate || undefined,
                      arrivalWindowDays: createForm.arrivalWindowDays || undefined,
                      portId: createForm.portId || undefined,
                      portName: createForm.portName || undefined,
                      importerCompanyId: needsCompanySelect ? createForm.importerCompanyId || undefined : undefined,
                    })
                  }
                >
                  Initialize Listing
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={reserveOpen}
        onOpenChange={(open) => {
          setReserveOpen(open);
          if (!open) {
            setReserveQty("");
            setReserveCompanyId("");
            setReserveFeedback("");
            setReserveStatus("idle");
          }
        }}
        size="lg"
        isDismissable={false}
        isKeyboardDismissDisabled
        shouldCloseOnInteractOutside={() => false}
        classNames={{
          backdrop: "db-overlay backdrop-blur-sm",
          base: "border border-white/10 bg-content1 rounded-[2.5rem] shadow-2xl",
          header: "border-b border-white/5 p-8",
          footer: "border-t border-white/5 p-8",
          body: "p-8",
          closeButton: "hover:bg-white/5 active:bg-white/10 transition-colors top-6 right-6",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="text-[10px]  tracking-[0.2em] text-obaol-500 font-bold">Inventory Control</span>
                <h3 className="text-xl font-bold text-white  tracking-tight">Reserve Quantity</h3>
              </ModalHeader>
              <ModalBody className="gap-6">
                {reserveStatus !== "success" ? (
                  <>
                    <div className="flex flex-col gap-6">
                      {reserveNeedsCompany && (
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-bold  tracking-widest text-default-400 px-1">Target Entity</label>
                          <Select
                            label="Select Buyer Company"
                            variant="flat"
                            selectedKeys={reserveCompanyId ? [reserveCompanyId] : []}
                            onSelectionChange={(keys) => {
                              const key = Array.from(keys)[0] as string | undefined;
                              setReserveCompanyId(key || "");
                              setReserveFeedback("");
                              setReserveStatus("idle");
                            }}
                            classNames={{
                              trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                              label: "text-default-400 font-medium",
                              value: "text-white font-bold  text-xs",
                              popoverContent: "bg-brand-blue border border-white/10 rounded-2xl",
                            }}
                            popoverProps={{ shouldCloseOnBlur: false }}
                          >
                            {companies.map((company: any) => (
                              <SelectItem key={company._id} value={company._id} className="text-white hover:bg-white/5 rounded-xl">
                                {company.name}
                              </SelectItem>
                            ))}
                          </Select>
                        </div>
                      )}

                      <div className="flex flex-col gap-2">
                        <label className="px-1 text-sm font-semibold text-default-400">Quantity</label>
                        <Input
                          label="Allocation (MT)"
                          type="number"
                          placeholder="00.00"
                          variant="flat"
                          value={reserveQty}
                          onValueChange={(value) => {
                            setReserveQty(value);
                            setReserveFeedback("");
                            setReserveStatus("idle");
                          }}
                          classNames={{
                            inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors data-[focus=true]:border-obaol-500/50",
                            label: "text-default-400 font-medium",
                            input: "text-white font-bold  text-sm placeholder:text-white/20",
                          }}
                        />
                      </div>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-obaol-500/5 border border-obaol-500/10 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <FiPackage size={14} className="text-obaol-500" />
                        <span className="text-[10px] font-bold  tracking-[0.1em] text-obaol-500">Available Infrastructure</span>
                      </div>
                      <p className="text-xs text-default-300 font-medium leading-relaxed">
                        Secure up to <span className="text-white font-bold">{maxReservableQty} MT</span> for this shipment. 
                        Once submitted, the OBAOL team will review your request.
                      </p>
                    </div>
                  </>
                ) : (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-8 gap-4 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-success-500/10 border border-success-500/20 flex items-center justify-center text-success-500 mb-2">
                      <LuCheck size={32} />
                    </div>
                    <h4 className="text-lg font-bold text-white  tracking-tight">Reserve Request Initialized</h4>
                    <p className="text-xs text-default-400 max-w-[280px]">
                      Your reservation request has been submitted. You can track its review status in &quot;{reservationPageLabel}&quot;.
                    </p>
                  </motion.div>
                )}

                {reserveFeedback && reserveStatus !== "success" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-danger-500/5 border border-danger-500/10"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-danger-500 animate-pulse" />
                    <span className="text-[10px] font-bold  tracking-wider text-danger-500">
                      {reserveFeedback}
                    </span>
                  </motion.div>
                )}
              </ModalBody>
              <ModalFooter className="gap-3">
                <Button 
                  variant="flat" 
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-white/5 text-white hover:bg-white/10"
                  onClick={onClose}
                >
                  {reserveStatus === "success" ? "Back to Imports" : "Cancel"}
                </Button>
                {reserveStatus !== "success" && (
                  <Button
                    color="warning"
                    className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-obaol-500 text-black shadow-lg shadow-obaol-500/20 hover:scale-105 active:scale-95 transition-all"
                    isLoading={reserveMutation.isPending}
                    isDisabled={
                      !reserveQty ||
                      Number(reserveQty) <= 0 ||
                      (reserveNeedsCompany && !reserveCompanyId) ||
                      (maxReservableQty > 0 && Number(reserveQty) > maxReservableQty) ||
                      reserveSameCompany
                    }
                    onPress={() => {
                      if (!selectedListing) return;
                      const requestedQty = Number(reserveQty || 0);
                      if (reserveSameCompany) {
                        setReserveFeedback("Inter-nodal conflict: Target entity matches origin nodal entity.");
                        setReserveStatus("error");
                        return;
                      }
                      if (maxReservableQty > 0 && requestedQty > maxReservableQty) {
                        setReserveFeedback(`Capacity overflow: Limit is ${maxReservableQty} MT.`);
                        setReserveStatus("error");
                        return;
                      }
                      reserveMutation.mutate({
                        id: selectedListing._id,
                        data: {
                          quantityRequested: requestedQty,
                          buyerCompanyId: reserveNeedsCompany ? reserveCompanyId : undefined,
                        },
                      });
                    }}
                  >
                    Authorize Reserve
                  </Button>
                )}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={editReservationOpen}
        onOpenChange={setEditReservationOpen}
        isDismissable={false}
        isKeyboardDismissDisabled
        shouldCloseOnInteractOutside={() => false}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Edit Reservation</ModalHeader>
              <ModalBody>
                <Input
                  label="Quantity (MT)"
                  type="number"
                  placeholder="Enter quantity in MT"
                  value={editReservationQty}
                  onValueChange={setEditReservationQty}
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" className="h-10 rounded-xl" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  color="warning"
                  className="h-10 rounded-xl font-bold  text-[11px]"
                  isLoading={editReservationMutation.isPending}
                  isDisabled={!editReservationQty || Number(editReservationQty) <= 0 || !selectedReservation}
                  onClick={() => {
                    if (!selectedReservation) return;
                    editReservationMutation.mutate({
                      listingId: String(selectedReservation.listingId?._id || selectedReservation.listingId || ""),
                      reservationId: selectedReservation._id,
                      quantityRequested: Number(editReservationQty),
                    });
                  }}
                >
                  Save
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={manageOpen}
        onOpenChange={setManageOpen}
        size="3xl"
        isDismissable={false}
        isKeyboardDismissDisabled
        shouldCloseOnInteractOutside={() => false}
        classNames={{
          backdrop: "db-overlay backdrop-blur-sm",
          base: "border border-white/10 bg-content1 rounded-[2.5rem] shadow-2xl overflow-hidden",
          header: "border-b border-white/5 p-8",
          footer: "border-t border-white/5 p-8",
          body: "p-8",
          closeButton: "hover:bg-white/5 active:bg-white/10 transition-colors top-6 right-6",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="text-[10px]  tracking-[0.2em] text-obaol-500 font-bold">Logistics Oversight</span>
                <h3 className="text-xl font-bold text-white  tracking-tight">Manage Reservations</h3>
              </ModalHeader>
              <ModalBody className="gap-4">
                {reservations.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
                    <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/20">
                      <FiPackage size={32} />
                    </div>
                    <div className="text-default-400 font-medium">No reservations recorded for this listing.</div>
                  </div>
                )}
                <div className="grid gap-4">
                  {reservations.map((reservation: any) => (
                    <motion.div 
                      key={reservation._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group relative overflow-hidden"
                    >
                      <Card className="bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all rounded-[1.5rem] shadow-none">
                        <CardBody className="p-6 gap-6">
                            {/* Reservation Content */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-obaol-500/10 border border-obaol-500/20 flex items-center justify-center text-obaol-500 shrink-0">
                                <FiBriefcase size={20} />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-white font-bold text-lg leading-tight  tracking-tight">
                                  {reservation.buyerCompanyId?.name || "Independent Buyer"}
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] font-bold  tracking-widest text-default-400">
                                    {reservation.listingId?.commodityName || "Export Order"}
                                  </span>
                                  <div className="w-1 h-1 rounded-full bg-white/10" />
                                  <div className="flex items-center gap-1.5 text-default-500">
                                    <FiCalendar size={12} className="text-obaol-500/50" />
                                    <span className="text-[10px] font-bold  tracking-widest">
                                      {reservation.listingId?.expectedArrivalDate
                                        ? `ETA ${new Date(reservation.listingId.expectedArrivalDate).toLocaleDateString()}`
                                        : "NO ETA SET"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <div className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <span className="text-2xl font-black text-white">{reservation.quantityRequested}</span>
                                  <span className="text-xs font-bold text-obaol-500  tracking-widest bg-obaol-500/10 px-2 py-0.5 rounded-lg border border-obaol-500/20">MT</span>
                                </div>
                                <span className="text-[9px] font-bold text-default-500  tracking-[0.2em]">Allocated Volume</span>
                              </div>
                              <Chip 
                                size="sm" 
                                variant="flat" 
                                className="h-6 gap-1 px-3 bg-white/5 border border-white/10"
                                startContent={
                                  resolveReservationStatus(reservation) === "PENDING" ? <FiClock size={10} className="text-warning-500" /> :
                                  resolveReservationStatus(reservation) === "APPROVED" ? <LuCheck size={10} className="text-success-500" /> :
                                  <FiX size={10} className="text-danger-500" />
                                }
                                classNames={{
                                  content: "text-[10px] font-black  tracking-widest text-white"
                                }}
                              >
                                {getImportReservationPresentation(resolveReservationStatus(reservation)).label}
                              </Chip>
                            </div>
                          </div>

                          {resolveReservationStatus(reservation) === "EXPIRED" && (
                            <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-xs font-medium leading-relaxed text-danger-300">
                              {getImportReservationPresentation("EXPIRED").description}
                            </div>
                          )}

                          {/* Footer Actions Overlay */}
                          {resolveReservationStatus(reservation) === "PENDING" && (
                            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                              <Button
                                size="sm"
                                color="warning"
                                className="h-10 rounded-xl font-bold  text-[10px] tracking-widest flex-1 bg-obaol-500 text-black shadow-lg shadow-obaol-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                isLoading={acceptMutation.isPending && pendingReservationId === reservation._id}
                                isDisabled={(acceptMutation.isPending || rejectMutation.isPending) && pendingReservationId === reservation._id}
                                onClick={() => {
                                  setPendingReservationId(reservation._id);
                                  setActionErrorById((prev) => ({ ...prev, [reservation._id]: "" }));
                                  acceptMutation.mutate(reservation._id);
                                }}
                                startContent={<FiCheck size={14} />}
                              >
                                Approve Allocation
                              </Button>
                              <Button
                                size="sm"
                                variant="flat"
                                className="h-10 rounded-xl font-bold  text-[10px] tracking-widest px-6 bg-white/5 text-default-400 hover:text-white hover:bg-danger-500/20 active:scale-95 transition-all"
                                isLoading={rejectMutation.isPending && pendingReservationId === reservation._id}
                                isDisabled={(acceptMutation.isPending || rejectMutation.isPending) && pendingReservationId === reservation._id}
                                onClick={() => {
                                  setPendingReservationId(reservation._id);
                                  setActionErrorById((prev) => ({ ...prev, [reservation._id]: "" }));
                                  rejectMutation.mutate(reservation._id);
                                }}
                                startContent={<FiX size={14} />}
                              >
                                Reject
                              </Button>
                            </div>
                          )}

                          {resolveReservationStatus(reservation) === "APPROVED" && (
                            <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                              <Button
                                size="sm"
                                color="success"
                                className="h-10 rounded-xl font-black  text-[10px] tracking-widest bg-success-500 text-black shadow-lg shadow-success-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                isLoading={lockReservationMutation.isPending && pendingReservationId === reservation._id}
                                isDisabled={lockReservationMutation.isPending && pendingReservationId === reservation._id}
                                onPress={() =>
                                  (() => {
                                    setPendingReservationId(reservation._id);
                                    setLockErrorById((prev) => ({ ...prev, [reservation._id]: "" }));
                                    lockReservationMutation.mutate({
                                      listingId: String(reservation.listingId?._id || reservation.listingId || ""),
                                      reservationId: reservation._id,
                                    });
                                  })()
                                }
                                startContent={<FiLock size={14} />}
                              >
                                Finalize & Initialize Enquiry
                              </Button>
                              {lockErrorById[reservation._id] && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  className="text-[10px] font-bold text-danger-400  bg-danger-400/5 p-2 rounded-lg border border-danger-400/10"
                                >
                                  {lockErrorById[reservation._id]}
                                </motion.div>
                              )}
                            </div>
                          )}

                          {actionErrorById[reservation._id] && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="text-[10px] font-bold text-danger-400  bg-danger-400/5 p-2 rounded-lg border border-danger-400/10"
                            >
                              {actionErrorById[reservation._id]}
                            </motion.div>
                          )}
                        </CardBody>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </ModalBody>
              <ModalFooter className="gap-3">
                <Button 
                  variant="flat" 
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-white/5 text-white hover:bg-white/10"
                  onClick={onClose}
                >
                  Close Control Panel
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={editOpen}
        onOpenChange={setEditOpen}
        size="3xl"
        isDismissable={false}
        isKeyboardDismissDisabled
        shouldCloseOnInteractOutside={() => false}
        classNames={{
          backdrop: "db-overlay backdrop-blur-sm",
          base: "border border-white/10 bg-content1 rounded-[2.5rem] shadow-2xl",
          header: "border-b border-white/5 p-8",
          footer: "border-t border-white/5 p-8",
          body: "p-8",
          closeButton: "hover:bg-white/5 active:bg-white/10 transition-colors top-6 right-6",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <span className="text-xs font-bold text-obaol-500">Import listing</span>
                <h3 className="text-xl font-bold text-white  tracking-tight">Edit Import Listing</h3>
              </ModalHeader>
              <ModalBody className="gap-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="space-y-8">
                  {/* Base Identity Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-sm font-semibold text-default-400">Listing details</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Select
                        label="Product"
                        isDisabled
                        variant="flat"
                        selectedKeys={editForm.productId ? [editForm.productId] : []}
                        classNames={{
                          trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl opacity-50",
                          label: "text-default-400 font-medium",
                          value: "text-white font-bold  text-xs"
                        }}
                      >
                        {products.map((product: any) => (
                          <SelectItem key={product._id} value={product._id} className="text-white">
                            {product.name}
                          </SelectItem>
                        ))}
                      </Select>
                      <Select
                        label="Product Variant"
                        isDisabled
                        variant="flat"
                        selectedKeys={editForm.productVariant ? [editForm.productVariant] : []}
                        classNames={{
                          trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl opacity-50",
                          label: "text-default-400 font-medium",
                          value: "text-white font-bold  text-xs"
                        }}
                      >
                        {variants.map((variant: any) => (
                          <SelectItem key={variant._id} value={variant._id} className="text-white">
                            {variant.name}
                          </SelectItem>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {/* Operational Parameters Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-[10px] font-bold  tracking-widest text-default-400">Operational Parameters</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex gap-2">
                        <Input
                          label="Total Quantity"
                          type="number"
                          variant="flat"
                          value={editForm.totalQuantity}
                          onValueChange={(value) => setEditForm((prev) => ({ ...prev, totalQuantity: value }))}
                          classNames={{
                            inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors flex-1",
                            label: "text-default-400 font-medium",
                            input: "text-white font-bold  text-sm"
                          }}
                        />
                        <Select
                          label="Unit"
                          variant="flat"
                          selectedKeys={[editForm.quantityUnit]}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setEditForm((prev) => ({ ...prev, quantityUnit: key || "MT" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl w-24 hover:bg-white/10 transition-colors",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs"
                          }}
                        >
                          <SelectItem key="MT" value="MT" className="text-white">MT</SelectItem>
                          <SelectItem key="KG" value="KG" className="text-white">KG</SelectItem>
                        </Select>
                      </div>

                      <div className="flex gap-2">
                        <Input
                          label="Price Point"
                          type="number"
                          variant="flat"
                          value={editForm.price}
                          onValueChange={(value) => setEditForm((prev) => ({ ...prev, price: value }))}
                          classNames={{
                            inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors flex-1",
                            label: "text-default-400 font-medium",
                            input: "text-white font-bold  text-sm"
                          }}
                        />
                        <Select
                          label="Unit"
                          variant="flat"
                          selectedKeys={[editForm.priceUnit]}
                          onSelectionChange={(keys) => {
                            const key = Array.from(keys)[0] as string | undefined;
                            setEditForm((prev) => ({ ...prev, priceUnit: key || "KG" }));
                          }}
                          classNames={{
                            trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl w-28 hover:bg-white/10 transition-colors",
                            label: "text-default-400 font-medium",
                            value: "text-white font-bold  text-xs"
                          }}
                        >
                          <SelectItem key="KG" value="KG" className="text-white">/ KG</SelectItem>
                          <SelectItem key="MT" value="MT" className="text-white">/ MT</SelectItem>
                        </Select>
                      </div>
                    </div>

                    {canSetCommission && (
                      <Input
                        label="OBAOL Governance Fee (%)"
                        type="number"
                        variant="flat"
                        value={editForm.adminCommission}
                        onValueChange={(value) => setEditForm((prev) => ({ ...prev, adminCommission: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm"
                        }}
                      />
                    )}
                  </div>

                  {/* Logistics Section */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-3 bg-obaol-500 rounded-full" />
                      <span className="text-[10px] font-bold  tracking-widest text-default-400">Supply Chain Control</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Projected Arrival (ETA)"
                        type="date"
                        variant="flat"
                        value={editForm.expectedArrivalDate}
                        onValueChange={(value) => setEditForm((prev) => ({ ...prev, expectedArrivalDate: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm [color-scheme:dark]"
                        }}
                      />
                      <Input
                        label="Delivery Buffer (Days)"
                        type="number"
                        variant="flat"
                        value={editForm.arrivalWindowDays}
                        onValueChange={(value) => setEditForm((prev) => ({ ...prev, arrivalWindowDays: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm"
                        }}
                      />
                    </div>

                    {ports.length > 0 ? (
                      <Select
                        label="Deployment Port"
                        variant="flat"
                        selectedKeys={editForm.portId ? [editForm.portId] : []}
                        onSelectionChange={(keys) => {
                          const key = Array.from(keys)[0] as string | undefined;
                          setEditForm((prev) => ({ ...prev, portId: key || "", portName: "" }));
                        }}
                        classNames={{
                          trigger: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          value: "text-white font-bold  text-xs",
                          popoverContent: "bg-brand-blue border border-white/10 rounded-2xl",
                        }}
                        popoverProps={{ shouldCloseOnBlur: false }}
                      >
                        {ports.map((port: any) => (
                          <SelectItem key={port._id} value={port._id} className="text-white hover:bg-white/5 rounded-xl">
                            {port.name} ({port.loCode})
                          </SelectItem>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        label="Nodal Point (Manual Override)"
                        variant="flat"
                        value={editForm.portName}
                        onValueChange={(value) => setEditForm((prev) => ({ ...prev, portName: value }))}
                        classNames={{
                          inputWrapper: "bg-white/5 border border-white/10 h-14 rounded-2xl hover:bg-white/10 transition-colors",
                          label: "text-default-400 font-medium",
                          input: "text-white font-bold  text-sm placeholder:text-white/20"
                        }}
                      />
                    )}
                  </div>
                </div>
              </ModalBody>
              <ModalFooter className="gap-3">
                <Button 
                  variant="flat" 
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-white/5 text-white hover:bg-white/10"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  color="warning"
                  className="h-12 rounded-2xl font-bold  tracking-widest text-[10px] px-8 bg-obaol-500 text-black shadow-lg shadow-obaol-500/20 hover:scale-105 active:scale-95 transition-all"
                  isLoading={editMutation.isPending}
                  onClick={() => {
                    if (!selectedListing?._id) return;
                    editMutation.mutate({
                      id: selectedListing._id,
                      data: {
                        totalQuantity: Number(editForm.totalQuantity),
                        quantityUnit: editForm.quantityUnit,
                        price: Number(editForm.price),
                        priceUnit: editForm.priceUnit,
                        adminCommission: canSetCommission ? Number(editForm.adminCommission || 0) : undefined,
                        expectedArrivalDate: editForm.expectedArrivalDate || undefined,
                        arrivalWindowDays: editForm.arrivalWindowDays || undefined,
                        portId: editForm.portId || undefined,
                        portName: editForm.portName || undefined,
                      },
                    });
                  }}
                >
                  Synchronize Data
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </motion.div>
  );
}

export default function ImportsPage() {
  return <ImportsWorkspace mode="all" />;
}
