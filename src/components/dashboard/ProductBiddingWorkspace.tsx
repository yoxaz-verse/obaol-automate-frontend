"use client";

import { useContext, useMemo, useRef, useState, type ComponentProps, type ComponentType } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { parseDate, parseDateTime } from "@internationalized/date";
import type { StructuredLocation } from "@/types/location";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Autocomplete,
  AutocompleteItem,
  Button,
  Chip,
  DatePicker,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Spinner,
  Tab,
  Tabs,
  Textarea,
} from "@nextui-org/react";
import {
  FiCalendar,
  FiClock,
  FiHash,
  FiLayers,
  FiLock,
  FiMapPin,
  FiPackage,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import AuthContext from "@/context/AuthContext";
import { deleteData, getData, postData, putData } from "@/core/api/apiHandler";
import { productBiddingRoutes, productRoutes, productVariantRoutes } from "@/core/api/apiRoutes";
import { detectOffPlatformDisclosure } from "@/utils/offPlatformDisclosure";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import CompanySearch from "@/components/dashboard/Company/CompanySearch";

const LocationSelector = dynamic(() => import("@/components/location/LocationSelector"), {
  ssr: false,
  loading: () => <p role="status" className="text-sm text-default-500">Loading map…</p>,
});

type Mode = "buyer" | "seller";
type SellerView = "available" | "participating" | "history";
type SellerMeta = { sellerCompanyId: string; approvedListingCount: number; matchingListingCount: number };
type SellerPayload = { rows: EventRow[]; meta?: SellerMeta; eligibleListings: any[] };
type EventRow = {
  _id: string;
  title: string;
  product?: any;
  productVariant?: any;
  quantity: number;
  unit: string;
  specifications?: string;
  deliveryLocation?: string;
  deliveryPin?: string;
  deliveryDay?: string;
  deliveryCoordinates?: { latitude: number; longitude: number };
  deliveryDate?: string;
  opensAt?: string;
  closesAt?: string;
  status: string;
  offerCount: number;
  ownOffer?: any;
  offers?: any[];
  draftEnquiry?: string | null;
  buyer?: { _id: string; name?: string; email?: string } | string;
  buyerCompany?: { _id: string; name?: string } | string;
};

const message = (error: any) => error?.response?.data?.message || "The request could not be completed.";
const dateText = (value?: string) =>
  value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Not scheduled";
type CreateField = "buyerCompany" | "buyer" | "title" | "product" | "productVariant" | "quantity" | "opensAt" | "closesAt" | "deliveryDate" | "specifications" | "deliveryPin";
type CreateErrors = Partial<Record<CreateField, string>>;
type OpenMode = "now" | "scheduled";
const localDateTimeValue = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};
// NextUI resolves its own copy of @internationalized/date, with nominally distinct date types.
type LocalPickerDate = ReturnType<typeof parseDate> | ReturnType<typeof parseDateTime>;
const RequirementDatePicker = DatePicker as unknown as ComponentType<
  Omit<ComponentProps<typeof DatePicker>, "value" | "minValue" | "onChange"> & {
    value: LocalPickerDate | null;
    minValue?: LocalPickerDate;
    onChange: (value: LocalPickerDate | null) => void;
  }
>;

const nextLocalDate = (value: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + 1);
  return localDateTimeValue(date).slice(0, 10);
};

const purchasesPath = "/dashboard/requirements/purchases";

