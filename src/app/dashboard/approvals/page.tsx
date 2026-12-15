"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Chip, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Select, SelectItem, Spinner, Tab, Tabs, Textarea } from "@nextui-org/react";
import { deleteDataBody, getData, patchData } from "@/core/api/apiHandler";
import { apiRoutes, financialPartnerRoutes, freightForwardingRoutes, insurancePartnerRoutes, packagingRoutes } from "@/core/api/apiRoutes";
import { showToastMessage } from "@/utils/utils";
import { LuSearch, LuClipboardCheck, LuUserCheck, LuBuilding2, LuUserCog, LuCheck, LuX, LuChevronLeft, LuChevronRight, LuCalendar, LuMail, LuPhone, LuTag, LuArrowUpRight, LuTrash2, LuFlaskConical, LuLayers3, LuSparkles, LuBriefcase, LuInbox, LuShieldCheck } from "react-icons/lu";
import Title from "@/components/titles";
import LabApprovalQueues from "@/components/dashboard/Approvals/LabApprovalQueues";
import CompanyCapabilityApprovalQueue from "@/components/dashboard/Approvals/CompanyCapabilityApprovalQueue";
import CatalogServiceApprovalQueues from "@/components/dashboard/Approvals/CatalogServiceApprovalQueues";
import ServiceProfileApprovalQueues from "@/components/dashboard/Approvals/ServiceProfileApprovalQueues";

type StatusFilter = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

const STATUS_OPTIONS: StatusFilter[] = ["PENDING_REVIEW", "APPROVED", "REJECTED"];

const toTitleCase = (str: string) => {
  return str
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatStatusColor = (status: string) => {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "APPROVED") return "success";
  if (normalized === "REJECTED") return "danger";
  return "warning";
};

const formatDate = (value: any) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

const getApprovalTimelineValue = (row: any) => row?.approvalRequestedAt || row?.createdAt;

const approvalCountOptions = (kind: "associates" | "companies" | "operators", route: string) => ({
  queryKey: ["approval-summary", kind] as const,
  queryFn: async () => {
    const response = await getData(route, { status: "PENDING_REVIEW", limit: 1 });
    return Number(response?.data?.meta?.total ?? response?.data?.data?.length ?? 0);
  },
  staleTime: 30_000,
});

