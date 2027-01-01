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
  DatePicker,
  Input,
  Select,
  SelectItem,
  Spinner,
  Textarea,
} from "@nextui-org/react";
import {
  FiClock,
  FiHash,
  FiLayers,
  FiLock,
  FiMapPin,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import AuthContext from "@/context/AuthContext";
import { getData, postData } from "@/core/api/apiHandler";
import { productBiddingRoutes, productRoutes, productVariantRoutes } from "@/core/api/apiRoutes";
import { detectOffPlatformDisclosure } from "@/utils/offPlatformDisclosure";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import CompanySearch from "@/components/dashboard/Company/CompanySearch";

const LocationSelector = dynamic(() => import("@/components/location/LocationSelector"), {
  ssr: false,
  loading: () => <p role="status" className="text-sm text-default-500">Loading map…</p>,
});

const message = (error: any) => error?.response?.data?.message || "The request could not be completed.";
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

const chooserPath = "/dashboard/requirements/new";

export default function BuyingRequirementForm() {
  const router = useRouter();
  const { user } = useContext(AuthContext);
  const client = useQueryClient();
  const role = String(user?.role || "").toLowerCase();
  const isAdmin = role === "admin";
  const provided = user?.providedCapabilities || [];
  const sought = user?.soughtCapabilities || [];
  const canBuy = isAdmin || (role === "associate" && (sought.includes("buyer") || provided.includes("buyer")));
  const [titleEdited, setTitleEdited] = useState(false);
  const [location, setLocation] = useState<StructuredLocation | null>(null);
  const [deliveryPin, setDeliveryPin] = useState("");
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const requestKey = useRef<string | null>(null);
  const [createError, setCreateError] = useState("");
  const [createErrors, setCreateErrors] = useState<CreateErrors>({});
  const [openMode, setOpenMode] = useState<OpenMode>("now");
  const [productSearch, setProductSearch] = useState("");
  const [variantSearch, setVariantSearch] = useState("");
  const [buyerCompany, setBuyerCompany] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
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
  const productsQuery = useQuery({
    queryKey: ["bidding-products", debouncedProductSearch],
    queryFn: async () =>
      (await getData(productRoutes.getAll, {
        limit: 50,
        sort: "name:asc",
        ...(debouncedProductSearch ? { search: debouncedProductSearch } : {}),
      }, { cacheMode: "bypass" })).data?.data?.data || [],
    enabled: canBuy,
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
    enabled: canBuy && Boolean(draft.product),
  });

  const buyerContactsQuery = useQuery({
    queryKey: ["bidding-buyer-contacts", buyerCompany],
    queryFn: async () => (await getData(productBiddingRoutes.buyerContacts, { companyId: buyerCompany }, { cacheMode: "bypass" })).data?.data || [],
    enabled: isAdmin && canBuy && Boolean(buyerCompany),
  });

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
      void client.invalidateQueries({ queryKey: ["product-bidding"] });
      void client.invalidateQueries({ queryKey: ["requirements-workspace"] });
      router.replace(`/dashboard/requirements/purchases/${id}`);
    },
    onError: (e) => {
      const timeout = ["ECONNABORTED", "ETIMEDOUT"].includes((e as { code?: string })?.code || "");
      setCreateError(timeout ? "The request is taking longer than expected. Retry to check whether it was saved." : message(e));
      focusCreateError({});
    },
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

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5 px-4 pb-16 sm:px-6">
      <Button as={Link} href={chooserPath} variant="light">Back to requirement choices</Button>
      {!user ? <Spinner label="Loading buyer account" /> : !canBuy ? (
        <p role="alert" className="text-sm text-danger">An approved buyer or administrator account is required.</p>
      ) : (
        <form noValidate onSubmit={handleCreateSubmit} className="space-y-6" aria-busy={create.isPending}>
          <header className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-black tracking-[0.2em] text-obaol-700 dark:text-obaol-300">
              <FiLock size={13} />
              <span>Sealed Procurement</span>
            </div>
            <h1 className="text-2xl font-black text-foreground sm:text-3xl">Create buying requirement</h1>
            <p className="text-xs font-normal text-default-500 sm:text-sm">
              Prices remain strictly confidential and sealed until the scheduled event close.
            </p>
          </header>
          <div className="space-y-5">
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
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-divider pt-5">
            <Button type="button" variant="flat" isDisabled={create.isPending} onPress={() => router.push(chooserPath)}>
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
          </div>
        </form>
      )}
    </section>
  );
}