export default function ProductBiddingWorkspace({ fixedMode = "seller", openCreate = false, eventId = "", onCreateClose }: {
  fixedMode?: Mode;
  openCreate?: boolean;
  eventId?: string;
  onCreateClose?: () => void;
}) {
  const router = useRouter();
  const { user } = useContext(AuthContext);
  const client = useQueryClient();
  const role = String(user?.role || "").toLowerCase();
  const isAdmin = role === "admin";
  const isInternalSellerPreview = ["admin", "operator", "team"].includes(role);
  const provided = user?.providedCapabilities || [];
  const sought = user?.soughtCapabilities || [];
  const canBuy = isAdmin || (role === "associate" && (sought.includes("buyer") || provided.includes("buyer")));
  const mode = fixedMode;
  const [sellerView, setSellerView] = useState<SellerView>("available");
  const [showCreate, setShowCreate] = useState(openCreate);
  const [titleEdited, setTitleEdited] = useState(false);
  const [location, setLocation] = useState<StructuredLocation | null>(null);
  const [deliveryPin, setDeliveryPin] = useState("");
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const requestKey = useRef<string | null>(null);
  const [activeOffer, setActiveOffer] = useState<EventRow | null>(null);
  const [pageError, setPageError] = useState("");
  const [createError, setCreateError] = useState("");
  const [createErrors, setCreateErrors] = useState<CreateErrors>({});
  const [offerError, setOfferError] = useState("");
  const [openMode, setOpenMode] = useState<OpenMode>("now");
  const [productSearch, setProductSearch] = useState("");
  const [variantSearch, setVariantSearch] = useState("");
  const [buyerCompany, setBuyerCompany] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [sellerCompanyId, setSellerCompanyId] = useState("");
  const [sellerCompanyName, setSellerCompanyName] = useState("");
  const debouncedProductSearch = useDebouncedValue(productSearch.trim(), 300);
  const debouncedVariantSearch = useDebouncedValue(variantSearch.trim(), 300);
  const createErrorRef = useRef<HTMLDivElement>(null);
  const productInputRef = useRef<HTMLInputElement>(null);
  const variantInputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<any>({
    title: "",
    product: "",
    productVariant: "",
    quantity: "",
    unit: "MT",
    specifications: "",
    deliveryDate: "",
    opensAt: "",
    closesAt: "",
  });
  const [offer, setOffer] = useState<any>({
    listing: "",
    unitPrice: "",
    offeredQuantity: "",
    unit: "MT",
    validUntil: "",
    note: "",
  });

  const eventsQuery = useQuery({
    queryKey: ["product-bidding", mode, sellerView, sellerCompanyId, eventId],
    queryFn: async (): Promise<SellerPayload> => {
      const response = await getData(productBiddingRoutes.list, {
        mode,
        ...(mode === "buyer" && eventId ? { eventId } : {}),
        ...(mode === "seller" ? { view: sellerView } : {}),
        ...(mode === "seller" && isInternalSellerPreview ? { sellerCompanyId } : {}),
      }, { cacheMode: "bypass" });
      return {
        rows: response.data.data || [],
        meta: response.data.meta,
        eligibleListings: response.data.eligibleListings || [],
      };
    },
    enabled: !openCreate && Boolean(user) && (mode !== "seller" || !isInternalSellerPreview || Boolean(sellerCompanyId)),
  });

  const productsQuery = useQuery({
    queryKey: ["bidding-products", debouncedProductSearch],
    queryFn: async () =>
      (await getData(productRoutes.getAll, {
        limit: 50,
        sort: "name:asc",
        ...(debouncedProductSearch ? { search: debouncedProductSearch } : {}),
      }, { cacheMode: "bypass" })).data?.data?.data || [],
    enabled: mode === "buyer" && showCreate,
  });

  const productVariantsQuery = useQuery({
    queryKey: ["bidding-product-variants", draft.product, debouncedVariantSearch],
    queryFn: async () =>
      (await getData(productVariantRoutes.getAll, {
        product: draft.product,
        limit: 50,
        sort: "name:asc",
        ...(debouncedVariantSearch ? { search: debouncedVariantSearch } : {}),
      }, { cacheMode: "bypass" })).data?.data?.data || [],
    enabled: mode === "buyer" && showCreate && Boolean(draft.product),
  });

  const buyerContactsQuery = useQuery({
    queryKey: ["bidding-buyer-contacts", buyerCompany],
    queryFn: async () => (await getData(productBiddingRoutes.buyerContacts, { companyId: buyerCompany }, { cacheMode: "bypass" })).data?.data || [],
    enabled: isAdmin && mode === "buyer" && showCreate && Boolean(buyerCompany),
  });

  const matchingListings = useMemo(
    () =>
      (eventsQuery.data?.eligibleListings || []).filter((row: any) => {
        const variantId = row?.productVariant?._id || row?.productVariant;
        return !activeOffer || String(variantId || "") === String(activeOffer.productVariant?._id || activeOffer.productVariant || "");
      }),
    [eventsQuery.data?.eligibleListings, activeOffer]
  );

  const productOptions = useMemo(() => {
    return (productsQuery.data || []).map((p: any) => ({
      id: String(p._id),
      name: String(p.name || "Product"),
      category: p.category?.name || p.subCategory?.name || "",
    }));
  }, [productsQuery.data]);

  const variantOptions = useMemo(
    () => (productVariantsQuery.data || []).map((variant: any) => ({
      id: String(variant._id),
      name: String(variant.name || "Variant"),
    })),
    [productVariantsQuery.data]
  );

  const listingOptions = useMemo(() => {
    return matchingListings.map((row: any) => ({
      id: String(row._id),
      name: `${row.productVariant?.product?.name || "Product"} — ${row.productVariant?.name || "Variant"}`,
      status: row.isLive ? "Live" : "Offline",
    }));
  }, [matchingListings]);

  const refresh = () => {
    client.invalidateQueries({ queryKey: ["product-bidding"] });
    client.invalidateQueries({ queryKey: ["requirements-workspace"] });
  };

  const clearCreateFieldError = (field: CreateField) => {
    if (!createErrors[field]) return;
    const next = { ...createErrors };
    delete next[field];
    setCreateErrors(next);
    if (!Object.keys(next).length) setCreateError("");
  };

  const updateDisclosureField = (field: "title" | "specifications", value: string) => {
    const violation = detectOffPlatformDisclosure(value);
    setDraft((current: any) => ({ ...current, [field]: value }));
    const next = { ...createErrors };
    if (violation) next[field] = violation.message;
    else delete next[field];
    setCreateErrors(next);
    if (!Object.keys(next).length) setCreateError("");
  };

  const resetCreateForm = () => {
    requestKey.current = null;
    setTitleEdited(false);
    setLocation(null);
    setDeliveryPin("");
    setOpenMode("now");
    setCreateError("");
    setCreateErrors({});
    setProductSearch("");
    setVariantSearch("");
    setBuyerCompany("");
    setBuyerContact("");
    setDraft({
      title: "", product: "", productVariant: "", quantity: "", unit: "MT",
      specifications: "", deliveryDate: "", opensAt: "", closesAt: "",
    });
  };

  const focusCreateError = (errors: CreateErrors) => {
    const firstField = Object.keys(errors)[0];
    window.setTimeout(() => {
      const field = firstField ? document.getElementById(`buying-request-${firstField}`) : null;
      if (field instanceof HTMLElement) {
        field.scrollIntoView({ behavior: "smooth", block: "center" });
        (field.querySelector<HTMLElement>('input:not([type="hidden"]), button, [tabindex="0"]') || field).focus();
      } else {
        createErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        createErrorRef.current?.focus();
      }
    }, 0);
  };

  const action = useMutation({
    mutationFn: async ({ url, body = {}, method = "post" }: any) => (method === "delete" ? deleteData(url) : postData(url, body)),
    onSuccess: () => {
      setPageError("");
      setActiveOffer(null);
      refresh();
    },
    onError: (e) => setPageError(message(e)),
  });

  const selectedProduct = useRef("");
  const selectedGrade = useRef("");
  const titleUnit = ({ KG: "kilogram", MT: "metric ton", Quintal: "quintal" } as Record<string, string>)[draft.unit];
  const suggestedTitle = draft.product && draft.productVariant && Number(draft.quantity) > 0 && titleUnit
    ? `${[selectedGrade.current, selectedProduct.current].filter(Boolean).join(" ")} · ${draft.quantity} ${titleUnit}${Number(draft.quantity) === 1 ? "" : "s"}`.slice(0, 160)
    : "";
  const title = titleEdited ? draft.title : suggestedTitle;

  const create = useMutation({
    mutationFn: async ({ effectiveOpensAt }: { effectiveOpensAt: Date }) => {
      requestKey.current ??= window.crypto.randomUUID();
      const created = await postData(productBiddingRoutes.create, {
        title: title.trim(),
        product: draft.product,
        productVariant: draft.productVariant,
        unit: draft.unit,
        specifications: draft.specifications,
        deliveryPin: deliveryPin.trim(),
        deliveryDay: draft.deliveryDate,
        timeZone,
        ...(location ? { deliveryCoordinates: { latitude: location.latitude, longitude: location.longitude } } : {}),
        ...(isAdmin ? { buyerCompany, buyer: buyerContact } : {}),
        quantity: Number(draft.quantity),
        deliveryDate: new Date(`${draft.deliveryDate}T00:00:00`).toISOString(),
        requestKey: requestKey.current,
        schedule: {
          mode: openMode,
          ...(openMode === "scheduled" ? { opensAt: effectiveOpensAt.toISOString() } : {}),
          closesAt: new Date(draft.closesAt).toISOString(),
        },
      }, {}, { timeoutMs: 20000 });
      return String(created.data.data._id);
    },
    onSuccess: (id) => {
      setShowCreate(false);
      resetCreateForm();
      refresh();
      router.replace(`${purchasesPath}/${id}`);
    },
    onError: (e) => {
      const timeout = ["ECONNABORTED", "ETIMEDOUT"].includes((e as { code?: string })?.code || "");
      setCreateError(timeout ? "The request is taking longer than expected. Retry to check whether it was saved." : message(e));
      focusCreateError({});
    },
  });

  const submitOffer = useMutation({
    mutationFn: () =>
      putData(productBiddingRoutes.offer(activeOffer!._id), {
        ...offer,
        unitPrice: Number(offer.unitPrice),
        offeredQuantity: Number(offer.offeredQuantity),
        validUntil: offer.validUntil || null,
      }),
    onSuccess: () => {
      setActiveOffer(null);
      setOfferError("");
      refresh();
    },
    onError: (e) => setOfferError(message(e)),
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: CreateErrors = {};
    const now = new Date();
    const effectiveOpensAt = openMode === "now" ? now : new Date(draft.opensAt);
    const closesAt = new Date(draft.closesAt);
    const titleViolation = detectOffPlatformDisclosure(title);
    const specificationsViolation = detectOffPlatformDisclosure(draft.specifications);
    if (isAdmin && !buyerCompany) errors.buyerCompany = "Select the company that owns this purchase request.";
    if (isAdmin && !buyerContact) errors.buyer = "Select an approved buyer contact for the company.";
    if (!draft.product) errors.product = "Search for and select a product.";
    if (!draft.productVariant) errors.productVariant = "Select the required variant or grade.";
    if (!Number.isFinite(Number(draft.quantity)) || Number(draft.quantity) <= 0) errors.quantity = "Enter a quantity greater than zero.";
    if (!title.trim() && !errors.product && !errors.productVariant && !errors.quantity) errors.title = "Enter a title for the buying requirement.";
    else if (titleViolation) errors.title = titleViolation.message;
    if (openMode === "scheduled" && (!draft.opensAt || Number.isNaN(effectiveOpensAt.getTime()) || effectiveOpensAt <= now)) {
      errors.opensAt = "Choose an opening time in the future.";
    }
    if (!draft.closesAt || Number.isNaN(closesAt.getTime())) errors.closesAt = "Choose a closing date and time.";
    else if (closesAt <= effectiveOpensAt) errors.closesAt = "Closing must be later than opening.";
    if (!draft.deliveryDate) errors.deliveryDate = "Choose a delivery date.";
    else if (draft.deliveryDate < nextLocalDate(draft.closesAt)) errors.deliveryDate = "Delivery must be on a later day than closing.";
    if (!draft.specifications.trim()) errors.specifications = "Enter specifications and terms.";
    else if (specificationsViolation) errors.specifications = specificationsViolation.message;
    if (deliveryPin.trim() && !/^[1-9][0-9]{5}$/.test(deliveryPin.trim())) errors.deliveryPin = "Enter a six-digit Indian PIN code.";
    if (Object.keys(errors).length) {
      setCreateErrors(errors);
      setCreateError("");
      focusCreateError(errors);
      return;
    }
    setCreateErrors({});
    setCreateError("");
    create.mutate({ effectiveOpensAt });
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer.listing) {
      setOfferError("Please select a matching trade listing.");
      return;
    }
    if (!offer.unitPrice || Number(offer.unitPrice) <= 0) {
      setOfferError("Please enter a valid unit price.");
      return;
    }
    if (!offer.offeredQuantity || Number(offer.offeredQuantity) <= 0) {
      setOfferError("Please enter a valid offered quantity.");
      return;
    }
    setOfferError("");
    submitOffer.mutate();
  };

  const clearProductSelection = () => {
    setDraft((current: any) => ({ ...current, product: "", productVariant: "" }));
    setVariantSearch("");
    variantInputRef.current?.blur();
  };

  const handleProductInputChange = (value: string) => {
    setProductSearch(value);
  };

  const handleProductSelection = (key: React.Key | null) => {
    if (key == null) {
      clearProductSelection();
      return;
    }
    const selected = productOptions.find((option) => option.id === String(key));
    if (!selected) return;
    const productChanged = String(draft.product || "") !== selected.id;
    setDraft((current: any) => productChanged
      ? { ...current, product: selected.id, productVariant: "" }
      : { ...current, product: selected.id });
    selectedProduct.current = selected.name;
    setProductSearch(selected.name);
    if (productChanged) setVariantSearch("");
    clearCreateFieldError("product");
  };

  const handleVariantInputChange = (value: string) => {
    setVariantSearch(value);
  };

  const handleVariantSelection = (key: React.Key | null) => {
    if (key == null) {
      setDraft((current: any) => ({ ...current, productVariant: "" }));
      return;
    }
    const selected = variantOptions.find((option) => option.id === String(key));
    if (!selected) return;
    setDraft((current: any) => ({ ...current, productVariant: selected.id }));
    selectedGrade.current = selected.name;
    setVariantSearch(selected.name);
    clearCreateFieldError("productVariant");
  };

  const productSearchPending = productSearch.trim() !== debouncedProductSearch || productsQuery.isFetching;
  const variantSearchPending = variantSearch.trim() !== debouncedVariantSearch || productVariantsQuery.isFetching;

  const themeField = {
    label: "font-bold text-[10px] sm:text-[11px]  tracking-wider text-default-500 mb-1",
    inputWrapper:
      "h-12 rounded-xl sm:rounded-2xl border-default-200 bg-content1 hover:bg-default-50 data-[focus=true]:border-obaol-700 data-[focus=true]:ring-2 data-[focus=true]:ring-obaol-500/20 transition-all border shadow-none",
    trigger:
      "h-12 rounded-xl sm:rounded-2xl border-default-200 bg-content1 hover:bg-default-50 data-[open=true]:border-obaol-700 data-[open=true]:ring-2 data-[open=true]:ring-obaol-500/20 transition-all border shadow-none",
  };

  const textareaThemeField = {
    label: "font-bold text-[10px] sm:text-[11px]  tracking-wider text-default-500 mb-1",
    inputWrapper:
      "py-3 rounded-xl sm:rounded-2xl border-default-200 bg-content1 hover:bg-default-50 data-[focus=true]:border-obaol-700 data-[focus=true]:ring-2 data-[focus=true]:ring-obaol-500/20 transition-all border shadow-none",
  };

  const rows = eventsQuery.data?.rows || [];
  const sellerMeta = eventsQuery.data?.meta;

  return (
    <main className="mx-auto w-full max-w-[1400px] p-4 md:p-8">
      {!openCreate && <>
      {mode === "buyer" ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Button as={Link} href="/dashboard/requirements" variant="light">Back to Requirements</Button>
          <span className="text-sm font-semibold text-default-500">Buying requirement</span>
        </div>
      ) : (
        <header className="mb-6 rounded-3xl border border-obaol-400/30 bg-gradient-to-br from-obaol-50/70 to-background p-5 dark:from-obaol-950/15">
          <h1 className="text-3xl font-black">Purchase Opportunities</h1>
          <p className="mt-1 text-sm text-default-500">Find product requirements and submit a confidential price offer from your company.</p>
        </header>
      )}
      {pageError && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-danger-500/30 bg-danger-500/10 p-4 text-sm font-semibold text-danger-500"
        >
          <span>{pageError}</span>
          <Button isIconOnly size="sm" variant="light" color="danger" onPress={() => setPageError("")} aria-label="Dismiss error">
            <FiX size={16} />
          </Button>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {mode === "seller" ? <Tabs selectedKey={sellerView} onSelectionChange={(key) => setSellerView(String(key) as SellerView)} color="primary" variant="underlined" aria-label="Purchase opportunity views">
          <Tab key="available" title="Open" />
          <Tab key="participating" title="My Offers" />
          <Tab key="history" title="Closed" />
        </Tabs> : null}
        <Button isIconOnly variant="light" aria-label="Refresh" onPress={() => refresh()}>
          <FiRefreshCw />
        </Button>
      </div>

      {mode === "seller" && isInternalSellerPreview ? (
        <section className="mb-5 rounded-2xl border border-obaol-400/30 bg-obaol-50/50 p-4 dark:bg-obaol-950/10" aria-label="Seller company preview">
          <p className="mb-2 text-sm font-bold">Preview as seller company</p>
          <CompanySearch
            defaultSelected={sellerCompanyId || null}
            onSelect={(id) => {
              setSellerCompanyId(id || "");
              setSellerCompanyName("");
            }}
            onSelectCompany={(company) => setSellerCompanyName(company?.name || "")}
          />
          <p className="mt-2 text-xs text-default-500">
            {sellerCompanyId ? `Showing exactly what ${sellerCompanyName || "the selected company"} can access. Preview is read-only.` : "Select a company to load its eligible purchase opportunities."}
          </p>
        </section>
      ) : null}

      {eventsQuery.isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Spinner color="primary" />
        </div>
      ) : eventsQuery.isError ? (
        <p role="alert" className="text-sm text-danger">Purchase requests could not be loaded. Use Refresh to try again.</p>
      ) : eventId && rows.length === 0 ? (
        <p role="status" className="text-sm text-default-500">This purchase request is unavailable.</p>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-divider px-5 py-20 text-center">
          <FiLock className="mx-auto mb-3 text-3xl text-default-300" />
          <h2 className="font-bold">{mode === "buyer" ? "No purchase requests here" : sellerView === "available" ? "No available purchase opportunities" : sellerView === "participating" ? "You are not participating in any purchase opportunities" : "No purchase opportunity history yet"}</h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-default-500">{mode === "buyer"
            ? "Post what your company needs, then return here to compare confidential seller offers and choose a supplier."
            : isInternalSellerPreview && !sellerCompanyId
              ? "Select a seller company to preview its eligible opportunities."
              : sellerView === "available" && sellerMeta?.approvedListingCount === 0
                ? "Your company has no approved trade listings. Add a listing before responding to buyer requests."
                : sellerView === "available"
                  ? "No matching purchase opportunities are available for your company’s approved trade listings. Add or update your trade listings to match the products and grades buyers are requesting."
                  : "No purchase opportunities are available in this view."}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {mode === "seller" ? <Button as={Link} href="/dashboard/product" variant="flat">Manage trade listings</Button> : null}
            {mode === "seller" && canBuy ? <Button as={Link} href="/dashboard/requirements/new?buy=1" variant="light">Create a buying requirement</Button> : null}
          </div>
        </div>
      ) : (
        <section className={eventId ? "grid gap-4" : "grid gap-4 lg:grid-cols-2"}>
          {rows.map((item) => (
            <article key={item._id} className="rounded-3xl border border-divider bg-content1 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-obaol-700 dark:text-obaol-300">
                    {item.product?.name || "Product requirement"}
                  </p>
                  {mode === "buyer"
                    ? <h1 className="mt-1 text-3xl font-black">{item.title}</h1>
                    : <h2 className="mt-1 text-xl font-black">{item.title}</h2>}
                </div>
                <Chip
                  size="sm"
                  color={
                    item.status === "OPEN"
                      ? "success"
                      : item.status === "CANCELLED"
                        ? "danger"
                        : item.status === "AWARDED"
                          ? "primary"
                          : "default"
                  }
                  variant="flat"
                >
                  {item.status}
                </Chip>
              </div>
              {isAdmin && mode === "buyer" ? <p className="mt-2 text-xs text-default-500">{typeof item.buyerCompany === "object" ? item.buyerCompany?.name || "Unknown company" : "Unknown company"} · {typeof item.buyer === "object" ? item.buyer?.name || "Unknown buyer contact" : "Unknown buyer contact"}</p> : null}

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-default-50 p-4 text-sm dark:bg-content2">
                <div>
                  <span className="text-default-400">Quantity</span>
                  <p className="font-bold">
                    {item.quantity} {item.unit}
                  </p>
                </div>
                <div>
                  <span className="text-default-400">Offers</span>
                  <p className="font-bold">{item.offerCount}</p>
                </div>
                <div>
                  <span className="text-default-400">Opens</span>
                  <p className="font-medium">{dateText(item.opensAt)}</p>
                </div>
                <div>
                  <span className="text-default-400">Closes</span>
                  <p className="font-medium">{dateText(item.closesAt)}</p>
                </div>
              </div>

              {(item.deliveryDay || item.deliveryDate || item.deliveryPin || item.deliveryLocation || (mode === "buyer" && item.deliveryCoordinates)) && (
                <p className="mt-3 text-sm text-default-600">
                  {[
                    item.deliveryDay ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(item.deliveryDay))
                      : item.deliveryDate ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(item.deliveryDate)) : "",
                    item.deliveryPin ? `PIN ${item.deliveryPin}` : item.deliveryLocation,
                    mode === "buyer" && item.deliveryCoordinates ? `${item.deliveryCoordinates.latitude.toFixed(5)}, ${item.deliveryCoordinates.longitude.toFixed(5)}` : "",
                  ].filter(Boolean).join(" · ")}
                </p>
              )}
              {item.specifications && <p className="mt-3 text-sm text-default-600">{item.specifications}</p>}

              {mode === "seller" && item.ownOffer && (
                <div className="mt-3 rounded-2xl border border-success-300/40 bg-success-500/10 p-3.5 text-sm">
                  <strong className="text-success-500">Your sealed offer:</strong> {item.ownOffer.unitPrice} / {item.ownOffer.unit} ·{" "}
                  {item.ownOffer.status}
                </div>
              )}

              {mode === "buyer" && item.status === "OPEN" && (
                <p className="mt-3 flex items-center gap-2 text-xs text-default-500">
                  <FiLock />
                  Offer identities and prices unlock only after closing.
                </p>
              )}

              {mode === "buyer" && item.offers?.length ? (
                <div className="mt-4 space-y-2">
                  {item.offers
                    .filter((o) => o.status === "SUBMITTED" || o.status === "AWARDED")
                    .map((o) => (
                      <div key={o._id} className="flex items-center justify-between gap-3 rounded-2xl border border-divider p-3.5">
                        <div>
                          <p className="font-bold">{o.sellerCompany?.name || "Seller"}</p>
                          <p className="text-xs text-default-500">
                            {o.offeredQuantity} {o.unit} · {o.unitPrice} per {o.unit}
                          </p>
                        </div>
                        {item.status === "CLOSED" && (
                          <Button
                            size="sm"
                            color="primary"
                            className="font-bold"
                            onPress={() => action.mutate({ url: productBiddingRoutes.award(item._id), body: { offerId: o._id } })}
                          >
                            Select winner
                          </Button>
                        )}
                      </div>
                    ))}
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {mode === "seller" && !isInternalSellerPreview && item.status === "OPEN" && (
                  <Button
                    color="primary"
                    variant="flat"
                    className="font-bold"
                    onPress={() => {
                      setOfferError("");
                      setActiveOffer(item);
                      setOffer(
                        item.ownOffer
                          ? {
                              listing: item.ownOffer.listing?._id || item.ownOffer.listing,
                              unitPrice: item.ownOffer.unitPrice,
                              offeredQuantity: item.ownOffer.offeredQuantity,
                              unit: item.ownOffer.unit,
                              validUntil: item.ownOffer.validUntil?.slice(0, 10) || "",
                              note: item.ownOffer.note || "",
                            }
                          : {
                              listing: "",
                              unitPrice: "",
                              offeredQuantity: item.quantity,
                              unit: item.unit,
                              validUntil: "",
                              note: "",
                            }
                      );
                    }}
                  >
                    {item.ownOffer ? "Revise offer" : "Submit offer"}
                  </Button>
                )}
                {mode === "seller" && item.status === "OPEN" && item.ownOffer?.status === "SUBMITTED" && (
                  <Button
                    color="danger"
                    variant="light"
                    onPress={() => action.mutate({ url: productBiddingRoutes.offer(item._id), method: "delete" })}
                  >
                    Withdraw
                  </Button>
                )}
                {mode === "buyer" && item.status === "OPEN" && (
                  <Button variant="flat" onPress={() => action.mutate({ url: productBiddingRoutes.close(item._id) })}>
                    Close now
                  </Button>
                )}
                {mode === "buyer" && !["AWARDED", "CANCELLED"].includes(item.status) && (
                  <Button
                    color="danger"
                    variant="light"
                    onPress={() => action.mutate({ url: productBiddingRoutes.cancel(item._id), body: {} })}
                  >
                    Cancel
                  </Button>
                )}
                {item.draftEnquiry && (
                  <>
                    <Button as="a" href={`/dashboard/enquiries/${item.draftEnquiry}`} variant="flat">
                      Review draft
                    </Button>
                    <Button color="success" onPress={() => action.mutate({ url: productBiddingRoutes.confirmEnquiry(item._id) })}>
                      Confirm enquiry
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      </>}
      {openCreate && user && !canBuy && (
        <div role="alert" className="flex items-center gap-3 text-sm text-danger">
          An approved buyer or administrator account is required.
          <Button onPress={onCreateClose} variant="light">Back to choices</Button>
        </div>
      )}
      {openCreate && !user && <Spinner label="Loading buyer account" />}

      {/* Create Sealed Bidding Event Modal */}
      <Modal
        isOpen={showCreate && canBuy}
        hideCloseButton={create.isPending}
        isDismissable={false}
        isKeyboardDismissDisabled
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setShowCreate(false);
            resetCreateForm();
            onCreateClose?.();
          }
        }}
        size="3xl"
        scrollBehavior="inside"
        backdrop="opaque"
        classNames={{
          backdrop: "bg-black/45",
          base: "border border-default-200 bg-content1 shadow-none rounded-2xl sm:rounded-3xl",
          header: "border-b border-default-100 px-5 py-4 sm:px-7 sm:py-5",
          body: "px-5 py-5 sm:px-7",
          footer: "border-t border-default-100 px-5 py-4 sm:px-7",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <form noValidate onSubmit={handleCreateSubmit} className="contents" aria-busy={create.isPending}>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs font-black tracking-[0.2em] text-obaol-700 dark:text-obaol-300">
                  <FiLock size={13} />
                  <span>Sealed Procurement</span>
                </div>
                <h2 className="text-xl font-black text-foreground sm:text-2xl">Create buying requirement</h2>
                <p className="text-xs font-normal text-default-500 sm:text-sm">
                  Prices remain strictly confidential and sealed until the scheduled event close.
                </p>
              </ModalHeader>
              <ModalBody className="gap-5">
                {(createError || Object.keys(createErrors).length > 0) && (
                  <div ref={createErrorRef} tabIndex={-1} role="alert" className="rounded-xl border border-danger-300 bg-danger-50 px-4 py-3 text-sm font-medium text-danger-700 outline-none dark:bg-danger-500/10 dark:text-danger-400">
                    {createError || Object.values(createErrors).join(" ")}
                  </div>
                )}

                {isAdmin ? (
                  <section aria-labelledby="ownership-heading" className="space-y-4 rounded-2xl border border-obaol-400/35 bg-obaol-50/40 p-4 sm:p-5 dark:bg-obaol-950/10">
                    <div>
                      <h3 id="ownership-heading" className="font-bold text-foreground">Request ownership</h3>
                      <p className="text-xs text-default-500">Choose the company and approved associate who will own this request and receive bidding notifications.</p>
                    </div>
                    <div id="buying-request-buyerCompany">
                      <CompanySearch
                        defaultSelected={buyerCompany || null}
                        onSelect={(id) => {
                          setBuyerCompany(id || "");
                          setBuyerContact("");
                          clearCreateFieldError("buyerCompany");
                          clearCreateFieldError("buyer");
                        }}
                      />
                      {createErrors.buyerCompany ? <p className="mt-1 text-xs text-danger">{createErrors.buyerCompany}</p> : null}
                    </div>
                    <Select
                      id="buying-request-buyer"
                      label="Buyer contact"
                      placeholder={!buyerCompany ? "Select a company first" : buyerContactsQuery.isLoading ? "Loading approved contacts…" : "Select an approved contact"}
                      selectedKeys={buyerContact ? [buyerContact] : []}
                      onSelectionChange={(keys) => { setBuyerContact(String(Array.from(keys)[0] || "")); clearCreateFieldError("buyer"); }}
                      isDisabled={!buyerCompany || buyerContactsQuery.isLoading || buyerContactsQuery.isError}
                      isLoading={buyerContactsQuery.isLoading}
                      isInvalid={Boolean(createErrors.buyer)}
                      errorMessage={createErrors.buyer || (buyerContactsQuery.isError ? "Unable to load approved contacts." : buyerCompany && !buyerContactsQuery.isLoading && !(buyerContactsQuery.data || []).length ? "This company has no active approved contacts." : undefined)}
                      classNames={themeField}
                    >
                      {(buyerContactsQuery.data || []).map((contact: any) => <SelectItem key={contact._id} textValue={contact.name}>{contact.name} · {contact.email}</SelectItem>)}
                    </Select>
                  </section>
                ) : null}

                <section aria-labelledby="requirement-heading" className="space-y-4 rounded-2xl border border-default-200 bg-default-50 p-4 sm:p-5 dark:bg-content2">
                  <div>
                    <h3 id="requirement-heading" className="font-bold text-foreground">Requirement</h3>
                    <p className="text-xs text-default-500">Describe what you need without sharing direct contact details.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Autocomplete
                    ref={productInputRef}
                    id="buying-request-product"
                    label="Product"
                    placeholder="Search and select product"
                    variant="bordered"
                    isRequired
                    className="md:col-span-2"
                    items={productOptions}
                    selectedKey={draft.product || null}
                    inputValue={productSearch}
                    onInputChange={handleProductInputChange}
                    onSelectionChange={handleProductSelection}
                    onOpenChange={(open) => {
                      if (open) variantInputRef.current?.blur();
                    }}
                    allowsCustomValue={false}
                    isInvalid={Boolean(createErrors.product)}
                    errorMessage={createErrors.product}
                    maxListboxHeight={224}
                    startContent={<FiSearch className="shrink-0 text-default-400 text-sm" />}
                    inputProps={{
                      classNames: {
                        label: themeField.label,
                        inputWrapper: themeField.inputWrapper,
                      },
                    }}
                    listboxProps={{
                      emptyContent: productSearchPending
                        ? "Searching products..."
                        : productsQuery.isError
                          ? (
                            <div className="flex flex-col items-center gap-2 py-2">
                              <span>Unable to load products.</span>
                              <Button size="sm" variant="flat" onPress={() => productsQuery.refetch()}>Try again</Button>
                            </div>
                          )
                          : "No matching products found",
                    }}
                    popoverProps={{
                      placement: "bottom-start",
                      shouldFlip: true,
                      classNames: {
                        content: "border border-default-200 bg-content1 shadow-none z-[120] max-h-60",
                      },
                    }}
                  >
                    {(p: any) => (
                      <AutocompleteItem key={p.id} textValue={p.name}>
                        <div className="flex items-center justify-between py-0.5">
                          <span className="text-sm font-semibold text-foreground">{p.name}</span>
                          {p.category && <span className="text-[11px]  tracking-wider text-default-400">{p.category}</span>}
                        </div>
                      </AutocompleteItem>
                    )}
                  </Autocomplete>
                  <Autocomplete
                    ref={variantInputRef}
                    id="buying-request-productVariant"
                    label="Variant / Grade"
                    placeholder={draft.product ? "Search and select variant" : "Select a product first"}
                    variant="bordered"
                    isRequired
                    isDisabled={!draft.product}
                    isLoading={Boolean(draft.product) && variantSearchPending}
                    className="md:col-span-2"
                    items={variantOptions}
                    selectedKey={draft.productVariant || null}
                    inputValue={variantSearch}
                    onInputChange={handleVariantInputChange}
                    onSelectionChange={handleVariantSelection}
                    onOpenChange={(open) => {
                      if (open) productInputRef.current?.blur();
                    }}
                    allowsCustomValue={false}
                    isInvalid={Boolean(createErrors.productVariant)}
                    errorMessage={createErrors.productVariant}
                    maxListboxHeight={224}
                    startContent={<FiLayers className="shrink-0 text-default-400 text-sm" />}
                    inputProps={{ classNames: { label: themeField.label, inputWrapper: themeField.inputWrapper } }}
                    listboxProps={{
                      emptyContent: !draft.product
                        ? "Select a product first"
                        : variantSearchPending
                          ? "Searching variants..."
                          : productVariantsQuery.isError
                            ? (
                              <div className="flex flex-col items-center gap-2 py-2">
                                <span>Unable to load variants.</span>
                                <Button size="sm" variant="flat" onPress={() => productVariantsQuery.refetch()}>Try again</Button>
                              </div>
                            )
                            : variantSearch.trim()
                              ? "No matching variants found"
                              : "No variants found for this product",
                    }}
                    popoverProps={{ placement: "bottom-start", shouldFlip: true, classNames: { content: "border border-default-200 bg-content1 shadow-none z-[120] max-h-60" } }}
                  >
                    {(variant: any) => <AutocompleteItem key={variant.id} textValue={variant.name}><span className="text-sm font-semibold text-foreground">{variant.name}</span></AutocompleteItem>}
                  </Autocomplete>
                  <Input
                    id="buying-request-quantity"
                    label="Quantity"
                    placeholder="0.00"
                    type="number"
                    min="0.000001"
                    step="any"
                    variant="bordered"
                    isRequired
                    value={draft.quantity}
                    onValueChange={(val) => { setDraft((prev: any) => ({ ...prev, quantity: val })); clearCreateFieldError("quantity"); }}
                    classNames={themeField}
                    isInvalid={Boolean(createErrors.quantity)}
                    errorMessage={createErrors.quantity}
                    startContent={<FiHash className="shrink-0 text-default-400 text-sm" />}
                  />
                  <Select
                    label="Unit"
                    variant="bordered"
                    isRequired
                    selectedKeys={draft.unit ? [draft.unit] : ["MT"]}
                    onSelectionChange={(keys) => setDraft((prev: any) => ({ ...prev, unit: Array.from(keys)[0] || "MT" }))}
                    classNames={themeField}
                    startContent={<FiLayers className="shrink-0 text-default-400 text-sm" />}
                  >
                    <SelectItem key="KG" textValue="KG">
                      KG
                    </SelectItem>
                    <SelectItem key="MT" textValue="MT (Metric Ton)">
                      MT (Metric Ton)
                    </SelectItem>
                    <SelectItem key="Quintal" textValue="Quintal">
                      Quintal
                    </SelectItem>
                  </Select>
                  <div className="md:col-span-2">
                    <Input id="buying-request-title" label="Title" isRequired maxLength={160}
                      placeholder="Suggested after product, grade and quantity"
                      value={title} onValueChange={(value) => { setTitleEdited(true); updateDisclosureField("title", value); }}
                      classNames={themeField} isInvalid={Boolean(createErrors.title)} errorMessage={createErrors.title}
                    />
                    {titleEdited && suggestedTitle && (
                      <Button type="button" size="sm" variant="light" onPress={() => { setTitleEdited(false); clearCreateFieldError("title"); }}>
                        Use suggested title
                      </Button>
                    )}
                  </div>
                  </div>
                </section>

                <section aria-labelledby="schedule-heading" className="space-y-4 rounded-2xl border border-default-200 p-4 sm:p-5">
                  <div>
                    <h3 id="schedule-heading" className="font-bold text-foreground">Bidding schedule</h3>
                    <p className="text-xs text-default-500">Choose when sellers can begin and when sealed offers close. Times are in {timeZone}.</p>
                  </div>
                  <div role="group" aria-label="Opening time" className="grid grid-cols-2 gap-2 rounded-xl bg-default-100 p-1">
                    <Button type="button" size="sm" variant={openMode === "now" ? "solid" : "light"} color={openMode === "now" ? "primary" : "default"} className="font-semibold" onPress={() => { setOpenMode("now"); clearCreateFieldError("opensAt"); }}>Open now</Button>
                    <Button type="button" size="sm" variant={openMode === "scheduled" ? "solid" : "light"} color={openMode === "scheduled" ? "primary" : "default"} className="font-semibold" onPress={() => setOpenMode("scheduled")}>Schedule for later</Button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {openMode === "scheduled" ? <RequirementDatePicker
                    id="buying-request-opensAt"
                    label="Opening date and time"
                    labelPlacement="outside"
                    variant="bordered"
                    isRequired
                    granularity="minute"
                    minValue={parseDateTime(localDateTimeValue(new Date()))}
                    value={draft.opensAt ? parseDateTime(draft.opensAt) : null}
                    onChange={(value) => { setDraft((prev: any) => ({ ...prev, opensAt: value?.toString().slice(0, 16) || "" })); clearCreateFieldError("opensAt"); }}
                    isInvalid={Boolean(createErrors.opensAt)}
                    errorMessage={createErrors.opensAt}
                  /> : <div className="flex min-h-12 items-center gap-3 rounded-xl border border-success-300/50 bg-success-50 px-4 text-sm dark:bg-success-500/10">
                    <span className="grid size-8 place-items-center rounded-full bg-success-100 text-success-600 dark:bg-success-500/20"><FiClock /></span>
                    <div><p className="font-semibold text-success-700 dark:text-success-400">Starts immediately</p><p className="text-xs text-default-500">Opening time is set when you submit.</p></div>
                  </div>}
                  <RequirementDatePicker
                    id="buying-request-closesAt"
                    label="Closing date and time"
                    labelPlacement="outside"
                    variant="bordered"
                    isRequired
                    granularity="minute"
                    minValue={parseDateTime((openMode === "scheduled" && draft.opensAt) || localDateTimeValue(new Date()))}
                    value={draft.closesAt ? parseDateTime(draft.closesAt) : null}
                    onChange={(value) => { setDraft((prev: any) => ({ ...prev, closesAt: value?.toString().slice(0, 16) || "" })); clearCreateFieldError("closesAt"); }}
                    isInvalid={Boolean(createErrors.closesAt)}
                    errorMessage={createErrors.closesAt}
                  />
                  </div>
                </section>

                <section aria-labelledby="delivery-heading" className="space-y-4 rounded-2xl border border-default-200 p-4 sm:p-5">
                  <div>
                    <h3 id="delivery-heading" className="font-bold text-foreground">Delivery &amp; terms</h3>
                    <p className="text-xs text-default-500">Delivery must be scheduled after bidding has closed.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RequirementDatePicker
                    id="buying-request-deliveryDate"
                    label="Delivery date"
                    labelPlacement="outside"
                    variant="bordered"
                    isRequired
                    showMonthAndYearPickers
                    minValue={draft.closesAt ? parseDate(nextLocalDate(draft.closesAt)) : undefined}
                    value={draft.deliveryDate ? parseDate(draft.deliveryDate) : null}
                    onChange={(value) => { setDraft((prev: any) => ({ ...prev, deliveryDate: value?.toString().slice(0, 10) || "" })); clearCreateFieldError("deliveryDate"); }}
                    isInvalid={Boolean(createErrors.deliveryDate)}
                    errorMessage={createErrors.deliveryDate}
                  />
                  <Input id="buying-request-deliveryPin" label="Delivery PIN code" placeholder="e.g. 400001"
                    variant="bordered" inputMode="numeric" maxLength={6} value={deliveryPin}
                    description="Optional. You can enter a PIN or select a point on the map."
                    onValueChange={(value) => { setDeliveryPin(value); clearCreateFieldError("deliveryPin"); }}
                    isInvalid={Boolean(createErrors.deliveryPin)} errorMessage={createErrors.deliveryPin}
                    startContent={<FiMapPin className="shrink-0 text-default-400 text-sm" />}
                  />
                  <div className="md:col-span-2">
                    <LocationSelector value={location} countryCode="IN" height={250} label="Find a delivery point"
                      searchHint={/^[1-9][0-9]{5}$/.test(deliveryPin) && !location ? deliveryPin : undefined}
                      onClear={() => setLocation(null)}
                      onChange={(point) => {
                        setLocation(point);
                        if (!deliveryPin.trim() && /^[1-9][0-9]{5}$/.test(point.postalCode)) setDeliveryPin(point.postalCode);
                      }}
                    />
                  </div>
                  <Textarea
                    id="buying-request-specifications"
                    label="Specifications & Terms"
                    isRequired
                    maxLength={2000}
                    placeholder="Specify grading standards, moisture limits, packaging, or special inspection terms..."
                    variant="bordered"
                    minRows={3}
                    maxRows={5}
                    value={draft.specifications}
                    onValueChange={(val) => updateDisclosureField("specifications", val)}
                    className="md:col-span-2"
                    classNames={textareaThemeField}
                    isInvalid={Boolean(createErrors.specifications)}
                    errorMessage={createErrors.specifications}
                  />
                  </div>
                </section>
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" isDisabled={create.isPending} onPress={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  isLoading={create.isPending}
                  isDisabled={create.isPending}
                  className="font-bold"
                  startContent={!create.isPending && <FiPlus />}
                >
                  {create.isPending ? "Submitting…" : openMode === "now" ? "Open purchase request" : "Schedule purchase request"}
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* Confidential Seller Offer Modal */}
      <Modal
        isOpen={Boolean(activeOffer)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setActiveOffer(null);
            setOfferError("");
          }
        }}
        size="xl"
        scrollBehavior="inside"
        backdrop="blur"
        classNames={{
          base: "border border-default-200 bg-background/95 dark:bg-content1/95 backdrop-blur-2xl shadow-2xl rounded-3xl",
          header: "border-b border-default-100 px-6 py-5",
          body: "px-6 py-5",
          footer: "border-t border-default-100 px-6 py-4",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <form onSubmit={handleSubmitOffer} className="contents">
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-xs font-black tracking-[0.2em] text-obaol-700 dark:text-obaol-300">
                  <FiLock size={13} />
                  <span>Confidential Offer</span>
                </div>
                <h2 className="text-xl font-black text-foreground sm:text-2xl">Submit confidential offer</h2>
                <p className="text-xs font-normal text-default-500 sm:text-sm">
                  Only your company can see this price until the event closes.
                </p>
              </ModalHeader>
              <ModalBody className="space-y-4">
                {offerError && <div role="alert" className="rounded-xl border border-danger-300 bg-danger-50 px-4 py-3 text-sm font-medium text-danger-700 dark:bg-danger-500/10 dark:text-danger-400">{offerError}</div>}
                {activeOffer && (
                  <div className="flex items-center justify-between rounded-2xl border border-obaol-500/30 bg-obaol-500/10 p-3.5 text-xs text-foreground">
                    <div>
                      <p className="text-sm font-bold text-obaol-700 dark:text-obaol-300">{activeOffer.title}</p>
                      <p className="mt-0.5 text-default-400">
                        {activeOffer.product?.name || "Product requirement"} · Requirement: {activeOffer.quantity} {activeOffer.unit}
                      </p>
                    </div>
                    <Chip size="sm" variant="flat" color="primary">
                      Target: {activeOffer.quantity} {activeOffer.unit}
                    </Chip>
                  </div>
                )}
                <Autocomplete
                  label="Matching trade listing"
                  placeholder="Select or search your listing"
                  variant="bordered"
                  isRequired
                  items={listingOptions}
                  selectedKey={offer.listing || null}
                  onSelectionChange={(key) => setOffer((prev: any) => ({ ...prev, listing: key ? String(key) : "" }))}
                  startContent={<FiPackage className="shrink-0 text-default-400 text-sm" />}
                  inputProps={{
                    classNames: {
                      label: themeField.label,
                      inputWrapper: themeField.inputWrapper,
                    },
                  }}
                  listboxProps={{
                    emptyContent: "No matching listings found for this product",
                  }}
                  popoverProps={{
                    classNames: {
                      content: "border border-default-200 bg-content1 shadow-2xl z-[120]",
                    },
                  }}
                >
                  {(row: any) => (
                    <AutocompleteItem key={row.id} textValue={row.name}>
                      <div className="flex items-center justify-between gap-2 py-0.5">
                        <span className="text-sm font-semibold text-foreground">{row.name}</span>
                        <Chip size="sm" variant="flat" color={row.status === "Live" ? "success" : "default"}>
                          {row.status}
                        </Chip>
                      </div>
                    </AutocompleteItem>
                  )}
                </Autocomplete>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Unit price"
                    placeholder="0.00"
                    type="number"
                    min="0.000001"
                    step="any"
                    variant="bordered"
                    isRequired
                    value={offer.unitPrice}
                    onValueChange={(val) => setOffer((prev: any) => ({ ...prev, unitPrice: val }))}
                    classNames={themeField}
                    startContent={<span className="text-xs font-bold text-default-400">₹</span>}
                  />
                  <Input
                    label="Offered quantity"
                    placeholder="0.00"
                    type="number"
                    min="0.000001"
                    step="any"
                    variant="bordered"
                    isRequired
                    value={offer.offeredQuantity}
                    onValueChange={(val) => setOffer((prev: any) => ({ ...prev, offeredQuantity: val }))}
                    classNames={themeField}
                    startContent={<FiHash className="shrink-0 text-default-400 text-sm" />}
                  />
                  <Select
                    label="Unit"
                    variant="bordered"
                    selectedKeys={offer.unit ? [offer.unit] : ["MT"]}
                    onSelectionChange={(keys) => setOffer((prev: any) => ({ ...prev, unit: Array.from(keys)[0] || "MT" }))}
                    classNames={themeField}
                    startContent={<FiLayers className="shrink-0 text-default-400 text-sm" />}
                  >
                    <SelectItem key="KG" textValue="KG">
                      KG
                    </SelectItem>
                    <SelectItem key="MT" textValue="MT">
                      MT
                    </SelectItem>
                    <SelectItem key="Quintal" textValue="Quintal">
                      Quintal
                    </SelectItem>
                  </Select>
                  <Input
                    type="date"
                    label="Valid until"
                    variant="bordered"
                    value={offer.validUntil}
                    onValueChange={(val) => setOffer((prev: any) => ({ ...prev, validUntil: val }))}
                    classNames={themeField}
                    startContent={<FiCalendar className="shrink-0 text-default-400 text-sm" />}
                  />
                </div>
                <Textarea
                  label="Offer Note"
                  placeholder="Lead time, quality assurances, payment terms..."
                  variant="bordered"
                  minRows={2}
                  maxRows={4}
                  value={offer.note}
                  onValueChange={(val) => setOffer((prev: any) => ({ ...prev, note: val }))}
                  classNames={textareaThemeField}
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" onPress={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  isLoading={submitOffer.isPending}
                  className="font-bold"
                >
                  Seal and submit
                </Button>
              </ModalFooter>
            </form>
          )}
        </ModalContent>
      </Modal>
    </main>
  );
}