function OnboardingApprovalQueue() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"associates" | "companies" | "operators">("associates");
  const [status, setStatus] = useState<StatusFilter>("PENDING_REVIEW");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [activeAction, setActiveAction] = useState<{ id: string; action: "APPROVE" | "REJECT" } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; kind: "associate" | "company" } | null>(null);
  const [deletePreview, setDeletePreview] = useState<any>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  useEffect(() => {
    patchData(apiRoutes.notifications.markSectionRead("approvals"), {}).catch(() => { });
  }, []);

  const listQuery = useQuery({
    queryKey: ["approvals", tab, status, search, page, limit],
    queryFn: async () => {
      const route =
        tab === "associates"
          ? apiRoutes.approvals.associatesList
          : tab === "companies"
            ? apiRoutes.approvals.companiesList
            : apiRoutes.approvals.operatorsList;
      const response = await getData(route, { status, search, page, limit });
      return {
        rows: response?.data?.data || [],
        meta: response?.data?.meta || { page: 1, pages: 1, total: 0, limit },
      };
    },
  });

  const actionMutation = useMutation({
    mutationFn: async (params: { id: string; action: "APPROVE" | "REJECT" }) => {
      setActiveAction(params);
      const routeBase =
        tab === "associates"
          ? apiRoutes.approvals.associateAction
          : tab === "companies"
            ? apiRoutes.approvals.companyAction
            : apiRoutes.approvals.operatorAction;
      await patchData(`${routeBase}/${params.id}`, {
        action: params.action,
        notes: notes.trim(),
      });
    },
    onSuccess: () => {
      showToastMessage({ type: "success", message: "Approval status updated.", position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      queryClient.invalidateQueries({ queryKey: ["approval-summary"] });
      setNotes("");
      setActiveAction(null);
    },
    onError: (error: any) => {
      showToastMessage({
        type: "error",
        message: error?.response?.data?.message || "Failed to update status.",
        position: "top-right",
      });
      setActiveAction(null);
    },
  });
  const previewDeleteMutation = useMutation({
    mutationFn: async (target: { id: string; kind: "associate" | "company" }) => {
      const response = await getData(apiRoutes.dataIntegrity.permanentDeletePreview(target.kind, target.id));
      return response?.data?.data;
    },
    onSuccess: setDeletePreview,
    onError: (error: any) => showToastMessage({ type: "error", message: error?.response?.data?.message || "Unable to preview dependencies.", position: "top-right" }),
  });
  const permanentDeleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) throw new Error("No deletion target selected.");
      return deleteDataBody(apiRoutes.dataIntegrity.permanentDelete(deleteTarget.kind, deleteTarget.id), {}, { confirmation: deleteConfirmation });
    },
    onSuccess: (response: any) => {
      showToastMessage({ type: "success", message: `Permanently deleted. Audit ID: ${response?.data?.data?.auditId || "recorded"}`, position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      setDeleteTarget(null); setDeletePreview(null); setDeleteConfirmation("");
    },
    onError: (error: any) => showToastMessage({ type: "error", message: error?.response?.data?.message || "Permanent deletion failed without changes.", position: "top-right" }),
  });

  const openDeletePreview = (id: string) => {
    const kind = tab === "companies" ? "company" : "associate";
    const target = { id, kind } as const;
    setDeleteTarget(target); setDeletePreview(null); setDeleteConfirmation("");
    previewDeleteMutation.mutate(target);
  };

  const rows = useMemo(() => (Array.isArray(listQuery.data?.rows) ? listQuery.data?.rows : []), [listQuery.data]);
  const meta = listQuery.data?.meta || { page: 1, pages: 1, total: 0, limit };

  // Fetch counts for other tabs to show notification dots
  const associatesCountQuery = useQuery(approvalCountOptions("associates", apiRoutes.approvals.associatesList));
  const companiesCountQuery = useQuery(approvalCountOptions("companies", apiRoutes.approvals.companiesList));
  const operatorsCountQuery = useQuery(approvalCountOptions("operators", apiRoutes.approvals.operatorsList));

  const hasAssociatesPending = Number(associatesCountQuery.data || 0) > 0;
  const hasCompaniesPending = Number(companiesCountQuery.data || 0) > 0;
  const hasOperatorsPending = Number(operatorsCountQuery.data || 0) > 0;

  const TabTitle = ({ title, hasDot }: { title: string; hasDot: boolean }) => (
    <div className="flex items-center gap-2">
      <span>{title}</span>
      {hasDot && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-danger-500"></span>
        </span>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0 max-w-full p-6 md:p-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Title title="ApprovalsHub" visuallyHidden />
          <p className="text-[12px] font-bold text-default-400  tracking-[0.3em] opacity-70">
            Review onboarding details and approve organizations
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            as={Link}
            href="/dashboard/users?tab=associate"
            variant="flat"
            className="h-10 rounded-xl bg-foreground/5 px-4 text-[10px] font-bold  tracking-widest"
            startContent={<LuUserCheck size={16} />}
            endContent={<LuArrowUpRight size={14} />}
          >
            View all associates
          </Button>
          <Button
            as={Link}
            href="/dashboard/companies"
            variant="flat"
            className="h-10 rounded-xl bg-foreground/5 px-4 text-[10px] font-bold  tracking-widest"
            startContent={<LuBuilding2 size={16} />}
            endContent={<LuArrowUpRight size={14} />}
          >
            View all companies
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => {
            setTab(String(key) as "associates" | "companies" | "operators");
            setPage(1);
          }}
          variant="underlined"
          color="warning"
          classNames={{
            tabList: "gap-8 relative rounded-none p-0 border-b border-divider/40",
            cursor: "bg-obaol-500 w-full h-[3px] rounded-t-full",
            tab: "max-w-fit px-4 h-14 transition-all duration-300 hover:opacity-100",
            tabContent: "font-semibold  tracking-wider text-[11px] text-default-400 group-data-[selected=true]:text-obaol-700 dark:group-data-[selected=true]:text-obaol-300 group-data-[selected=true]:scale-105 transition-all"
          }}
        >
          <Tab
            key="associates"
            title={
              <div className="flex items-center gap-2">
                <LuUserCheck size={16} />
                <TabTitle title="Pending Associates" hasDot={hasAssociatesPending} />
              </div>
            }
          />
          <Tab
            key="companies"
            title={
              <div className="flex items-center gap-2">
                <LuBuilding2 size={16} />
                <TabTitle title="Pending Companies" hasDot={hasCompaniesPending} />
              </div>
            }
          />
          <Tab
            key="operators"
            title={
              <div className="flex items-center gap-2">
                <LuUserCog size={16} />
                <TabTitle title="Pending Operators" hasDot={hasOperatorsPending} />
              </div>
            }
          />
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-foreground/[0.02] p-6 rounded-[2rem] border border-foreground/5 backdrop-blur-xl">
        <div className="md:col-span-4">
          <Input
            value={search}
            onValueChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            label={<span className="text-[10px] font-bold  tracking-widest text-default-400">Search Parameter</span>}
            placeholder={
              tab === "associates"
                ? "Name, email, phone..."
                : tab === "companies"
                  ? "Name, email, GST..."
                  : "Name, email, phone..."
            }
            labelPlacement="outside"
            startContent={<LuSearch className="text-default-400" size={18} />}
            classNames={{
              input: "font-medium text-sm",
              inputWrapper: "h-12 bg-background border border-foreground/5 shadow-none hover:border-obaol-500/20 transition-colors rounded-xl"
            }}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            label={<span className="text-[10px] font-bold  tracking-widest text-default-400">Classification</span>}
            labelPlacement="outside"
            selectedKeys={[status]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys as Set<string>)[0] as StatusFilter;
              if (selected) {
                setStatus(selected);
                setPage(1);
              }
            }}
            classNames={{
              trigger: "h-12 bg-background border border-foreground/5 shadow-none hover:border-obaol-500/20 transition-colors rounded-xl",
              value: "font-medium text-sm"
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option} value={option} textValue={toTitleCase(option)}>
                <span className="font-medium text-xs">{toTitleCase(option)}</span>
              </SelectItem>
            ))}
          </Select>
        </div>
        <div className="md:col-span-5">
          <Textarea
            value={notes}
            onValueChange={setNotes}
            label={<span className="text-sm font-semibold text-default-400">Review notes (optional)</span>}
            labelPlacement="outside"
            placeholder="Technical justification or feedback for this authorization action..."
            minRows={1}
            maxRows={2}
            classNames={{
              input: "font-medium text-sm",
              inputWrapper: "bg-background border border-foreground/5 shadow-none hover:border-obaol-500/20 transition-colors rounded-xl"
            }}
          />
        </div>
      </div>

      <div className="rounded-[2rem] border border-foreground/5 bg-foreground/[0.01] backdrop-blur-3xl overflow-hidden flex flex-col">
        {listQuery.isLoading ? (
          <div className="p-16 flex items-center justify-center">
            <Spinner color="warning" size="lg" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-16 text-center">
            <div className="flex flex-col items-center gap-4 opacity-30">
              <LuClipboardCheck size={48} />
              <p className="text-xs font-bold  tracking-[0.2em]">Zero Records Detected</p>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto overflow-y-hidden custom-scrollbar">
            <table className="w-full min-w-[1000px] text-left border-collapse">
              <thead>
                <tr className="bg-foreground/[0.03]">
                  <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest">Entity / Identity</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest">Contact Framework</th>
                  {tab === "associates" ? (
                    <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest">Affiliation</th>
                  ) : tab === "companies" ? (
                    <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest">GST Matrix</th>
                  ) : (
                    <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest">Tier / Designation</th>
                  )}
                  <th className="px-6 py-4 text-center text-xs font-bold text-default-400">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest text-center">Approval Timeline</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-default-400  tracking-widest text-right pr-10">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row: any) => {
                  const normalizedStatus = String(row.registrationStatus || "PENDING_REVIEW").toUpperCase();
                  const isPendingReview = normalizedStatus === "PENDING_REVIEW";
                  const isRowApproving =
                    actionMutation.isPending &&
                    activeAction?.id === row._id &&
                    activeAction?.action === "APPROVE";
                  const isRowRejecting =
                    actionMutation.isPending &&
                    activeAction?.id === row._id &&
                    activeAction?.action === "REJECT";
                  const timelineDate = formatDate(getApprovalTimelineValue(row));

                  return (
                    <tr
                      key={row._id}
                      className="group border-t border-foreground/[0.05] hover:bg-foreground/[0.02] transition-all duration-300"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-warning-500/10 text-warning-600 ${isPendingReview ? "animate-pulse" : "opacity-50"}`}>
                            {tab === "companies" ? <LuBuilding2 size={16} /> : <LuUserCheck size={16} />}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm tracking-tight text-foreground/90">{row.name || "-"}</span>
                            <span className="text-[10px] font-bold text-default-400  tracking-wider mt-0.5 select-none">ID: {row._id.slice(-6)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1 text-[11px] font-medium text-default-500">
                          <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                            <LuMail size={12} className="opacity-50" />
                            {row.email || "-"}
                          </div>
                          <div className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                            <LuPhone size={12} className="opacity-50" />
                            {row.phone || "-"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {tab === "associates" ? (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                            <LuBuilding2 size={14} className="text-default-400" />
                            {row.associateCompany?.name || "-"}
                          </div>
                        ) : tab === "companies" ? (
                          <div className="flex items-start gap-1.5 text-xs font-semibold text-foreground/80">
                            <LuTag size={14} className="mt-0.5 text-default-400" />
                            <div className="flex flex-col gap-0.5">
                              <span>GSTIN: {row.gstin || "-"}</span>
                              <span>IEC: {row.iecCode || "-"}</span>
                              <span>CIN: {row.cin || "-"}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-bold text-foreground/80">{row.jobRole?.name || "-"}</span>
                            {row.jobType?.name && (
                              <span className="text-[10px] font-bold text-default-400  tracking-widest">{row.jobType?.name}</span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-5 text-center">
                        <Chip
                          size="sm"
                          className={`font-black  text-[9px] tracking-widest h-6 px-3 border-none bg-${formatStatusColor(row.registrationStatus)}-500/10 text-${formatStatusColor(row.registrationStatus)}-600`}
                        >
                          {toTitleCase(row.registrationStatus || "PENDING_REVIEW")}
                        </Chip>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-[11px] font-bold text-default-500 flex items-center gap-1.5">
                            <LuCalendar size={12} className="opacity-40" />
                            {timelineDate.split(",")[0]}
                          </span>
                          <span className="text-[9px] font-medium text-default-400 opacity-60">
                            {timelineDate.split(",")[1]?.trim()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 pr-10">
                        <div className="flex items-center justify-end gap-2">
                          {isPendingReview ? (
                            <>
                              <Button
                                size="sm"
                                className="h-10 bg-success-500 text-white font-bold px-4 rounded-xl"
                                startContent={<LuCheck size={16} />}
                                isLoading={isRowApproving}
                                isDisabled={actionMutation.isPending}
                                onPress={() => actionMutation.mutate({ id: row._id, action: "APPROVE" })}
                              >
                                Authorize
                              </Button>
                              <Button
                                size="sm"
                                className="h-10 bg-danger-500/10 text-danger-500 font-bold px-4 rounded-xl border border-danger-500/20 hover:bg-danger-500 hover:text-white transition-all"
                                startContent={<LuX size={16} />}
                                isLoading={isRowRejecting}
                                isDisabled={actionMutation.isPending}
                                onPress={() => actionMutation.mutate({ id: row._id, action: "REJECT" })}
                              >
                                Deny
                              </Button>
                            </>
                          ) : (
                            <div className="p-2 rounded-lg bg-foreground/5 text-default-400">
                              <LuClipboardCheck size={18} />
                            </div>
                          )}
                          {tab !== "operators" && (
                            <Button
                              isIconOnly
                              size="sm"
                              color="danger"
                              variant="light"
                              aria-label={`Permanently delete ${tab === "companies" ? "company" : "associate"}`}
                              onPress={() => openDeletePreview(row._id)}
                            >
                              <LuTrash2 size={17} />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-6 bg-foreground/[0.02] p-6 rounded-[2rem] border border-foreground/5 backdrop-blur-xl">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-default-400">Record details</span>
          <div className="text-xs font-bold text-default-500">
            Page {meta.page} of {meta.pages} <span className="mx-2 text-default-300">|</span> Total Entities: {meta.total}
            <span className="mx-2 text-default-300">|</span> Newest approvals first
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="flat"
            className="h-10 px-6 rounded-xl font-bold  text-[10px] tracking-widest bg-foreground/5 hover:bg-foreground/10"
            startContent={<LuChevronLeft size={16} />}
            isDisabled={meta.page <= 1 || listQuery.isLoading}
            onPress={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Prev
          </Button>
          <Button
            size="sm"
            variant="flat"
            className="h-10 px-6 rounded-xl font-bold  text-[10px] tracking-widest bg-foreground/5 hover:bg-foreground/10"
            endContent={<LuChevronRight size={16} />}
            isDisabled={meta.page >= meta.pages || listQuery.isLoading}
            onPress={() => setPage((prev) => Math.min(meta.pages || 1, prev + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => { if (!permanentDeleteMutation.isPending) { setDeleteTarget(null); setDeletePreview(null); setDeleteConfirmation(""); } }} placement="center">
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1 text-danger">Permanent deletion</ModalHeader>
          <ModalBody>
            {previewDeleteMutation.isPending ? <Spinner color="danger" /> : deletePreview ? (
              <>
                <p className="text-sm text-default-600">This irreversibly deletes <strong>{deletePreview.label}</strong> and all owned or participant-linked records. The transaction fails without changes if any cascade step fails.</p>
                <div className="max-h-44 overflow-auto rounded-xl border border-divider p-3 text-xs">
                  {Object.entries(deletePreview.counts || {}).map(([collection, count]) => <div key={collection} className="flex justify-between gap-4"><span>{collection}</span><strong>{Number(count)}</strong></div>)}
                </div>
                <Input label={`Type exactly: ${deletePreview.confirmationValue}`} value={deleteConfirmation} onValueChange={setDeleteConfirmation} color="danger" variant="bordered" />
              </>
            ) : <p className="text-sm text-danger">Dependency preview could not be loaded. Deletion is disabled.</p>}
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={() => setDeleteTarget(null)} isDisabled={permanentDeleteMutation.isPending}>Cancel</Button>
            <Button color="danger" startContent={<LuTrash2 />} isLoading={permanentDeleteMutation.isPending} isDisabled={!deletePreview || deleteConfirmation !== deletePreview.confirmationValue} onPress={() => permanentDeleteMutation.mutate()}>
              Delete permanently
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}

function CompanyMembershipApprovalQueue() {
  const client = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const query = useQuery({ queryKey: ["admin-company-memberships", "PENDING"], queryFn: async () => (await getData(apiRoutes.approvals.companyMembershipsList, { status: "PENDING" }))?.data?.data || [] });
  const review = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "APPROVE" | "REJECT" }) => patchData(apiRoutes.approvals.companyMembershipAction(id), { action, notes: notes[id] || "" }),
    onSuccess: () => { client.invalidateQueries({ queryKey: ["admin-company-memberships"] }); client.invalidateQueries({ queryKey: ["approval-summary", "memberships"] }); showToastMessage({ type: "success", message: "Company allocation request reviewed." }); },
    onError: (error: any) => showToastMessage({ type: "error", message: error?.response?.data?.message || "Could not review company allocation." }),
  });
  if (query.isLoading) return <div className="grid min-h-40 place-items-center"><Spinner color="warning" /></div>;
  if (!(query.data || []).length) return <div className="p-10 text-center text-default-500">No pending company allocation requests.</div>;
  return <div className="space-y-4">{query.data.map((row: any) => <div key={row._id} className="rounded-2xl border border-default-200 p-5"><div className="flex flex-col justify-between gap-4 md:flex-row"><div><p className="text-lg font-black">{row.requesterId?.name || "Associate"}</p><p className="text-sm text-default-500">{row.requesterId?.email} → <b>{row.companyId?.name || "Company"}</b></p><p className="mt-1 text-xs text-default-400">Account: {row.requesterId?.registrationStatus || "PENDING_REVIEW"} · Requested {formatDate(row.createdAt)}</p></div><Chip color="warning" variant="flat">STAFF requested</Chip></div><Textarea className="mt-4" label="Review notes (optional)" value={notes[row._id] || ""} onValueChange={(value) => setNotes((current) => ({ ...current, [row._id]: value }))} /><div className="mt-4 flex justify-end gap-2"><Button color="danger" variant="flat" isLoading={review.isPending} onPress={() => review.mutate({ id: row._id, action: "REJECT" })}>Reject</Button><Button color="success" isLoading={review.isPending} onPress={() => review.mutate({ id: row._id, action: "APPROVE" })}>Approve as Staff</Button></div></div>)}</div>;
}

type Workflow = "onboarding" | "memberships" | "capabilities" | "labs" | "catalog" | "services";

const APPROVAL_WORKFLOWS: Workflow[] = ["onboarding", "memberships", "capabilities", "labs", "catalog", "services"];

export default function ApprovalsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = String(searchParams.get("workflow") || "onboarding") as Workflow;
  const routeSegment = pathname.split("/").filter(Boolean).at(-1) as Workflow;
  const routeWorkflow = APPROVAL_WORKFLOWS.includes(routeSegment) ? routeSegment : undefined;
  const workflow: Workflow = routeWorkflow || (APPROVAL_WORKFLOWS.includes(requested) ? requested : "onboarding");
  useEffect(() => {
    if (!routeWorkflow && searchParams.has("workflow") && APPROVAL_WORKFLOWS.includes(requested)) {
      router.replace(`/dashboard/approvals/${requested}`);
    }
  }, [requested, routeWorkflow, router, searchParams]);
  useEffect(() => { patchData(apiRoutes.notifications.markSectionRead("approvals"), {}).catch(() => undefined); }, []);
  const onboardingCounts = [
    useQuery(approvalCountOptions("associates", apiRoutes.approvals.associatesList)),
    useQuery(approvalCountOptions("companies", apiRoutes.approvals.companiesList)),
    useQuery(approvalCountOptions("operators", apiRoutes.approvals.operatorsList)),
  ];
  const count = (route: string, params?: Record<string, any>) => async () => { const response = await getData(route, { ...params, limit: 1 }); return Number(response?.data?.meta?.total ?? response?.data?.data?.length ?? 0); };
  const capabilityCount = useQuery({ queryKey: ["approval-summary", "capabilities"], queryFn: count(apiRoutes.companyCapabilityChangeRequests.list, { status: "PENDING_REVIEW" }), staleTime: 30000 });
  const membershipCount = useQuery({ queryKey: ["approval-summary", "memberships"], queryFn: count(apiRoutes.approvals.companyMembershipsList, { status: "PENDING" }), staleTime: 30000 });
  const labCount = useQuery({ queryKey: ["approval-summary", "labs"], queryFn: async () => {
    const [profiles, taxonomy] = await Promise.all([getData(apiRoutes.labProfiles.approvals, { status: "PENDING_REVIEW" }), getData(apiRoutes.labProfiles.taxonomyAdmin, { status: "REQUESTED" })]);
    return (profiles?.data?.data?.length || 0) + (taxonomy?.data?.data?.length || 0);
  }, staleTime: 30000 });
  const catalogCount = useQuery({ queryKey: ["approval-summary", "catalog"], queryFn: async () => {
    const catalog = await Promise.all(["category", "subCategory", "product", "productVariant"].map((type) => getData(apiRoutes.approvals.catalogList(type), { status: "PENDING_REVIEW", limit: 100 })));
    return catalog.reduce((sum, response) => sum + Number(response?.data?.meta?.total ?? response?.data?.data?.length ?? 0), 0);
  }, staleTime: 30000 });
  const serviceCount = useQuery({ queryKey: ["approval-summary", "services"], queryFn: async () => {
    const [packaging, taxonomy, finance, insurance, freight, agritech] = await Promise.all([
      getData(packagingRoutes.approvals), getData(packagingRoutes.taxonomy), getData(financialPartnerRoutes.approvals),
      getData(insurancePartnerRoutes.approvals), getData(freightForwardingRoutes.approvals), getData(apiRoutes.agritechProfiles.approvals, { status: "PENDING_REVIEW" }),
    ]);
    const profiles = [packaging, finance, insurance, freight, agritech].reduce((sum, response) => sum + Number(response?.data?.data?.length || 0), 0);
    return profiles + (taxonomy?.data?.data || []).filter((row: any) => row.status === "REQUESTED").length;
  }, staleTime: 30000 });
  const onboardingTotal = onboardingCounts.reduce((sum, item) => sum + Number(item.data || 0), 0);
  const items: Array<{ key: Workflow; title: string; description: string; count: number; icon: any }> = [
    { key: "onboarding", title: "Onboarding", description: "Registration and entity authorization", count: onboardingTotal, icon: LuUserCheck },
    { key: "memberships", title: "Company Allocation", description: "Approve requested company memberships", count: Number(membershipCount.data || 0), icon: LuBuilding2 },
    { key: "capabilities", title: "Company Capabilities", description: "Provided and sought category changes", count: Number(capabilityCount.data || 0), icon: LuSparkles },
    { key: "labs", title: "Lab & Taxonomy", description: "Lab profiles, credentials, and taxonomy", count: Number(labCount.data || 0), icon: LuFlaskConical },
    { key: "catalog", title: "Catalog", description: "Category, product, and variant publication reviews", count: Number(catalogCount.data || 0), icon: LuLayers3 },
    { key: "services", title: "Service Profiles", description: "Packaging, finance, insurance, freight, and agritech reviews", count: Number(serviceCount.data || 0), icon: LuBriefcase },
  ];

  const activeItem = items.find((item) => item.key === workflow) || items[0];
  const totalPending = items.reduce((sum, item) => sum + item.count, 0);

  return <main className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 p-3 sm:p-5 xl:p-8">
    <header className="relative overflow-hidden rounded-3xl border border-default-200 bg-content1 px-5 py-5 shadow-sm sm:px-7">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 w-72 bg-gradient-to-l from-warning-500/10 to-transparent" />
      <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-warning-600">
            <LuShieldCheck className="text-base" /> Governance workspace
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">Approvals</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-default-600">Review and publish changes across your organization from one queue.</p>
        </div>
        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-default-200 bg-background/70 px-4 py-3 backdrop-blur">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${totalPending ? "bg-warning-100 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400" : "bg-success-100 text-success-700"}`}><LuInbox size={20} /></span>
          <span><strong className="block text-xl leading-none text-foreground">{totalPending}</strong><span className="mt-1 block text-xs font-medium text-default-500">total pending</span></span>
        </div>
      </div>
    </header>

    <nav aria-label="Approval workflows" className="rounded-2xl border border-default-200 bg-content1 p-1.5 shadow-sm sm:p-2">
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-6">{items.map((item) => { const Icon = item.icon; const active = workflow === item.key; return <button key={item.key} type="button" aria-current={active ? "page" : undefined} onClick={() => router.push(`/dashboard/approvals/${item.key}`)} className={`group relative flex min-h-[56px] min-w-0 items-center gap-2 rounded-xl border px-2 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-warning-500 sm:px-2.5 ${active ? "border-warning-500/35 bg-warning-500/10 text-warning-700 dark:text-warning-300" : "border-transparent text-default-600 hover:border-default-200 hover:bg-default-100 hover:text-foreground"}`}><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${active ? "bg-warning-500/15 text-warning-600 dark:text-warning-400" : "bg-default-100 text-default-500 group-hover:bg-content1 group-hover:text-warning-600"}`}><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="line-clamp-2 block text-[11px] font-semibold leading-[1.25] sm:text-xs">{item.title}</span><span className={`mt-0.5 block text-[10px] leading-none ${active ? "text-warning-700/70 dark:text-warning-300/70" : "text-default-400"}`}>{item.count} pending</span></span>{item.count > 0 && !active ? <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-warning-500" /> : null}</button>; })}</div>
    </nav>

    <section className="overflow-hidden rounded-3xl border border-default-200 bg-content1 shadow-sm">
      <div className="flex flex-col gap-2 border-b border-default-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-warning-600">Current queue</p><h2 className="mt-1 text-xl font-black text-foreground">{activeItem.title}</h2></div>
        <p className="max-w-xl text-sm text-default-500 sm:text-right">{activeItem.description}</p>
      </div>
      <div className="p-4 md:p-6">
      {workflow === "onboarding" ? <OnboardingApprovalQueue /> : workflow === "memberships" ? <CompanyMembershipApprovalQueue /> : workflow === "capabilities" ? <CompanyCapabilityApprovalQueue /> : workflow === "labs" ? <LabApprovalQueues /> : workflow === "services" ? <ServiceProfileApprovalQueues /> : <CatalogServiceApprovalQueues />}
      </div>
    </section>
  </main>;
}
