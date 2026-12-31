"use client";

import ProductBiddingWorkspace from "@/components/dashboard/ProductBiddingWorkspace";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Autocomplete,
  AutocompleteItem,
  Button,
  Card,
  CardBody,
  Checkbox,
  Chip,
  Input,
  Select,
  SelectItem,
  Switch,
  Textarea,
} from "@nextui-org/react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBadgeCheck,
  LuBox,
  LuBriefcaseBusiness,
  LuCheck,
  LuChevronDown,
  LuChevronUp,
  LuEye,
  LuEyeOff,
  LuGripVertical,
  LuListChecks,
  LuMaximize2,
  LuMinimize2,
  LuPackageSearch,
  LuPlus,
  LuRadar,
  LuRoute,
  LuSparkles,
  LuTrash2,
} from "react-icons/lu";
import Title from "@/components/titles";
import { getData, postData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { showToastMessage } from "@/utils/utils";
import {
  fetchCatalogHierarchyOptions,
  type CatalogHierarchyOption,
} from "@/utils/catalogHierarchy";
import "./compact.css";

type Journey = "BUY_PRODUCT" | "HIRE_SERVICE" | "TRACK_EXISTING";
type Stage = { key: string; label: string; ownerRole: string };
type DensityPreference = "compact" | "comfortable" | null;
type ProductSearchResult = {
  product: { id: string; name: string };
  subCategory: { id: string; name: string };
  category: { id: string; name: string };
};
const DENSITY_STORAGE_KEY = "obaol:requirement-wizard-density";
const COMPACT_VIEWPORT_QUERY = "(max-width: 1535px), (max-height: 900px)";
const journeys = [
  {
    key: "BUY_PRODUCT" as Journey,
    title: "Buy a product",
    copy: "Find suppliers, compare offers, confirm an order, and follow fulfilment.",
    icon: LuPackageSearch,
    accent: "from-orange-500/20 to-amber-400/5",
  },
  {
    key: "HIRE_SERVICE" as Journey,
    title: "Hire a service",
    copy: "Describe any business outcome, find the right provider, and manage delivery.",
    icon: LuBriefcaseBusiness,
    accent: "from-sky-500/20 to-cyan-400/5",
  },
  {
    key: "TRACK_EXISTING" as Journey,
    title: "Track existing order",
    copy: "Bring an already agreed buyer–seller trade into OBAOL for confirmation and execution.",
    icon: LuRadar,
    accent: "from-emerald-500/20 to-lime-400/5",
  },
];
const categories = [
  ["LOGISTICS", "Logistics & movement"],
  ["TESTING", "Testing & quality"],
  ["PACKAGING", "Packaging & labelling"],
  ["WAREHOUSE", "Warehousing"],
  ["SOFTWARE", "Software & technology"],
  ["EMPLOYEE_SYSTEMS", "Employee systems & HR"],
  ["CONSULTING", "Consulting & advisory"],
  ["FINANCE", "Finance & risk"],
  ["COMPLIANCE", "Compliance & government services"],
  ["PROFESSIONAL", "Professional services"],
  ["OTHER", "Something else"],
];
const categoryType: Record<string, string> = {
  LOGISTICS: "TRANSPORTATION",
  TESTING: "QUALITY_TESTING",
  PACKAGING: "PACKAGING",
  WAREHOUSE: "WAREHOUSE",
};
const templates: Record<string, string[]> = {
  BUY_PRODUCT: [
    "Requirement confirmed",
    "Offers received",
    "Supplier selected",
    "Order confirmed",
    "Fulfilment in progress",
    "Delivered",
  ],
  HIRE_SERVICE: [
    "Brief confirmed",
    "Provider selected",
    "Kickoff completed",
    "Work in progress",
    "Review and approval",
    "Service completed",
  ],
  TRACK_EXISTING: [
    "Trade recorded",
    "Seller confirmed",
    "Responsibilities confirmed",
    "Execution in progress",
    "Documents and evidence reviewed",
    "Completed",
  ],
};
const supporting = [
  ["QUALITY_TESTING", "Quality testing"],
  ["PACKAGING", "Packaging"],
  ["WAREHOUSE", "Warehousing"],
  ["TRANSPORTATION", "Transportation"],
  ["FREIGHT_FORWARDING", "Freight forwarding"],
];
const responsibilityOptions = [
  ["procurement", "Procurement"],
  ["qualityTesting", "Quality testing"],
  ["packaging", "Packaging"],
  ["transportation", "Inland transportation"],
  ["shipping", "Freight / shipping"],
  ["certificates", "Certificates and customs"],
] as const;
const nice = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function NewRequirementPage() {
  const router = useRouter();
  const params = useSearchParams();
  const serviceHint = String(params.get("service") || "").toLowerCase();
  const hintedCategory =
    serviceHint === "testing"
      ? "TESTING"
      : serviceHint === "packaging"
        ? "PACKAGING"
        : serviceHint === "warehouse"
          ? "WAREHOUSE"
          : ["transportation", "freight"].includes(serviceHint)
            ? "LOGISTICS"
            : "";
  const [showBuyingForm, setShowBuyingForm] = useState(params.get("buy") === "1");
  const closeBuyingForm = () => {
    setShowBuyingForm(false);
    if (params.get("buy") === "1") router.replace("/dashboard/requirements/new");
  };
  const [step, setStep] = useState(1);
  const [journey, setJourney] = useState<Journey>(
    hintedCategory ? "HIRE_SERVICE" : "BUY_PRODUCT",
  );
  const [category, setCategory] = useState(hintedCategory);
  const [customServiceName, setCustomServiceName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [titleEdited, setTitleEdited] = useState(false);
  const [descriptionEdited, setDescriptionEdited] = useState(false);
  const [product, setProduct] = useState({
    productId: "",
    variantId: "",
    name: "",
    variant: "",
    quantity: "",
    unit: "MT",
  });
  const [productResults, setProductResults] = useState<ProductSearchResult[]>(
    [],
  );
  const [productSearchLoading, setProductSearchLoading] = useState(false);
  const [productSearchError, setProductSearchError] = useState("");
  const [variantOptions, setVariantOptions] = useState<
    CatalogHierarchyOption[]
  >([]);
  const [variantLoading, setVariantLoading] = useState(false);
  const [variantError, setVariantError] = useState("");
  const [budget, setBudget] = useState({
    amount: "",
    currency: "INR",
    flexible: true,
  });
  const [urgency, setUrgency] = useState("STANDARD");
  const [targetDate, setTargetDate] = useState("");
  const [route, setRoute] = useState({ from: "", to: "", notes: "" });
  const [supportingItems, setSupportingItems] = useState<string[]>([]);
  const [trade, setTrade] = useState({
    tradeType: "INTERNATIONAL",
    orderType: "",
    buyerMarket: "",
    creatorRole: "BUYER",
    incoterm: "",
    paymentTerms: "",
    packaging: "",
  });
  const [responsibilities, setResponsibilities] = useState<
    Record<string, string>
  >(Object.fromEntries(responsibilityOptions.map(([key]) => [key, "SELLER"])));
  const [strategy, setStrategy] = useState("MATCHED_BIDDING");
  const [identityVisibility, setIdentityVisibility] = useState("AFTER_AWARD");
  const [parties, setParties] = useState({
    requesterName: "",
    providerName: "",
    providerEmail: "",
    sellerPhone: "",
    coordinatorName: "",
  });
  const [stages, setStages] = useState<Stage[]>(
    templates.BUY_PRODUCT.map((label, index) => ({
      key: `STAGE_${index + 1}`,
      label,
      ownerRole: index < 2 ? "REQUESTER" : "PROVIDER",
    })),
  );
  const [submitting, setSubmitting] = useState(false);
  const [densityPreference, setDensityPreference] =
    useState<DensityPreference>(null);
  const [viewportCompact, setViewportCompact] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem(DENSITY_STORAGE_KEY);
    if (saved === "compact" || saved === "comfortable")
      setDensityPreference(saved);
    const media = window.matchMedia(COMPACT_VIEWPORT_QUERY);
    const syncViewportDensity = () => setViewportCompact(media.matches);
    syncViewportDensity();
    media.addEventListener("change", syncViewportDensity);
    return () => media.removeEventListener("change", syncViewportDensity);
  }, []);
  useEffect(() => {
    if (journey === "HIRE_SERVICE" || product.name.trim().length < 2) {
      setProductResults([]);
      setProductSearchError("");
      setProductSearchLoading(false);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setProductSearchLoading(true);
      setProductSearchError("");
      try {
        const response = await getData(
          "/catalog/products/search",
          { q: product.name.trim(), limit: 30 },
          { signal: controller.signal, cacheMode: "bypass" },
        );
        if (!controller.signal.aborted)
          setProductResults(
            Array.isArray(response?.data?.data) ? response.data.data : [],
          );
      } catch {
        if (!controller.signal.aborted)
          setProductSearchError(
            "Could not search products. You can still use the typed product.",
          );
      } finally {
        if (!controller.signal.aborted) setProductSearchLoading(false);
      }
    }, 300);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [journey, product.name]);
  useEffect(() => {
    if (!product.productId) {
      setVariantOptions([]);
      setVariantError("");
      setVariantLoading(false);
      return;
    }
    const controller = new AbortController();
    setVariantLoading(true);
    setVariantError("");
    fetchCatalogHierarchyOptions(
      { key: "product", id: product.productId },
      controller.signal,
    )
      .then((rows) => {
        if (!controller.signal.aborted)
          setVariantOptions(
            rows.filter((row) => row.level === "productVariant"),
          );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setVariantError("Could not load grades. You can still type one.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setVariantLoading(false);
      });
    return () => controller.abort();
  }, [product.productId]);
  const suggestedTitle = useMemo(() => {
    if (
      journey === "HIRE_SERVICE" ||
      !product.name.trim() ||
      !(Number(product.quantity) > 0) ||
      !product.unit.trim()
    )
      return "";
    const details = [
      product.quantity,
      product.unit.trim(),
      product.variant.trim(),
      product.name.trim(),
    ]
      .filter(Boolean)
      .join(" ");
    return journey === "TRACK_EXISTING"
      ? `Track existing trade: ${details}`
      : `Buy ${details}`;
  }, [journey, product]);
  const suggestedDescription = useMemo(() => {
    if (!suggestedTitle) return "";
    const details = [
      product.quantity,
      product.unit.trim(),
      product.variant.trim(),
      product.name.trim(),
    ]
      .filter(Boolean)
      .join(" ");
    if (journey === "TRACK_EXISTING") return `Track the agreed trade for ${details}, confirm the buyer and seller responsibilities, and follow fulfilment through completion.`;
    const sentences = [`Find and compare suitable suppliers for ${details}.`];
    const orderType = nice(trade.orderType);
    if (orderType) {
      const buyerMarket = trade.orderType === "EXPORT" && trade.buyerMarket ? ` for a ${nice(trade.buyerMarket).toLowerCase()}` : "";
      const destination = route.to.trim() ? ` to ${route.to.trim()}` : "";
      sentences.push(`${orderType} order${buyerMarket}${destination}.`);
    }
    if (budget.amount && Number(budget.amount) > 0) sentences.push(`Indicative ${budget.flexible ? "flexible " : ""}budget: ${budget.currency} ${Number(budget.amount).toLocaleString()}.`);
    if (urgency !== "STANDARD") sentences.push(`Urgency: ${nice(urgency)}.`);
    if (targetDate) sentences.push(`Target date: ${new Date(`${targetDate}T00:00:00`).toLocaleDateString()}.`);
    const selectedServices = supporting.filter(([key]) => supportingItems.includes(key)).map(([, name]) => name);
    if (selectedServices.length) sentences.push(`Supporting services: ${selectedServices.join(", ")}.`);
    sentences.push("Confirm the commercial terms and complete fulfilment successfully.");
    return sentences.join(" ");
  }, [budget, journey, product, route.to, suggestedTitle, supportingItems, targetDate, trade.buyerMarket, trade.orderType, urgency]);
  useEffect(() => {
    if (!titleEdited && journey !== "HIRE_SERVICE") setTitle(suggestedTitle);
  }, [journey, suggestedTitle, titleEdited]);
  useEffect(() => {
    if (!descriptionEdited && journey !== "HIRE_SERVICE")
      setDescription(suggestedDescription);
  }, [descriptionEdited, journey, suggestedDescription]);
  const compact = densityPreference
    ? densityPreference === "compact"
    : viewportCompact;
  const toggleDensity = () => {
    const next: Exclude<DensityPreference, null> = compact
      ? "comfortable"
      : "compact";
    setDensityPreference(next);
    window.localStorage.setItem(DENSITY_STORAGE_KEY, next);
  };
  const routeRelevant =
    journey === "TRACK_EXISTING" ||
    category === "LOGISTICS" ||
    ["PACKAGING", "WAREHOUSE"].includes(category);
  const selectedJourney = journeys.find((item) => item.key === journey)!;
  const JourneyIcon = selectedJourney.icon;
  const chooseJourney = (value: Journey) => {
    if (value === "BUY_PRODUCT") {
      setShowBuyingForm(true);
      return;
    }
    setJourney(value);
    if (value === "HIRE_SERVICE") {
      if (!titleEdited) setTitle("");
      if (!descriptionEdited) setDescription("");
    }
    setStrategy(value === "TRACK_EXISTING" ? "TRACK_ONLY" : "MATCHED_BIDDING");
    setStages(
      templates[value].map((label, index) => ({
        key: `STAGE_${index + 1}`,
        label,
        ownerRole: index === 0 ? "REQUESTER" : "PROVIDER",
      })),
    );

  };
  const valid = useMemo(() => {
    if (step === 1) return Boolean(journey);
    if (step === 2)
      return Boolean(
        title.trim() &&
          description.trim() &&
          (journey === "HIRE_SERVICE"
            ? category && (category !== "OTHER" || customServiceName.trim())
            : product.name.trim() &&
              Number(product.quantity) > 0 &&
              product.unit.trim()) &&
          (journey !== "TRACK_EXISTING" || (route.from.trim() && route.to.trim())) &&
          (journey !== "BUY_PRODUCT" || (trade.orderType && (!["IMPORT", "EXPORT"].includes(trade.orderType) || route.to.trim()) && (trade.orderType !== "EXPORT" || trade.buyerMarket))),
      );
    if (step === 3)
      return (
        journey !== "TRACK_EXISTING" ||
        Boolean(
          parties.providerName.trim() &&
            (parties.providerEmail.trim() || parties.sellerPhone.trim()),
        )
      );
    if (step === 4)
      return stages.length > 0 && stages.every((stage) => stage.label.trim());
    return true;
  }, [
    step,
    journey,
    title,
    description,
    category,
    customServiceName,
    product,
    trade,
    route,
    parties,
    stages,
  ]);
  const moveStage = (index: number, direction: number) => {
    const next = [...stages];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setStages(next);
  };
  const submit = async () => {
    setSubmitting(true);
    try {
      const primaryType =
        journey === "BUY_PRODUCT" || journey === "TRACK_EXISTING"
          ? "PROCUREMENT"
          : serviceHint === "freight"
            ? "FREIGHT_FORWARDING"
            : categoryType[category] || "CUSTOM_SERVICE";
      const agreedResponsibilityItems =
        journey === "TRACK_EXISTING"
          ? Object.entries(responsibilities)
              .filter(([, owner]) => owner !== "NOT_APPLICABLE")
              .map(
                ([key]) =>
                  (
                    ({
                      procurement: "PROCUREMENT",
                      qualityTesting: "QUALITY_TESTING",
                      packaging: "PACKAGING",
                      transportation: "TRANSPORTATION",
                      shipping: "FREIGHT_FORWARDING",
                      certificates: "CUSTOM_SERVICE",
                    }) as Record<string, string>
                  )[key],
              )
          : [];
      const itemTypes = Array.from(
        new Set([
          primaryType,
          ...(journey === "BUY_PRODUCT" ? supportingItems : []),
          ...agreedResponsibilityItems,
        ]),
      );
      const response = await postData(apiRoutes.requirements.create, {
        journeyType: journey,
        mode: journey === "HIRE_SERVICE" ? "SERVICE_ONLY" : "TRADE",
        serviceCategory: journey === "TRACK_EXISTING" ? "" : category,
        customServiceName:
          journey === "TRACK_EXISTING"
            ? ""
            : category === "OTHER"
              ? customServiceName
              : "",
        title,
        description,
        product:
          journey === "HIRE_SERVICE"
            ? {}
            : {
                ...product,
                quantity: Number(product.quantity || 0) || undefined,
              },
        budget:
          journey === "TRACK_EXISTING"
            ? {}
            : {
                amount: Number(budget.amount || 0) || null,
                currency: budget.currency,
                flexible: budget.flexible,
              },
        urgency: journey === "TRACK_EXISTING" ? "STANDARD" : urgency,
        targetDate: journey === "TRACK_EXISTING" ? null : targetDate || null,
        route:
          journey === "BUY_PRODUCT"
            ? { to: route.to.trim(), notes: route.notes.trim() }
            : routeRelevant
              ? route
              : {},
        trade:
          journey === "TRACK_EXISTING"
            ? { ...trade, responsibilities }
            : journey === "BUY_PRODUCT"
              ? {
                  orderType: trade.orderType,
                  buyerMarket:
                    trade.orderType === "EXPORT" ? trade.buyerMarket : "",
                }
              : {},
        fulfilmentStrategy: strategy,
        identityVisibility:
          journey === "TRACK_EXISTING" ? "PRIVATE" : identityVisibility,
        visibility:
          strategy === "TRACK_ONLY"
            ? "PRIVATE"
            : strategy === "INVITE_ONLY"
              ? "INVITE_ONLY"
              : "MATCHED",
        parties:
          journey === "TRACK_EXISTING"
            ? {
                ...parties,
                sellerName: parties.providerName,
                sellerEmail: parties.providerEmail,
              }
            : parties,
        stages,
        items: itemTypes
          .filter(Boolean)
          .map((type) => ({
            type,
            title:
              type === "CUSTOM_SERVICE"
                ? journey === "TRACK_EXISTING"
                  ? "Certificates and customs"
                  : customServiceName ||
                    categories.find((x) => x[0] === category)?.[1] ||
                    "Business service"
                : nice(type),
            fulfilmentMethod:
              journey === "TRACK_EXISTING" ? "DIRECT_ASSIGN" : strategy,
            specifications: {
              notes: description,
              serviceCategory: category,
              responsibilityOwner:
                journey === "TRACK_EXISTING"
                  ? Object.entries(responsibilities).find(
                      ([key]) =>
                        (
                          ({
                            procurement: "PROCUREMENT",
                            qualityTesting: "QUALITY_TESTING",
                            packaging: "PACKAGING",
                            transportation: "TRANSPORTATION",
                            shipping: "FREIGHT_FORWARDING",
                            certificates: "CUSTOM_SERVICE",
                          }) as Record<string, string>
                        )[key] === type,
                    )?.[1]
                  : undefined,
            },
          })),
      });
      const id = response.data?.data?._id;
      showToastMessage({
        type: "success",
        message:
          journey === "TRACK_EXISTING"
            ? "Tracking workspace created as a draft."
            : "Requirement saved as a draft.",
      });
      router.push(
        id ? `/dashboard/requirements/${id}` : "/dashboard/requirements",
      );
    } catch (error: any) {
      showToastMessage({
        type: "error",
        message:
          error?.response?.data?.message || "Requirement could not be created.",
      });
    } finally {
      setSubmitting(false);
    }
  };
  const productCoreFields = (
    <>
      <div className="grid gap-4 md:grid-cols-4">
        <Autocomplete
          label="Product"
          placeholder="Search or type a product"
          inputValue={product.name}
          selectedKey={product.productId || null}
          items={productResults}
          isLoading={productSearchLoading}
          allowsCustomValue
          isRequired
          listboxProps={{
            emptyContent:
              productSearchError ||
              (product.name.trim().length < 2
                ? "Type at least 2 characters, or keep your custom product."
                : "No catalog match. Your typed product will be used."),
          }}
          onInputChange={(value) =>
            setProduct((current) => ({
              ...current,
              productId: "",
              variantId: "",
              name: value,
              variant: "",
            }))
          }
          onSelectionChange={(key) => {
            const match = productResults.find(
              (row) => row.product.id === String(key || ""),
            );
            if (match)
              setProduct((current) => ({
                ...current,
                productId: match.product.id,
                variantId: "",
                name: match.product.name,
                variant: "",
              }));
          }}
        >
          {(row) => (
            <AutocompleteItem key={row.product.id} textValue={row.product.name}>
              <span className="block font-semibold">{row.product.name}</span>
              <span className="block text-xs text-default-500">
                {row.category.name} › {row.subCategory.name}
              </span>
            </AutocompleteItem>
          )}
        </Autocomplete>
        <Autocomplete
          label="Grade / variant"
          placeholder={
            product.productId
              ? "Select or type a grade"
              : "Type a grade or variant"
          }
          inputValue={product.variant}
          selectedKey={product.variantId || null}
          items={variantOptions}
          isLoading={variantLoading}
          allowsCustomValue
          listboxProps={{
            emptyContent:
              variantError ||
              (product.productId
                ? "No catalog grades. You can type one."
                : "Select a catalog product to see grades, or type one."),
          }}
          onInputChange={(value) =>
            setProduct((current) => ({
              ...current,
              variantId: "",
              variant: value,
            }))
          }
          onSelectionChange={(key) => {
            const match = variantOptions.find(
              (row) => row.id === String(key || ""),
            );
            if (match)
              setProduct((current) => ({
                ...current,
                variantId: match.id,
                variant: match.name,
              }));
          }}
        >
          {(row) => (
            <AutocompleteItem key={row.id} textValue={row.name}>
              {row.name}
            </AutocompleteItem>
          )}
        </Autocomplete>
        <Input
          type="number"
          min={0.01}
          step="any"
          label="Quantity"
          value={product.quantity}
          onValueChange={(value) => setProduct({ ...product, quantity: value })}
          isRequired
        />
        <Input
          label="Unit"
          placeholder="MT, kg, units…"
          value={product.unit}
          onValueChange={(value) => setProduct({ ...product, unit: value })}
          isRequired
        />
      </div>
    </>
  );
  const productSuggestionFields = (
    <>
      <Input
        label="Suggested requirement title"
        description={
          titleEdited
            ? "Your edited title will be preserved."
            : "Suggested from the product details above. Edit it if needed."
        }
        placeholder="A title will be suggested from the product details"
        value={title}
        onValueChange={(value) => {
          setTitleEdited(true);
          setTitle(value);
        }}
        isRequired
      />
      <Textarea
        minRows={4}
        label={
          journey === "TRACK_EXISTING"
            ? "Suggested agreed-trade outcome"
            : "Suggested outcome"
        }
        description={
          descriptionEdited
            ? "Your edited outcome will be preserved."
            : "Suggested from the product details above. Edit it if needed."
        }
        placeholder="An outcome will be suggested from the product details"
        value={description}
        onValueChange={(value) => {
          setDescriptionEdited(true);
          setDescription(value);
        }}
        isRequired
      />
    </>
  );
  const serviceBriefFields = (
    <>
      <Input
        label="Give this requirement a clear title"
        placeholder="Example: Implement an employee tracking system"
        value={title}
        onValueChange={setTitle}
        isRequired
      />
      <Textarea
        minRows={4}
        label="Describe the outcome you expect"
        placeholder="Explain the problem, expected result, important constraints, and what success looks like."
        value={description}
        onValueChange={setDescription}
        isRequired
      />
    </>
  );
  return (
    <section
      data-requirement-density={compact ? "compact" : "comfortable"}
      className={`mx-auto w-full px-4 transition-[max-width,padding] duration-200 ${compact ? "max-w-[1480px] pb-16" : "max-w-[1380px] pb-24"}`}
    >
      <Title title="Create Requirement" visuallyHidden />
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${compact ? "mb-4" : "mb-8"}`}
      >
        <Button
          as={Link}
          href="/dashboard/requirements"
          variant="light"
          size={compact ? "sm" : "md"}
          startContent={<LuArrowLeft />}
        >
          Requirements
        </Button>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            size="sm"
            variant="flat"
            aria-label={`Switch to ${compact ? "comfortable" : "compact"} layout`}
            startContent={compact ? <LuMaximize2 /> : <LuMinimize2 />}
            onPress={toggleDensity}
          >
            {compact ? "Comfortable" : "Compact"}
          </Button>
          <div className="flex items-center gap-3">
            <span className="text-xs font-black uppercase tracking-widest text-default-400">
              Step {step} of 5
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <span
                  key={value}
                  className={`h-1.5 rounded-full transition-all ${value === step ? "w-10 bg-obaol-500" : value < step ? "w-5 bg-success-500" : "w-5 bg-default-200"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div
        className={`grid ${compact ? "gap-4 xl:grid-cols-[1fr_280px]" : "gap-8 xl:grid-cols-[1fr_330px]"}`}
      >
        <main className="min-w-0">
          <div className={compact ? "mb-4" : "mb-8"}>
            <p
              className={`font-black uppercase text-obaol-500 ${compact ? "text-[10px] tracking-[0.22em]" : "text-xs tracking-[0.28em]"}`}
            >
              {step === 1 ? "Choose your outcome" : selectedJourney.title}
            </p>
            <h1
              className={`font-black tracking-tight ${compact ? "mt-1 text-2xl lg:text-3xl" : "mt-2 text-4xl"}`}
            >
              {
                [
                  "",
                  "What would you like to accomplish?",
                  "Build a clear brief",
                  "Choose how this should work",
                  "Shape the tracking journey",
                  "Review and launch",
                ][step]
              }
            </h1>
            <p
              className={`max-w-3xl text-default-500 ${compact ? "mt-1 text-sm" : "mt-3"}`}
            >
              {step === 1
                ? "Start with the result—not a department or form. OBAOL will adapt the next questions and workflow."
                : selectedJourney.copy}
            </p>
          </div>
          {step === 1 && (
            <div
              className={`grid gap-2.5 sm:gap-3 lg:grid-cols-3 ${compact ? "lg:gap-3" : "lg:gap-5"}`}
            >
              {journeys.map((item) => {
                const isSelected = journey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => chooseJourney(item.key)}
                    className={`group relative min-h-[84px] overflow-hidden rounded-xl border p-3 text-left shadow-sm transition-all hover:shadow-lg sm:min-h-0 sm:hover:-translate-y-1 sm:hover:shadow-xl ${compact ? "sm:min-h-52 sm:rounded-2xl sm:p-5" : "sm:min-h-72 sm:rounded-[2rem] sm:p-7"} ${isSelected ? "border-obaol-500 bg-obaol-500/5 ring-2 ring-obaol-500/15 sm:ring-4 sm:ring-obaol-500/10" : "border-default-200"}`}
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${item.accent} opacity-70`}
                    />
                    <div className="relative flex h-full items-center gap-3 sm:flex-col sm:items-stretch sm:gap-0">
                      <div
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-content1 shadow-md sm:shrink ${compact ? "sm:h-11 sm:w-11 sm:rounded-xl" : "sm:h-14 sm:w-14 sm:rounded-2xl"}`}
                      >
                        <item.icon
                          className={
                            compact ? "text-xl" : "text-xl sm:text-2xl"
                          }
                        />
                      </div>
                      <div className="min-w-0 flex-1 sm:contents">
                        <h2
                          className={`font-black leading-tight ${compact ? "text-base sm:mt-5 sm:text-xl" : "text-base sm:mt-10 sm:text-2xl"}`}
                        >
                          {item.title}
                        </h2>
                        <p
                          className={`mt-1 line-clamp-2 text-xs leading-4 text-default-500 sm:line-clamp-none ${compact ? "sm:mt-2 sm:leading-5" : "sm:mt-3 sm:text-sm sm:leading-6"}`}
                        >
                          {item.copy}
                        </p>
                      </div>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${isSelected ? "bg-obaol-500 text-obaol-950" : "bg-content1/80 text-default-500"} sm:hidden`}
                        aria-hidden="true"
                      >
                        {isSelected ? <LuCheck /> : <LuArrowRight />}
                      </span>
                      <span
                        className={`mt-auto hidden items-center gap-2 text-sm font-bold text-obaol-600 sm:flex ${compact ? "sm:pt-4" : "sm:pt-8"}`}
                      >
                        Choose journey <LuArrowRight />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {step === 2 && (
            <div className="space-y-5">
              <Card className="border border-default-200 shadow-lg">
                <CardBody className="gap-5 p-6 md:p-8">
                  {journey === "HIRE_SERVICE" && serviceBriefFields}
                  {journey !== "HIRE_SERVICE" ? (
                    <>
                      {productCoreFields}
                      {journey === "BUY_PRODUCT" && (
                        <div className="grid gap-4 md:grid-cols-2">
                          <Select
                            label="Trade type"
                            placeholder="Choose Domestic, Import, or Export"
                            selectedKeys={trade.orderType ? new Set([trade.orderType]) : new Set()}
                            onSelectionChange={(keys) => {
                              const orderType = String(Array.from(keys as Set<string>)[0] || "");
                              setTrade({ ...trade, orderType, buyerMarket: orderType === "EXPORT" ? trade.buyerMarket : "" });
                            }}
                            isRequired
                          >
                            <SelectItem key="DOMESTIC">Domestic</SelectItem>
                            <SelectItem key="IMPORT">Import</SelectItem>
                            <SelectItem key="EXPORT">Export</SelectItem>
                          </Select>
                          {trade.orderType === "EXPORT" && (
                            <Select
                              label="Buyer market"
                              placeholder="Choose the buyer market"
                              selectedKeys={trade.buyerMarket ? new Set([trade.buyerMarket]) : new Set()}
                              onSelectionChange={(keys) => setTrade({ ...trade, buyerMarket: String(Array.from(keys as Set<string>)[0] || "") })}
                              isRequired
                            >
                              <SelectItem key="DOMESTIC_BUYER">Domestic buyer</SelectItem>
                              <SelectItem key="INTERNATIONAL_BUYER">International buyer</SelectItem>
                            </Select>
                          )}
                        </div>
                      )}
                      {journey === "TRACK_EXISTING" && (
                        <div className="grid gap-4 md:grid-cols-3">
                          <Select
                            label="Trade type"
                            selectedKeys={new Set([trade.tradeType])}
                            onSelectionChange={(keys) =>
                              setTrade({
                                ...trade,
                                tradeType: String(
                                  Array.from(keys as Set<string>)[0],
                                ),
                              })
                            }
                          >
                            <SelectItem key="INTERNATIONAL">
                              International trade
                            </SelectItem>
                            <SelectItem key="DOMESTIC">
                              Domestic trade
                            </SelectItem>
                          </Select>
                          <Select
                            label="Your role"
                            selectedKeys={new Set([trade.creatorRole])}
                            onSelectionChange={(keys) =>
                              setTrade({
                                ...trade,
                                creatorRole: String(
                                  Array.from(keys as Set<string>)[0],
                                ),
                              })
                            }
                          >
                            <SelectItem key="BUYER">Buyer</SelectItem>
                            <SelectItem key="SELLER">Seller</SelectItem>
                            <SelectItem key="MEDIATOR">Mediator</SelectItem>
                          </Select>
                          <Input
                            label="Incoterm (optional)"
                            placeholder="FOB, CIF, EXW…"
                            value={trade.incoterm}
                            onValueChange={(value) =>
                              setTrade({ ...trade, incoterm: value })
                            }
                          />
                          <Input
                            label="Payment terms (optional)"
                            value={trade.paymentTerms}
                            onValueChange={(value) =>
                              setTrade({ ...trade, paymentTerms: value })
                            }
                          />
                          <Input
                            label="Packaging specification"
                            value={trade.packaging}
                            onValueChange={(value) =>
                              setTrade({ ...trade, packaging: value })
                            }
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <Select
                        label="What kind of service is this?"
                        selectedKeys={
                          category ? new Set([category]) : new Set()
                        }
                        onSelectionChange={(keys) =>
                          setCategory(
                            String(Array.from(keys as Set<string>)[0] || ""),
                          )
                        }
                        isRequired
                      >
                        {categories.map(([key, name]) => (
                          <SelectItem key={key}>{name}</SelectItem>
                        ))}
                      </Select>
                      {category === "OTHER" && (
                        <Input
                          label="Name the service"
                          value={customServiceName}
                          onValueChange={setCustomServiceName}
                          isRequired
                        />
                      )}
                    </>
                  )}
                  {journey !== "TRACK_EXISTING" && (
                    <>
                      <div className={`grid gap-4 ${journey === "BUY_PRODUCT" ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
                        <Input
                          type="number"
                          label="Indicative budget"
                          value={budget.amount}
                          onValueChange={(value) =>
                            setBudget({ ...budget, amount: value })
                          }
                          startContent={journey === "BUY_PRODUCT" ? undefined : <span className="text-xs">{budget.currency}</span>}
                        />
                        {journey === "BUY_PRODUCT" && (
                          <Select label="Budget currency" selectedKeys={new Set([budget.currency])} onSelectionChange={(keys) => setBudget({ ...budget, currency: String(Array.from(keys as Set<string>)[0] || "INR") })}>
                            {['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'].map((currency) => <SelectItem key={currency}>{currency}</SelectItem>)}
                          </Select>
                        )}
                        <Select
                          label="Urgency"
                          selectedKeys={new Set([urgency])}
                          onSelectionChange={(keys) =>
                            setUrgency(
                              String(Array.from(keys as Set<string>)[0]),
                            )
                          }
                        >
                          <SelectItem key="FLEXIBLE">Flexible</SelectItem>
                          <SelectItem key="STANDARD">Standard</SelectItem>
                          <SelectItem key="URGENT">Urgent</SelectItem>
                        </Select>
                        <Input
                          type="date"
                          label="Target date"
                          value={targetDate}
                          onValueChange={setTargetDate}
                        />
                      </div>
                      <Switch
                        isSelected={budget.flexible}
                        onValueChange={(flexible) =>
                          setBudget({ ...budget, flexible })
                        }
                      >
                        Budget is flexible
                      </Switch>
                    </>
                  )}
                  {routeRelevant && (
                    <div className="rounded-2xl bg-default-50 p-5">
                      <p className="mb-4 flex items-center gap-2 font-bold">
                        <LuRoute />{" "}
                        {journey === "TRACK_EXISTING"
                          ? "Agreed trade route"
                          : "Location and movement"}
                      </p>
                      <div className="grid gap-4 md:grid-cols-2">
                        <Input
                          label="From / origin"
                          value={route.from}
                          onValueChange={(value) =>
                            setRoute({ ...route, from: value })
                          }
                          isRequired={journey === "TRACK_EXISTING"}
                        />
                        <Input
                          label="To / destination"
                          value={route.to}
                          onValueChange={(value) =>
                            setRoute({ ...route, to: value })
                          }
                          isRequired={journey === "TRACK_EXISTING"}
                        />
                      </div>
                      <Textarea
                        className="mt-4"
                        label="Route or handling notes"
                        value={route.notes}
                        onValueChange={(value) =>
                          setRoute({ ...route, notes: value })
                        }
                      />
                    </div>
                  )}
                  {journey === "BUY_PRODUCT" && trade.orderType && (
                    <div className="rounded-2xl bg-default-50 p-5">
                      <p className="mb-4 flex items-center gap-2 font-bold"><LuRoute /> Delivery location</p>
                      <Input
                        label={trade.orderType === "IMPORT" ? "Import destination" : trade.orderType === "EXPORT" ? "Export destination" : "Delivery destination (optional)"}
                        placeholder="Country, port, city, or delivery location"
                        value={route.to}
                        onValueChange={(value) => setRoute({ ...route, from: "", to: value })}
                        isRequired={["IMPORT", "EXPORT"].includes(trade.orderType)}
                      />
                      <Textarea className="mt-4" label="Delivery or handling notes" value={route.notes} onValueChange={(value) => setRoute({ ...route, from: "", notes: value })}/>
                    </div>
                  )}
                  {journey !== "HIRE_SERVICE" && productSuggestionFields}
                </CardBody>
              </Card>
              {journey === "BUY_PRODUCT" && (
                <Card>
                  <CardBody className="p-6">
                    <p className="font-bold">
                      Add supporting services now or later
                    </p>
                    <p className="mb-4 text-sm text-default-500">
                      Keep everything under the same requirement.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {supporting.map(([key, name]) => (
                        <Checkbox
                          key={key}
                          isSelected={supportingItems.includes(key)}
                          onValueChange={(selected) =>
                            setSupportingItems(
                              selected
                                ? [...supportingItems, key]
                                : supportingItems.filter(
                                    (value) => value !== key,
                                  ),
                            )
                          }
                          classNames={{
                            base: "m-0 rounded-xl border border-default-200 p-3",
                          }}
                        >
                          {name}
                        </Checkbox>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>
          )}
          {step === 3 && (
            <div className="space-y-5">
              <Card className="border border-default-200 shadow-lg">
                <CardBody className="gap-6 p-6 md:p-8">
                  <div>
                    <h2 className="text-xl font-black">
                      {journey === "TRACK_EXISTING"
                        ? "Confirm parties and agreed responsibilities"
                        : "How should OBAOL help?"}
                    </h2>
                    <p className="text-sm text-default-500">
                      {journey === "TRACK_EXISTING"
                        ? "Record the agreement as it exists. This path does not source new providers."
                        : "Choose how providers should be sourced or assigned."}
                    </p>
                  </div>
                  {journey === "TRACK_EXISTING" ? (
                    <div className="rounded-2xl border border-default-200 p-5">
                      <h3 className="font-black">
                        Who already owns each responsibility?
                      </h3>
                      <p className="mb-4 text-sm text-default-500">
                        Choose the party already responsible under the
                        agreement. Use Hire a service separately if a provider
                        is still missing.
                      </p>
                      <div className="grid gap-3 md:grid-cols-2">
                        {responsibilityOptions.map(([key, label]) => (
                          <Select
                            key={key}
                            label={label}
                            selectedKeys={new Set([responsibilities[key]])}
                            onSelectionChange={(keys) =>
                              setResponsibilities({
                                ...responsibilities,
                                [key]: String(
                                  Array.from(keys as Set<string>)[0],
                                ),
                              })
                            }
                          >
                            <SelectItem key="BUYER">Buyer</SelectItem>
                            <SelectItem key="SELLER">Seller</SelectItem>
                            <SelectItem key="THIRD_PARTY">
                              Agreed third party
                            </SelectItem>
                            <SelectItem key="NOT_APPLICABLE">
                              Not applicable
                            </SelectItem>
                          </Select>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-3 md:grid-cols-2">
                        {[
                          [
                            "MATCHED_BIDDING",
                            "Collect matched bids",
                            "Publish confidentially to capable providers.",
                          ],
                          [
                            "INVITE_ONLY",
                            "Invite selected providers",
                            "Only companies you choose can respond.",
                          ],
                          [
                            "DIRECT_ASSIGN",
                            "Assign a known provider",
                            "Skip bidding and begin execution.",
                          ],
                        ].map(([key, name, copy]) => (
                          <button
                            type="button"
                            key={key}
                            onClick={() => setStrategy(key)}
                            className={`rounded-2xl border p-5 text-left ${strategy === key ? "border-obaol-500 bg-obaol-500/10" : "border-default-200"}`}
                          >
                            <b>{name}</b>
                            <p className="mt-1 text-sm text-default-500">
                              {copy}
                            </p>
                          </button>
                        ))}
                      </div>
                      <div>
                        <h3 className="font-black">Identity visibility</h3>
                        <div className="mt-3 grid gap-3 md:grid-cols-3">
                          {[
                            ["IMMEDIATE", "Visible immediately", LuEye],
                            ["AFTER_AWARD", "Reveal after award", LuBadgeCheck],
                            ["PRIVATE", "Private tracking", LuEyeOff],
                          ].map(([key, name, Icon]: any) => (
                            <button
                              type="button"
                              key={key}
                              onClick={() => setIdentityVisibility(key)}
                              className={`rounded-2xl border p-4 text-left ${identityVisibility === key ? "border-obaol-500 bg-obaol-500/10" : "border-default-200"}`}
                            >
                              <Icon className="mb-3 text-xl" />
                              <b className="block text-sm">{name}</b>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  <div className="rounded-2xl bg-default-50 p-5">
                    <h3 className="font-black">
                      {journey === "TRACK_EXISTING"
                        ? "Buyer and seller"
                        : "People and companies"}
                    </h3>
                    <p className="mb-4 text-sm text-default-500">
                      {journey === "TRACK_EXISTING"
                        ? "Select a registered seller later or invite an external seller now. They can confirm the agreed trade before execution begins."
                        : "Add the requester, provider, and coordinator details."}
                    </p>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Input
                        label={
                          journey === "TRACK_EXISTING"
                            ? "Buyer / requester"
                            : journey === "BUY_PRODUCT"
                              ? "Buyer / requester"
                              : "Requester"
                        }
                        value={parties.requesterName}
                        onValueChange={(value) =>
                          setParties({ ...parties, requesterName: value })
                        }
                      />
                      <Input
                        label={
                          journey === "TRACK_EXISTING"
                            ? "Seller name"
                            : journey === "BUY_PRODUCT"
                              ? "Seller / supplier"
                              : "Provider name"
                        }
                        value={parties.providerName}
                        onValueChange={(value) =>
                          setParties({ ...parties, providerName: value })
                        }
                        isRequired={journey === "TRACK_EXISTING"}
                      />
                      <Input
                        label={
                          journey === "TRACK_EXISTING"
                            ? "Seller email"
                            : "Provider email"
                        }
                        type="email"
                        value={parties.providerEmail}
                        onValueChange={(value) =>
                          setParties({ ...parties, providerEmail: value })
                        }
                      />
                      {journey === "TRACK_EXISTING" && (
                        <Input
                          label="Seller phone"
                          value={parties.sellerPhone}
                          onValueChange={(value) =>
                            setParties({ ...parties, sellerPhone: value })
                          }
                        />
                      )}
                      <Input
                        label="Coordinator (optional)"
                        value={parties.coordinatorName}
                        onValueChange={(value) =>
                          setParties({ ...parties, coordinatorName: value })
                        }
                      />
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}
          {step === 4 && (
            <Card className="border border-default-200 shadow-lg">
              <CardBody className="gap-5 p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">
                      Your execution stages
                    </h2>
                    <p className="text-sm text-default-500">
                      We suggested a journey. Make it match the actual work
                      before launch.
                    </p>
                  </div>
                  <Button
                    variant="flat"
                    startContent={<LuPlus />}
                    onPress={() =>
                      setStages([
                        ...stages,
                        {
                          key: `STAGE_${Date.now()}`,
                          label: "",
                          ownerRole: "PROVIDER",
                        },
                      ])
                    }
                  >
                    Add stage
                  </Button>
                </div>
                <div className="space-y-3">
                  {stages.map((stage, index) => (
                    <div
                      key={stage.key}
                      className="grid items-center gap-3 rounded-2xl border border-default-200 bg-content1 p-3 md:grid-cols-[30px_1fr_180px_auto]"
                    >
                      <LuGripVertical className="text-default-300" />
                      <Input
                        aria-label={`Stage ${index + 1}`}
                        value={stage.label}
                        onValueChange={(label) =>
                          setStages(
                            stages.map((value, i) =>
                              i === index ? { ...value, label } : value,
                            ),
                          )
                        }
                        placeholder="Stage name"
                      />
                      <Select
                        aria-label="Stage owner"
                        selectedKeys={new Set([stage.ownerRole])}
                        onSelectionChange={(keys) =>
                          setStages(
                            stages.map((value, i) =>
                              i === index
                                ? {
                                    ...value,
                                    ownerRole: String(
                                      Array.from(keys as Set<string>)[0],
                                    ),
                                  }
                                : value,
                            ),
                          )
                        }
                      >
                        <SelectItem key="REQUESTER">Requester</SelectItem>
                        <SelectItem key="PROVIDER">Provider</SelectItem>
                        <SelectItem key="COORDINATOR">Coordinator</SelectItem>
                      </Select>
                      <div className="flex">
                        <Button
                          isIconOnly
                          size="sm"
                          variant="light"
                          aria-label="Move up"
                          onPress={() => moveStage(index, -1)}
                        >
                          <LuChevronUp />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="light"
                          aria-label="Move down"
                          onPress={() => moveStage(index, 1)}
                        >
                          <LuChevronDown />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          color="danger"
                          variant="light"
                          aria-label="Remove stage"
                          onPress={() =>
                            setStages(stages.filter((_, i) => i !== index))
                          }
                        >
                          <LuTrash2 />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
          {step === 5 && (
            <div className="space-y-5">
              <Card className="overflow-hidden border border-default-200 shadow-xl">
                <div
                  className={`h-2 bg-gradient-to-r ${selectedJourney.accent}`}
                />
                <CardBody className="gap-6 p-7 md:p-9">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <Chip color="warning" variant="flat">
                        {selectedJourney.title}
                      </Chip>
                      <h2 className="mt-3 text-3xl font-black">{title}</h2>
                      <p className="mt-2 max-w-3xl text-default-500">
                        {description}
                      </p>
                    </div>
                    <LuSparkles className="text-4xl text-obaol-500" />
                  </div>
                  {journey === "BUY_PRODUCT" && (
                    <div className="flex flex-wrap gap-2">
                      <Chip size="sm" variant="flat">{nice(trade.orderType)}</Chip>
                      {trade.orderType === "EXPORT" && <Chip size="sm" variant="bordered">{nice(trade.buyerMarket)}</Chip>}
                      {route.to.trim() && <Chip size="sm" variant="bordered">Destination: {route.to.trim()}</Chip>}
                      {budget.amount && Number(budget.amount) > 0 && <Chip size="sm" variant="bordered">Budget: {budget.currency} {Number(budget.amount).toLocaleString()}</Chip>}
                    </div>
                  )}
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-default-50 p-4">
                      <p className="text-xs font-bold uppercase text-default-400">
                        Fulfilment
                      </p>
                      <b>{nice(strategy)}</b>
                    </div>
                    <div className="rounded-2xl bg-default-50 p-4">
                      <p className="text-xs font-bold uppercase text-default-400">
                        Identity
                      </p>
                      <b>{nice(identityVisibility)}</b>
                    </div>
                    <div className="rounded-2xl bg-default-50 p-4">
                      <p className="text-xs font-bold uppercase text-default-400">
                        Stages
                      </p>
                      <b>{stages.length} milestones</b>
                    </div>
                  </div>
                  <div>
                    <p className="mb-3 font-black">Execution preview</p>
                    <div className="flex flex-wrap gap-2">
                      {stages.map((stage, index) => (
                        <div
                          key={stage.key}
                          className="flex items-center gap-2 rounded-full border border-default-200 px-3 py-2 text-sm"
                        >
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-obaol-500/15 text-[10px] font-black">
                            {index + 1}
                          </span>
                          {stage.label}
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="rounded-xl bg-default-50 p-4 text-sm text-default-500">
                    This is saved as a draft first. You can review parties,
                    provider visibility, and stages before publishing or
                    activating tracking.
                  </p>
                </CardBody>
              </Card>
            </div>
          )}
          <div className="mt-8 flex justify-between">
            <Button
              variant="light"
              onPress={() => setStep(Math.max(1, step - 1))}
              isDisabled={step === 1}
            >
              Back
            </Button>
            {step < 5 ? (
              <Button
                color="warning"
                className="px-8 text-black"
                endContent={<LuArrowRight />}
                isDisabled={!valid}
                onPress={() => {
                  if (step === 1 && journey === "BUY_PRODUCT") {
                    setShowBuyingForm(true);
                  } else {
                    setStep(step + 1);
                  }
                }}
              >
                Continue
              </Button>
            ) : (
              <Button
                color="warning"
                className="px-8 text-black"
                startContent={<LuCheck />}
                isLoading={submitting}
                onPress={submit}
              >
                Create draft
              </Button>
            )}
          </div>
        </main>
        <aside className="hidden xl:block">
          <div className="sticky top-6 space-y-4">
            <Card className="border border-default-200 shadow-lg">
              <CardBody className="gap-4 p-5">
                <p className="text-xs font-black uppercase tracking-widest text-default-400">
                  Live summary
                </p>
                <div
                  className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${selectedJourney.accent}`}
                >
                  <JourneyIcon className="text-xl" />
                </div>
                <div>
                  <b>{selectedJourney.title}</b>
                  <p className="text-xs text-default-500">
                    {title || "Your title will appear here"}
                  </p>
                </div>
                <div className="space-y-2 border-t border-default-200 pt-4 text-sm">
                  <p className="flex justify-between">
                    <span className="text-default-500">Category</span>
                    <b>
                      {journey === "BUY_PRODUCT"
                        ? "Product"
                        : category
                          ? categories.find((x) => x[0] === category)?.[1]
                          : "Not selected"}
                    </b>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-default-500">Method</span>
                    <b>{nice(strategy)}</b>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-default-500">Milestones</span>
                    <b>{stages.length}</b>
                  </p>
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody className="flex-row gap-3 p-5">
                <LuListChecks className="mt-1 text-xl text-obaol-500" />
                <div>
                  <b className="text-sm">Nothing is published yet</b>
                  <p className="text-xs text-default-500">
                    Your work stays private until you review the draft.
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        </aside>
      </div>
      {showBuyingForm && <ProductBiddingWorkspace fixedMode="buyer" openCreate onCreateClose={closeBuyingForm} />}
    </section>
  );
}
