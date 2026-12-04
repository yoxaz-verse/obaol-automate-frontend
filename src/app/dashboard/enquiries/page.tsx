"use client";

import React, { useContext, useEffect } from "react";
import { Button } from "@nextui-org/react";
import { Tabs, Tab, Tooltip } from "@nextui-org/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArchive,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiGrid,
  FiInbox,
  FiLayers,
  FiMessageSquare,
  FiPlus,
  FiRepeat,
  FiShoppingCart,
  FiTag,
  FiUser,
} from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import Title from "@/components/titles";
import QueryComponent from "@/components/queryComponent";

import {
  apiRoutesByRole,
  generateColumns,
  initialTableConfig,
} from "@/utils/tableValues";
import AuthContext from "@/context/AuthContext";
import StatsHeader from "@/components/dashboard/enquiries/StatsHeader";
import EnquiryCard from "@/components/dashboard/enquiries/EnquiryCard";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData, patchData } from "@/core/api/apiHandler";
import { useSoundEffect } from "@/context/SoundContext";
import { getEnquiryCardStatus } from "@/utils/enquiryCardStatus";

const isValidObjectId = (value: any) => /^[a-f0-9]{24}$/i.test(String(value || "").trim());

function EnquiryTabTitle({
  icon: Icon,
  label,
  compact = false,
}: {
  icon: React.ElementType;
  label: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <span className="flex min-w-0 items-center justify-center gap-2 whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-lg bg-default-100 text-default-500 transition-colors group-data-[selected=true]:bg-obaol-500/15 group-data-[selected=true]:text-obaol-500 ${compact ? "h-7 w-7" : "h-8 w-8"}`}
      >
        <Icon size={compact ? 14 : 16} />
      </span>
      <span className="truncate">{label}</span>
    </span>
  );
}

/**
 * The main Enquiry page
 */
export default function EnquiryPage() {
  const [selectedType, setSelectedType] = React.useState<string>("All");
  const [selectedStage, setSelectedStage] = React.useState<string>("All");
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const [navigatingId, setNavigatingId] = React.useState<string | null>(null);
  const router = useRouter();
  const tableConfig = { ...initialTableConfig };

  useEffect(() => {
    setNavigatingId(null);
    patchData(apiRoutes.notifications.markSectionRead("enquiries"), {}).catch(() => { });
  }, []);
  const queryClient = useQueryClient();
  const { play } = useSoundEffect();

  const prefetchEnquiry = React.useCallback((rawId: any) => {
    const targetId = String(rawId || "").trim();
    if (!isValidObjectId(targetId)) return;

    // Warm both the dynamic route bundle and its critical record before the click.
    // The detail page is intentionally feature-rich, so loading it only after a
    // click makes the transition feel much slower than it needs to be.
    router.prefetch(`/dashboard/enquiries/${targetId}`);
    void queryClient.prefetchQuery({
      queryKey: ["enquiry", targetId],
      queryFn: () => getData(`${apiRoutes.enquiry.getAll}/${targetId}`),
      staleTime: 30_000,
    });
  }, [queryClient, router]);

  useEffect(() => {
    if (!navigatingId) return;
    const timeout = window.setTimeout(() => setNavigatingId(null), 10_000);
    return () => window.clearTimeout(timeout);
  }, [navigatingId]);

  let columns = generateColumns("enquiry", tableConfig);
  columns = columns.filter(
    (col: any) => col.key !== "commission" && col.key !== "mediatorCommission"
  );
  const { user } = useContext(AuthContext);
  const roleLower = String(user?.role || "").toLowerCase();
  const isSystemAdmin = roleLower === "admin";
  const isOperatorUser = roleLower === "operator" || roleLower === "team";


  return (
    <section className="text-foreground">
      <Title title="Enquiries" visuallyHidden />



      <div className="mx-2 md:mx-6 mb-6 rounded-[2rem] border db-panel p-6 shadow-sm">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-obaol-500">Opportunity workspace</p>
            <h1 className="mt-2 text-2xl font-black text-foreground">Enquiries</h1>
            <p className="mt-1 max-w-2xl text-sm db-muted">Post any trade or service requirement, find matched opportunities, manage quotations, and continue awarded work.</p>
          </div>
          <Button color="primary" onPress={() => router.push("/dashboard/requirements/new")} className="h-11 rounded-xl font-black" startContent={<FiPlus size={16} />}>
            Post requirement
          </Button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "My requirements", copy: "Requirements your company posted", href: "/dashboard/requirements", icon: FiInbox },
            { label: "Opportunities", copy: "Matched first, with Browse all", href: "/dashboard/requirements/opportunities", icon: FiGrid },
            { label: "Bids & quotes", copy: "Responses across service workflows", href: "/dashboard/requirements", icon: FiMessageSquare },
            { label: "Awarded work", copy: "Active service and trade execution", href: "/dashboard/execution-enquiries", icon: FiLayers },
          ].map(({ label, copy, href, icon: Icon }) => (
            <button type="button" key={label} onClick={() => router.push(href)} className="flex items-start gap-3 rounded-2xl border db-border-subtle db-subtle p-4 text-left transition hover:border-obaol-500/40 hover:bg-obaol-500/[0.04]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-obaol-500/10 text-obaol-500"><Icon size={16} /></span>
              <span><b className="block text-sm text-foreground">{label}</b><span className="mt-1 block text-xs db-muted">{copy}</span></span>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-2 md:mx-6 mb-8 flex items-center justify-between gap-4 rounded-2xl border db-border-subtle db-subtle px-5 py-3">
        <div><b className="text-sm">Trade enquiries</b><p className="text-xs db-muted">Buyer, seller, and mediator enquiries from the existing trade workflow.</p></div>
        <Button size="sm" variant="flat" onPress={() => router.push("/dashboard/marketplace")}>Browse trade listings</Button>
      </div>

      <QueryComponent
        api={apiRoutesByRole["enquiry"]}
        queryKey={["enquiry"]}
        page={1}
        limit={20}
      >
        {(enquiryResponse: any) => {
          const extractArray = (raw: any): any[] => {
            if (raw?.data && Array.isArray(raw.data)) return raw.data;
            if (Array.isArray(raw)) return raw;
            return [];
          };

          const enquiriesData = extractArray(enquiryResponse);

          const tableData = enquiriesData.map((item: any, index: number) => {
            const {
              isDeleted,
              isActive,
              password,
              __v,
              commission,
              mediatorCommission,
              adminCommission,
              rate,
              ...rest
            } = item;

            const supplierOperatorId = (item.supplierOperatorId?._id || item.supplierOperatorId || "").toString();
            const dealCloserOperatorId = (item.dealCloserOperatorId?._id || item.dealCloserOperatorId || "").toString();
            const isAssignedOperator = Boolean(
              isOperatorUser &&
                user?.id &&
                (supplierOperatorId === String(user.id) || dealCloserOperatorId === String(user.id))
            );
            const createdById = (item.createdBy?._id || item.createdBy || "").toString();
            const isCreatedByOperator = Boolean(isOperatorUser && user?.id && createdById === String(user.id));
            const isAdmin = isSystemAdmin || isAssignedOperator;
            const data: any = { ...rest, rate: rate || 0 };

            // Determine if the user is the mediator
            const isMediator = item.mediatorAssociateId?._id
              ? item.mediatorAssociateId._id.toString() === user?.id?.toString()
              : item.mediatorAssociateId === user?.id?.toString();
            const isBuying = (item.buyerAssociateId?._id || item.buyerAssociateId)?.toString() === user?.id?.toString();
            const isSelling = (item.sellerAssociateId?._id || item.sellerAssociateId)?.toString() === user?.id?.toString();

            if (isAdmin) {
              data.adminCommission = adminCommission || commission || 0;
              data.mediatorCommission = mediatorCommission || 0;
            } else if (isMediator) {
              data.mediatorCommission = mediatorCommission || 0;
              data.rate = (rate || 0) + (adminCommission || commission || 0) + (mediatorCommission || 0);
            } else {
              const totalComm = (adminCommission || commission || 0) + (mediatorCommission || 0);
              if (isBuying) {
                data.rate = (rate || 0) + totalComm;
              } else if (isSelling) {
                data.rate = rate || 0;
              } else {
                data.rate = (rate || 0) + totalComm;
              }
            }

            const getOperatorName = (operator: any) => {
              if (!operator) return "OBAOL Desk";
              if (typeof operator === 'object' && operator !== null) {
                return operator.name || operator.firstName || operator.email || "OBAOL Desk";
              }
              if (typeof operator === "string" && /^[a-f0-9]{24}$/i.test(operator)) {
                return "Assigned team member";
              }
              return operator || "OBAOL Desk";
            };

            const getDateInfo = (dateString: string | undefined) => {
              if (!dateString) return { color: "default" as const };
              const date = new Date(dateString);
              const now = new Date();
              const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
              const queryDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
              const diffTime = today.getTime() - queryDate.getTime();
              const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

              if (diffDays === 0) return { color: "success" as const };
              if (diffDays === 1) return { color: "warning" as const };
              if (diffDays <= 7) return { color: "primary" as const };
              return { color: "default" as const };
            };

            const dateInfo = getDateInfo(item.createdAt);

            const getStatusKey = (status: any) => {
              const statusName = String(typeof status === "string" ? status : status?.name || "").toUpperCase();
              if (statusName === "CANCELLED") return "Cancelled";
              if (statusName === "CLOSED") return "Succeeded";
              if (statusName === "COMPLETED") return "Completed";
              if (statusName === "CONVERTED") return "Converted";
              if (item?.responsibilitiesFinalizedAt) return "Converted";
              if (item?.buyerConfirmedAt || item?.sellerAcceptedAt) return "Pending";

              const mapping: Record<string, string> = {
                "NEW": "Pending",
                "CONTACTED": "Pending",
                "IN_DISCUSSION": "Pending",
                "QUOTE_REQUIRED": "Pending",
              };

              return mapping[statusName] || "Pending";
            };

            const typeValue = isBuying ? "Buying" : (isSelling ? "Selling" : "Mediated");

            let counterpartyStr = "";
            let counterpartyLabelStr = "";
            let companyStr = "";
            const buyerObj = typeof item.buyerAssociateId === "object" ? item.buyerAssociateId : null;
            const sellerObj = typeof item.sellerAssociateId === "object" ? item.sellerAssociateId : null;
            const extractCompanyName = (associate: any, fallbackField: string) =>
              associate?.associateCompany?.name ||
              associate?.associateCompanyId?.name ||
              associate?.company?.name ||
              item?.[fallbackField] ||
              "N/A";
            const buyerName =
              buyerObj?.name ||
              item.buyerAssociateName ||
              item.buyerName ||
              (typeof item.buyerAssociateId === "string" ? `Associate (${item.buyerAssociateId.slice(-6)})` : "N/A");
            const sellerName =
              sellerObj?.name ||
              item.sellerAssociateName ||
              item.sellerName ||
              (typeof item.sellerAssociateId === "string" ? `Associate (${item.sellerAssociateId.slice(-6)})` : "N/A");
            const buyerCompany = extractCompanyName(buyerObj, "buyerAssociateCompanyName");
            const sellerCompany = extractCompanyName(sellerObj, "sellerAssociateCompanyName");

            if (isAdmin) {
              counterpartyStr = `${buyerName} / ${sellerName}`;
              counterpartyLabelStr = "Buyer / Supplier";
              companyStr = `${buyerCompany} / ${sellerCompany}`;
            } else if (isBuying) {
              counterpartyStr = sellerName;
              counterpartyLabelStr = "Supplier";
              companyStr = sellerCompany;
            } else if (isSelling) {
              counterpartyStr = buyerName;
              counterpartyLabelStr = "Buyer";
              companyStr = buyerCompany;
            }

            return {
              ...data,
              type: typeValue,
              isBuying,
              isSelling,
              specification: item.specifications || "No Spec",
              product: item.productId?.name || "N/A",
              classificationProduct: item.variantRateId || null,
              counterparty: counterpartyStr,
              counterpartyLabel: counterpartyLabelStr,
              associateCompany: companyStr,
              assignedOperator: getOperatorName(item.supplierOperatorId),
              mediatorAssociate: item.mediatorAssociateId?.name || "Direct",
              dateColor: dateInfo.color,
              rawStatus: item.status,
              status: getStatusKey(item.status),
              quantity: item.quantity || null,
              isAdmin,
              supplierPhone: item.sellerAssociateId?.phone || "N/A",
              buyerPhone: item.buyerAssociateId?.phone || "N/A",
              operatorPhone: item.supplierOperatorId?.phone || "+917306096941",
              isAssignedOperator,
              isCreatedByOperator,
            };
          });

          const scopedData = tableData.filter((item: any) => {
            if (!isOperatorUser) return true;
            return Boolean(item.isAssignedOperator || item.isCreatedByOperator);
          });

          const pendingPartyFor = (item: any) => getEnquiryCardStatus({
            status: item.rawStatus || item.status,
            workflowStage: item.workflowStage,
            sellerAcceptedAt: item.sellerAcceptedAt,
            buyerConfirmedAt: item.buyerConfirmedAt,
            viewerRole: item.isBuying ? "BUYER" : item.isSelling ? "SELLER" : "OTHER",
            workflowSummary: item.workflowSummary,
          }).pendingParty;
          const pendingCountData = scopedData.filter((item: any) => selectedType === "All" || item.type === selectedType);
          const buyerPendingCount = pendingCountData.filter((item: any) => ["BUYER", "BOTH", "EITHER"].includes(String(pendingPartyFor(item)))).length;
          const sellerPendingCount = pendingCountData.filter((item: any) => ["SELLER", "BOTH", "EITHER"].includes(String(pendingPartyFor(item)))).length;

          const filteredData = scopedData.filter((item: any) => {
            const matchesType = selectedType === "All" || item.type === selectedType;
            const pendingParty = pendingPartyFor(item);
            const matchesStage = selectedStage === "All" ||
              (selectedStage === "Buyer Pending" ? ["BUYER", "BOTH", "EITHER"].includes(String(pendingParty)) :
                selectedStage === "Seller Pending" ? ["SELLER", "BOTH", "EITHER"].includes(String(pendingParty)) :
                  item.status === selectedStage);
            return matchesType && matchesStage;
          });

          return (
            <div className="flex flex-col w-full px-4 md:px-6">
              <div className="w-full">
                <StatsHeader data={enquiriesData} />

                <div className="mb-6 w-full overflow-x-auto pb-2 no-scrollbar touch-pan-x">
                  <Tabs
                    aria-label="Enquiry types"
                    selectedKey={selectedType}
                    onSelectionChange={(key) => {
                      setIsTransitioning(true);
                      setSelectedType(key as string);
                      setTimeout(() => setIsTransitioning(false), 400);
                    }}
                    variant="underlined"
                    color="primary"
                    className="w-full min-w-[620px]"
                    classNames={{
                      base: "w-full",
                      tabList: "grid w-full grid-cols-3 gap-3 relative rounded-none p-0 border-b db-border-subtle",
                      cursor: "bg-obaol-500 w-full h-[3px] rounded-t-full",
                      tab: "w-full max-w-none px-3 h-14 transition-all duration-300",
                      tabContent: "w-full font-black tracking-[0.12em] text-[10px] db-muted group-data-[selected=true]:text-obaol-500"
                    }}
                  >
                    <Tab key="All" title={<EnquiryTabTitle icon={FiGrid} label="All Enquiries" />} />
                    <Tab key="Buying" title={<EnquiryTabTitle icon={FiShoppingCart} label="Buying Inventory" />} />
                    <Tab key="Selling" title={<EnquiryTabTitle icon={FiTag} label="Selling Inventory" />} />
                  </Tabs>
                </div>

                <div className="mb-8 w-full overflow-x-auto pb-2 no-scrollbar touch-pan-x">
                  <Tabs
                    aria-label="Enquiry Stages"
                    color="primary"
                    variant="underlined"
                    selectedKey={selectedStage}
                    onSelectionChange={(key) => {
                      setIsTransitioning(true);
                      setSelectedStage(key as string);
                      setTimeout(() => setIsTransitioning(false), 400);
                    }}
                    className="w-full min-w-[980px]"
                    classNames={{
                      base: "w-full",
                      tabList: "grid w-full grid-cols-7 gap-2 relative rounded-none p-0 border-b db-border-subtle",
                      cursor: "bg-obaol-500/60 w-full h-[2px] rounded-t-full",
                      tab: "w-full max-w-none px-2 h-12 transition-all duration-300",
                      tabContent: "w-full font-black tracking-[0.08em] text-[9px] db-muted group-data-[selected=true]:text-obaol-500"
                    }}
                  >
                    <Tab key="All" title={<EnquiryTabTitle compact icon={FiInbox} label="All" />} />
                    <Tab key="Pending" title={<EnquiryTabTitle compact icon={FiClock} label="New" />} />
                    <Tab key="Buyer Pending" title={<EnquiryTabTitle compact icon={FiUser} label={`Buyer Pending (${buyerPendingCount})`} />} />
                    <Tab key="Seller Pending" title={<EnquiryTabTitle compact icon={FiTag} label={`Seller Pending (${sellerPendingCount})`} />} />
                    <Tab key="Converted" title={<EnquiryTabTitle compact icon={FiRepeat} label="Converted" />} />
                    <Tab key="Completed" title={<EnquiryTabTitle compact icon={FiCheckCircle} label="Closed" />} />
                    <Tab key="Cancelled" title={<EnquiryTabTitle compact icon={FiArchive} label="Dormant" />} />
                  </Tabs>
                </div>

                <section className="py-2 w-full min-h-[400px] relative">
                  <AnimatePresence mode="wait">
                    {isTransitioning ? (
                      <motion.div
                        key="transition-loader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-10 flex flex-col items-center justify-center db-overlay-soft backdrop-blur-[2px] rounded-2xl"
                      >
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-10 h-10 border-2 border-obaol-500/20 border-t-obaol-500 rounded-full animate-spin" />
                          <p className="text-[10px] font-black  tracking-widest text-obaol-500 animate-pulse">
                            Syncing Pipeline
                          </p>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`${selectedType}-${selectedStage}`}
                        layout
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.3 }}
                        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8"
                      >
                        {filteredData.map((item: any, index: number) => (
                          <motion.div
                            key={item._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: index * 0.02 }}
                          >
                            <EnquiryCard
                              data={item}
                              canViewClientIdentity={isSystemAdmin || item.isAssignedOperator}
                              prefetchOnMount={index === 0}
                              onPrefetch={() => prefetchEnquiry(item?._id || item?.id)}
                              onCardClick={() => {
                                if (navigatingId) return;
                                const targetId = String(item?._id || item?.id || "").trim();
                                if (!isValidObjectId(targetId)) return;
                                play("nav");
                                setNavigatingId(targetId);
                                router.push(`/dashboard/enquiries/${targetId}`);
                              }}
                              action={
                                <Tooltip
                                  content="View Details"
                                  classNames={{
                                    content: "db-panel text-foreground border db-border-subtle shadow-none"
                                  }}
                                >
                                  <Button
                                    isIconOnly
                                    isLoading={navigatingId === String(item?._id || item?.id || "")}
                                    variant="flat"
                                    onPress={(e) => {
                                      if (navigatingId) return;
                                      const targetId = String(item?._id || item?.id || "").trim();
                                      if (!isValidObjectId(targetId)) return;
                                      play("nav");
                                      setNavigatingId(targetId);
                                      router.push(`/dashboard/enquiries/${targetId}`);
                                    }}
                                    className="text-lg db-muted cursor-pointer active:opacity-50 hover:text-primary transition-colors flex items-center justify-center w-10 h-10 db-subtle rounded-xl p-0 min-w-10"
                                  >
                                    {!navigatingId || navigatingId !== String(item?._id || item?.id || "") ? <FiArrowRight size={20} /> : null}
                                  </Button>
                                </Tooltip>
                              }
                            />
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {filteredData.length === 0 && !isTransitioning && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="flex flex-col items-center gap-6 text-center max-w-sm px-6">
                        {/* Icon */}
                        <div className="relative">
                          <div className="absolute inset-0 bg-obaol-500/10 blur-2xl rounded-full" />
                          <div className="relative w-20 h-20 rounded-[1.75rem] bg-obaol-500/[0.06] border border-obaol-500/20 flex items-center justify-center">
                            <FiArrowRight className="-rotate-45 text-obaol-500/60" size={28} />
                          </div>
                        </div>

                        {/* Text */}
                        <div className="flex flex-col gap-2">
                          <p className="text-[11px] font-black  tracking-[0.4em] text-obaol-500/80">
                            NO_ENQUIRIES_FOUND
                          </p>
                          <h3 className="text-base font-black text-foreground  tracking-tight leading-snug">
                            {selectedType !== "All"
                              ? `No ${selectedType.toLowerCase()} enquiries in this stage`
                              : "No enquiries in this stage"}
                          </h3>
                          <p className="text-[11px] db-muted font-medium leading-relaxed mt-1">
                            Post a product or service requirement, or browse current trade listings.
                          </p>
                        </div>

                        {/* CTA */}
                        <Button
                          variant="flat"
                          onPress={() => router.push("/dashboard/requirements/new")}
                          className="font-black  text-[10px] tracking-widest rounded-2xl bg-obaol-500 text-black h-11 px-8 shadow-lg shadow-obaol-500/20 hover:scale-[1.02] active:scale-95 transition-all"
                          endContent={<FiArrowRight size={14} />}
                        >
                          Post requirement
                        </Button>
                      </div>
                    </motion.div>
                  )}

                </section>
              </div>
            </div>
          );
        }}
      </QueryComponent>


      <AnimatePresence>
        {navigatingId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] flex items-center justify-center db-overlay backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-8 p-12 rounded-[2rem] db-panel border db-border-subtle shadow-2xl relative overflow-hidden"
            >
              <div className="relative">
                <div className="absolute inset-[-12px] rounded-full border border-primary/20 animate-ping opacity-50" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="w-20 h-20 border-[3px] border-primary/10 border-t-primary rounded-full"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                  className="absolute inset-0 w-20 h-20 border-[3px] border-secondary/10 border-b-secondary rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center text-primary">
                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    <FiArrowRight size={24} />
                  </motion.div>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 text-center">
                <h3 className="text-sm font-bold  tracking-widest text-primary animate-pulse">
                  Opening Enquiry
                </h3>
                <p className="text-[10px] font-semibold db-muted  tracking-widest opacity-80 leading-relaxed">
                  Navigating to secure trade stream...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </section>
  );
}
