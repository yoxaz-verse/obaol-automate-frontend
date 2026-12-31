"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { FiArrowRight, FiBookOpen, FiChevronDown, FiFilePlus, FiMail, FiRefreshCw, FiSettings, FiShield } from "react-icons/fi";
import AuthContext from "@/context/AuthContext";
import { apiRoutes } from "@/core/api/apiRoutes";
import { getData } from "@/core/api/apiHandler";
import { extractList } from "@/core/data";
import PageHeader from "@/components/ui/PageHeader";
import LoadingState from "@/components/ui/LoadingState";
import { DashboardEmptyState, DashboardPage, DashboardPanel, DashboardSectionHeader, DashboardStatusBadge } from "@/components/dashboard/DashboardUI";
import { ALL_DOCUMENT_TYPES, DOCUMENT_CATEGORIES, DOCUMENT_LABELS } from "@/components/dashboard/Documentation/documentCatalog";
import { DocumentCard, DocumentationButton, DocumentationInteractiveCard, DocumentationView, InlineNotice, LibraryDisplay, MetricCard, SearchField, SelectField, StatusBadge, ViewToggle, WorkspaceNav, categoryForType, documentationActionClass, documentLabel, formatDate, humanize } from "@/components/dashboard/Documentation/DocumentationUI";
import { RecipientManager } from "@/components/dashboard/Documentation/RecipientManager";

const VALID_VIEWS: DocumentationView[] = ["overview", "library", "create", "requirements", "recipients", "configuration"];
const PAGE_SIZE = 20;
const STATUS_OPTIONS = [
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];
const libraryStatus = (value: string | null) => value === "SENT" ? "PUBLISHED" : value || "";

export default function DocumentationWorkspace() {
  const { user } = useContext(AuthContext), router = useRouter(), pathname = usePathname(), params = useSearchParams();
  const role = String(user?.role || "").toLowerCase(), isAdmin = role === "admin", isAssociate = role === "associate", isOperator = role === "operator" || role === "team";
  const requestedView = String(params.get("view") || "overview") as DocumentationView;
  const view: DocumentationView = VALID_VIEWS.includes(requestedView) && (requestedView !== "configuration" || isAdmin) ? requestedView : "overview";
  const [category, setCategory] = useState(params.get("purpose") || "ALL"), [type, setType] = useState(params.get("type") || ""), [status, setStatus] = useState(libraryStatus(params.get("status"))), [companyId, setCompanyId] = useState(params.get("company") || "");
  const [search, setSearch] = useState(params.get("q") || ""), [verification, setVerification] = useState(params.get("verification") || ""), [sort, setSort] = useState("newest"), [display, setDisplay] = useState<LibraryDisplay>("table"), [page, setPage] = useState(1);
  const [ruleProcess, setRuleProcess] = useState(params.get("process") || ""), [ruleStage, setRuleStage] = useState(""), [ruleRequired, setRuleRequired] = useState(""), [recipientSearch, setRecipientSearch] = useState("");

  function navigate(nextView: DocumentationView, extra: Record<string, string> = {}) {
    const next = new URLSearchParams();
    next.set("view", nextView);
    Object.entries(extra).forEach(([key, value]) => value && next.set(key, value));
    document.querySelector<HTMLElement>("[data-dashboard-scroll]")?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    router.replace(`${pathname}?${next}`, { scroll: false });
  }
  function focusCreateWorkflow() { window.requestAnimationFrame(() => document.getElementById("documentation-create-workflow")?.focus({ preventScroll: true })); }
  function openCreateWorkspace() { if (view === "create") return focusCreateWorkflow(); navigate("create"); }
  useEffect(() => {
    setCategory(params.get("purpose") || "ALL"); setType(params.get("type") || ""); setStatus(libraryStatus(params.get("status")));
    setRuleProcess(params.get("process") || "");
    setVerification(params.get("verification") || ""); setCompanyId(params.get("company") || ""); setSearch(params.get("q") || ""); setPage(1);
  }, [params]);
  const allowedTypes = useMemo(() => category === "ALL" ? ALL_DOCUMENT_TYPES : [...(DOCUMENT_CATEGORIES.find(item => item.key === category)?.types || [])], [category]);
  useEffect(() => { if (type && !allowedTypes.includes(type)) setType(""); setPage(1); }, [allowedTypes, type]);
  const summary = useQuery({ queryKey: ["documentation-summary"], queryFn: async () => (await getData(apiRoutes.tradeDocuments.summary)).data.data });
  const docsQuery = useQuery({ queryKey: ["documentation-library", type, status, companyId], queryFn: async () => (await getData(apiRoutes.tradeDocuments.list, { page: 1, limit: 200, ...(type ? { type } : {}), ...(status ? { status } : {}), ...(companyId ? { companyId } : {}) }, { cacheMode: "bypass" })).data });
  const allDocs = useMemo(() => extractList(docsQuery.data), [docsQuery.data]);
  const rules = useQuery({ queryKey: ["document-rules"], enabled: view === "requirements", queryFn: async () => extractList((await getData(apiRoutes.documentRules.list)).data) });
  const recipients = useQuery({ queryKey: ["documentation-recipients"], enabled: isAssociate, queryFn: async () => (await getData(apiRoutes.commercialDocuments.customers)).data.data || [] });
  const companies = useQuery({ queryKey: ["documentation-companies", role], enabled: isAdmin || isOperator, queryFn: async () => extractList((await getData(apiRoutes.tradeDocuments.companies)).data) });
  const filteredDocs = useMemo(() => { const term = search.trim().toLowerCase(); return allDocs.filter((doc: any) => (category === "ALL" || allowedTypes.includes(doc.type)) && (!verification || String(doc.verifiedStatus || "PENDING") === verification) && (!term || [doc.documentNumber, doc.type, doc.buyer?.name, doc.seller?.name, doc.enquiryId, doc.orderId].some(value => String(value || "").toLowerCase().includes(term)))).sort((a: any, b: any) => { const left = new Date(a.updatedAt || a.createdAt || 0).getTime(), right = new Date(b.updatedAt || b.createdAt || 0).getTime(); return sort === "oldest" ? left - right : sort === "number" ? String(a.documentNumber || "").localeCompare(String(b.documentNumber || "")) : right - left; }); }, [allDocs, allowedTypes, category, search, sort, verification]);
  const pageCount = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE)), visibleDocs = filteredDocs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), stat = summary.data || {}, recentDocs = [...allDocs].sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime()).slice(0, 5);
  const failedExtractions = allDocs.filter((doc: any) => doc.extractionStatus === "FAILED").length, activeFilters = [category !== "ALL" && category, type, status, verification, companyId, search].filter(Boolean).length;

  return <DashboardPage className="gap-3 px-3 py-3 sm:px-4">
    <PageHeader
      variant="plain"
      title="Documentation"
      actionAlignment="center"
      reserveCompanionSpace={false}
      actions={<DocumentationButton className="app-button--primary" variant="primary" size="sm" fullWidth onClick={openCreateWorkspace}><FiFilePlus aria-hidden="true" /> Create document</DocumentationButton>}
    />
    <WorkspaceNav active={view} isAdmin={isAdmin} onChange={navigate} />
    {view === "overview" && <div className="space-y-3">
      {isAdmin && <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Administrator guides" description="Open focused setup and operations guidance for platform integrations." action={<Link href="/dashboard/documentation/guides/whatsapp" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 text-sm font-bold text-obaol-950">WhatsApp setup guide <FiArrowRight /></Link>} /></DashboardPanel>}
      <section aria-label="Documentation metrics" className="grid grid-cols-2 gap-2 sm:[grid-template-columns:repeat(auto-fit,minmax(8.25rem,1fr))]"><MetricCard label="All documents" value={Number(stat.total || 0)} icon="documents" tone="brand" onClick={() => navigate("library")} /><MetricCard label="Drafts" value={Number(stat.drafts || 0)} icon="drafts" onClick={() => navigate("library", { status: "DRAFT" })} /><MetricCard label="Awaiting verification" value={Number(stat.pendingVerification || 0)} icon="verification" tone="warning" onClick={() => navigate("library", { verification: "PENDING" })} /><MetricCard label="Extraction review" value={Number(stat.extractionReview || 0)} icon="extraction" tone="warning" onClick={() => navigate("library")} /><MetricCard label="Published" value={Number(stat.shared || 0)} icon="shared" tone="success" onClick={() => navigate("library", { status: "PUBLISHED" })} /></section>
      {(failedExtractions > 0 || Number(stat.pendingVerification || 0) > 0) && <DashboardPanel className="border-warning-500/30 bg-warning-500/5 p-5"><DashboardSectionHeader title="Needs attention" description="Items that may delay a trade stage or require manual review." /><div className="mt-4 flex flex-wrap gap-3">{failedExtractions > 0 && <button onClick={() => navigate("library")} className="rounded-xl border border-warning-500/30 bg-background px-4 py-3 text-sm font-semibold">{failedExtractions} failed extraction{failedExtractions === 1 ? "" : "s"}</button>}{Number(stat.pendingVerification || 0) > 0 && <button onClick={() => navigate("library", { verification: "PENDING" })} className="rounded-xl border border-warning-500/30 bg-background px-4 py-3 text-sm font-semibold">{stat.pendingVerification} upload{stat.pendingVerification === 1 ? "" : "s"} awaiting verification</button>}</div></DashboardPanel>}
      <DashboardPanel className="overflow-hidden"><div className="p-5 md:p-6"><DashboardSectionHeader title="Recent documents" description="The latest documents across your accessible companies and trades." action={<div className="flex flex-wrap gap-3"><button type="button" onClick={() => navigate("library", { status: "PUBLISHED" })} className="text-sm font-bold text-obaol-700 dark:text-obaol-300">View published</button><button type="button" onClick={() => navigate("library")} className="text-sm font-bold text-obaol-700 dark:text-obaol-300">View library →</button></div>} /></div><DocumentTable docs={recentDocs} /></DashboardPanel>
      <DashboardPanel className="relative overflow-hidden p-5 md:p-6"><div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-obaol-500/10 blur-3xl" /><div className="relative"><DashboardSectionHeader title="Document purposes" description="Commercial documents first, followed by the operational collections used across a trade." /><div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{DOCUMENT_CATEGORIES.map(item => <DocumentationInteractiveCard key={item.key} onClick={() => navigate("library", { purpose: item.key })} className="group"><div className="flex items-center justify-between gap-3"><strong>{item.label}</strong><span className="rounded-full border border-[var(--db-border-subtle)] bg-[var(--db-panel)] px-2.5 py-1 text-xs font-bold">{allDocs.filter((doc: any) => item.types.includes(doc.type)).length}</span></div><p className="mt-2 line-clamp-2 text-xs leading-5 db-muted">{item.types.map(value => DOCUMENT_LABELS[value]).join(" · ")}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-obaol-700 dark:text-obaol-300">Open collection <FiArrowRight className="transition-transform group-hover:translate-x-0.5" /></span></DocumentationInteractiveCard>)}</div></div></DashboardPanel>
    </div>}
    {view === "library" && <section className="space-y-4">
      <DashboardPanel className="p-5">
        <DashboardSectionHeader title="Document library" description={`${filteredDocs.length} document${filteredDocs.length === 1 ? "" : "s"} match the current view.`} action={<ViewToggle value={display} onChange={setDisplay} />} />
        <div role="group" aria-label="Quick status filters" className="mt-3 flex flex-wrap gap-2">
          {[{ value: "", label: "All documents" }, ...STATUS_OPTIONS.slice(0, 2)].map(option => (
            <DocumentationButton
              key={option.value}
              size="sm"
              variant={status === option.value ? "primary" : "secondary"}
              className={status === option.value ? "app-button--primary" : undefined}
              aria-pressed={status === option.value}
              onClick={() => { setStatus(option.value); setPage(1); }}
            >{option.label}</DocumentationButton>
          ))}
        </div>
        <div className="mt-5 grid items-end gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr))]">
          <div className="min-w-0 md:col-span-2">
            <SearchField value={search} onChange={value => { setSearch(value); setPage(1); }} placeholder="Search number, party, enquiry, or order" />
          </div>
          <SelectField label="Purpose" value={category} onChange={value => { setCategory(value); setPage(1); }}><option value="ALL">All purposes</option>{DOCUMENT_CATEGORIES.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</SelectField>
          <SelectField label="Type" value={type} onChange={value => { setType(value); setPage(1); }}><option value="">All types</option>{allowedTypes.map(value => <option key={value} value={value}>{DOCUMENT_LABELS[value]}</option>)}</SelectField>
          <SelectField label="Status" value={status} onChange={value => { setStatus(value); setPage(1); }}><option value="">All statuses</option>{STATUS_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</SelectField>
          <SelectField label="Verification" value={verification} onChange={value => { setVerification(value); setPage(1); }}><option value="">Any verification</option>{["PENDING", "VERIFIED", "REJECTED"].map(value => <option key={value}>{humanize(value)}</option>)}</SelectField>
          {(isAdmin || isOperator) && <SelectField label="Company" value={companyId} onChange={setCompanyId}><option value="">{isOperator ? "All assigned companies" : "All companies"}</option>{(companies.data || []).map((row: any) => <option key={row._id} value={row._id}>{row.name}</option>)}</SelectField>}
          <SelectField label="Sort" value={sort} onChange={setSort}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="number">Document number</option></SelectField>
        </div>
        {activeFilters > 0 && <div className="mt-4 flex items-center gap-2"><DashboardStatusBadge tone="brand">{activeFilters} active filter{activeFilters === 1 ? "" : "s"}</DashboardStatusBadge><button onClick={() => { setCategory("ALL"); setType(""); setStatus(""); setVerification(""); setCompanyId(""); setSearch(""); }} className="text-xs font-bold text-danger">Clear all</button></div>}
      </DashboardPanel>
      {docsQuery.isLoading ? <LoadingState compact title="Loading documents" /> : docsQuery.isError ? <DashboardPanel className="p-6"><InlineNotice tone="danger"><span>Documents could not be loaded. <button onClick={() => docsQuery.refetch()} className="font-bold underline"><FiRefreshCw className="inline" /> Try again</button></span></InlineNotice></DashboardPanel> : !visibleDocs.length ? <DashboardEmptyState title={status === "PUBLISHED" ? "No published documents found" : "No documents found"} description={status === "PUBLISHED" ? "Documents appear here after you publish them from the draft." : "Change the filters or create the first document for this purpose."} action={<DocumentationButton variant="primary" onClick={() => navigate("create")}>Create document</DocumentationButton>} /> : display === "table" ? <DashboardPanel className="overflow-hidden"><DocumentTable docs={visibleDocs} /></DashboardPanel> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleDocs.map((doc: any) => <DocumentCard key={doc._id} doc={doc} />)}</div>}
      {filteredDocs.length > PAGE_SIZE && <div className="flex flex-col gap-3 rounded-2xl border border-[var(--db-border-subtle)] db-inset p-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm db-muted">Page {page} of {pageCount}</p><div className="grid grid-cols-2 gap-2 sm:flex"><DocumentationButton disabled={page === 1} onClick={() => setPage(current => Math.max(1, current - 1))}>Previous</DocumentationButton><DocumentationButton disabled={page === pageCount} onClick={() => setPage(current => Math.min(pageCount, current + 1))}>Next</DocumentationButton></div></div>}
    </section>}
    {view === "create" && <CreateView isAssociate={isAssociate} />}
    {view === "requirements" && <RequirementsView rows={rules.data || []} loading={rules.isFetching && !rules.data} failed={rules.isError && !rules.data} onRetry={() => void rules.refetch()} process={ruleProcess} stage={ruleStage} required={ruleRequired} orderId={params.get("order") || ""} setProcess={setRuleProcess} setStage={setRuleStage} setRequired={setRuleRequired} />}
    {view === "recipients" && (isAssociate ? <RecipientManager rows={recipients.data || []} documents={allDocs} loading={recipients.isLoading} error={recipients.isError} search={recipientSearch} setSearch={setRecipientSearch} retry={() => recipients.refetch()} /> : <DashboardPanel className="p-6"><InlineNotice>Recipient directories are company-owned. Open a company document to manage its invitation.</InlineNotice></DashboardPanel>)}
    {view === "configuration" && isAdmin && <ConfigurationView />}
  </DashboardPage>;
}

function DocumentTable({ docs }: { docs: any[] }) { const direction = (value: any) => ({ BUYER_TO_OBAOL: "Buyer → OBAOL", OBAOL_TO_SELLER: "OBAOL → Seller", SELLER_TO_OBAOL: "Seller → OBAOL", OBAOL_TO_BUYER: "OBAOL → Buyer" } as Record<string, string>)[String(value || "")] || ""; if (!docs.length) return <div className="p-6"><DashboardEmptyState title="No recent documents" description="Created and uploaded documents will appear here." /></div>; return <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-y border-[var(--db-border-subtle)] db-inset"><tr>{["Document", "Purpose", "Parties", "Source", "Status", "Verification", "Updated", ""].map(label => <th key={label} className="px-5 py-3 text-[11px] font-bold tracking-wide db-muted">{label}</th>)}</tr></thead><tbody>{docs.map((doc: any) => <tr key={doc._id} className="border-b border-[var(--db-border-subtle)] transition last:border-0 hover:bg-obaol-500/5"><td className="px-5 py-4"><Link className="font-bold hover:text-obaol-700" href={`/dashboard/documentation/${doc._id}`}>{doc.documentNumber || "Untitled"}</Link><div className="mt-1 text-xs db-muted">{documentLabel(doc.type)}</div>{direction(doc.direction) && <div className="mt-1 text-xs font-bold text-obaol-700">{direction(doc.direction)}</div>}</td><td className="px-5 py-4">{categoryForType(doc.type)}</td><td className="max-w-[220px] px-5 py-4"><span className="block truncate">{doc.issuer?.name || doc.seller?.name || "—"}</span><span className="block truncate text-xs db-muted">to {doc.recipient?.name || doc.buyer?.name || "—"}</span></td><td className="px-5 py-4">{doc.authorityLabel || (doc.sourceMode === "UPLOADED" ? "Uploaded" : "Created")}{doc.extractionStatus === "REVIEW_REQUIRED" && <span className="block text-xs text-warning-600">Review extraction</span>}</td><td className="px-5 py-4"><StatusBadge value={doc.status === "SENT" ? "PUBLISHED" : doc.status} /></td><td className="px-5 py-4"><StatusBadge value={doc.verifiedStatus} verification /></td><td className="px-5 py-4 text-xs db-muted">{formatDate(doc.updatedAt || doc.createdAt)}</td><td className="px-5 py-4"><Link href={`/dashboard/documentation/${doc._id}`} className={documentationActionClass("secondary")}>Open</Link></td></tr>)}</tbody></table></div>; }

function CreateView({ isAssociate }: { isAssociate: boolean }) {
  const [documentType, setDocumentType] = useState("INVOICE");

  return <div id="documentation-create-workflow" tabIndex={-1} className="space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-obaol-500">
    <DashboardPanel className="p-4">
      <DashboardSectionHeader title="Create from OBAOL" />
      {isAssociate ? <div className="mt-3 grid items-end gap-3 sm:grid-cols-[minmax(0,20rem)_auto] sm:justify-start">
        <SelectField label="Document type" value={documentType} onChange={value => setDocumentType(value || "INVOICE")}>
          {DOCUMENT_CATEGORIES.map(group => <optgroup key={group.key} label={group.label}>
            {group.types.map(value => <option key={value} value={value}>{DOCUMENT_LABELS[value]}</option>)}
          </optgroup>)}
        </SelectField>
        <Link href={`/dashboard/documentation/new?type=${encodeURIComponent(documentType)}`} className={`${documentationActionClass("primary")} app-button--primary`}>
          Open guided creator <FiArrowRight aria-hidden="true" />
        </Link>
      </div> : <p className="mt-2 text-sm db-muted">The guided creator is available to associates.</p>}
    </DashboardPanel>
    <DashboardPanel className="flex flex-wrap items-center justify-between gap-2 p-4">
      <h2 className="text-sm font-bold">Upload existing document</h2>
      <DashboardStatusBadge tone="neutral">Coming soon</DashboardStatusBadge>
    </DashboardPanel>
    <DashboardPanel className="flex flex-wrap items-center justify-between gap-2 p-4">
      <h2 className="text-sm font-bold">External order and document trail</h2>
      <Link href="/dashboard/external-orders/new?source=documentation" className={documentationActionClass("secondary", false, "sm")}>Start external order <FiArrowRight aria-hidden="true" /></Link>
    </DashboardPanel>
  </div>;
}

type DocumentRule = {
  _id: string;
  docType: string;
  stageType?: string;
  stageKey?: string;
  isActive?: boolean;
  isRequired?: boolean;
  actionType?: string;
  responsibleRole?: string;
  visibility?: string;
};

type RequirementsViewProps = {
  rows: DocumentRule[];
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  process: string;
  stage: string;
  required: string;
  orderId: string;
  setProcess: (value: string) => void;
  setStage: (value: string) => void;
  setRequired: (value: string) => void;
};

function RequirementsView({ rows, loading, failed, onRetry, process, stage, required, orderId, setProcess, setStage, setRequired }: RequirementsViewProps) {
  const activeRows = rows.filter(row => row && typeof row.docType === "string" && row.docType && row.isActive !== false);
  const processes = [...new Set(activeRows.flatMap(row => row.stageType ? [row.stageType] : []))];
  const stages = [...new Set(activeRows.flatMap(row => row.stageKey ? [row.stageKey] : []))];
  const filtered = activeRows.filter(row =>
    (!process || row.stageType === process) &&
    (!stage || row.stageKey === stage) &&
    (!required || String(Boolean(row.isRequired)) === required)
  );
  const groups = [
    ...DOCUMENT_CATEGORIES.map(category => ({ label: category.label, rules: filtered.filter(row => category.types.includes(row.docType)) })),
    { label: "Other documents", rules: filtered.filter(row => !ALL_DOCUMENT_TYPES.includes(row.docType)) },
  ];

  return <section className="space-y-3">
    <DashboardPanel className="p-3 sm:p-4">
      <DashboardSectionHeader title={orderId ? "Order documentation trail" : "Document requirements"} />
      {orderId && <p className="mt-1 break-words text-sm db-muted">Order {orderId}</p>}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <SelectField label="Process" value={process} onChange={setProcess}><option value="">All processes</option>{processes.map(value => <option key={value} value={value}>{humanize(value)}</option>)}</SelectField>
        <SelectField label="Stage" value={stage} onChange={setStage}><option value="">All stages</option>{stages.map(value => <option key={value} value={value}>{humanize(value)}</option>)}</SelectField>
        <SelectField label="Requirement" value={required} onChange={setRequired}><option value="">Required and optional</option><option value="true">Required</option><option value="false">Optional</option></SelectField>
      </div>
    </DashboardPanel>
    {loading ? <LoadingState compact title="Loading requirements" /> : failed ? (
      <InlineNotice tone="danger">
        <span>Requirements could not be loaded. <button type="button" onClick={onRetry} className="font-bold underline">Try again</button></span>
      </InlineNotice>
    ) : !filtered.length ? (
      <DashboardEmptyState title={activeRows.length ? "No requirements match" : "No active requirements"} description={activeRows.length ? "Change the filters to see more requirements." : undefined} />
    ) : groups.filter(group => group.rules.length > 0).map(({ label, rules }) => (
      <details key={label} open className="dashboard-panel group p-3 sm:p-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
          <h2 className="text-sm font-bold">{label} <span className="ml-1 font-medium db-muted">({rules.length})</span></h2>
          <FiChevronDown aria-hidden="true" className="shrink-0 transition group-open:rotate-180" />
        </summary>
        <ul className="mt-2 divide-y divide-[var(--db-border-subtle)]">
          {rules.map(rule => <li key={rule._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div>
              <strong className="text-sm">{documentLabel(rule.docType)}</strong>
              <p className="mt-0.5 text-xs db-muted">{[rule.stageType, rule.stageKey, rule.actionType === "UPLOAD" ? "Upload" : "Create", rule.responsibleRole, rule.visibility].filter(Boolean).map(humanize).join(" · ")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DashboardStatusBadge tone={rule.isRequired ? "warning" : "neutral"}>{rule.isRequired ? "Required" : "Optional"}</DashboardStatusBadge>
              {orderId && rule.actionType !== "UPLOAD" && <Link href={`/dashboard/documentation/new?type=${encodeURIComponent(rule.docType)}&orderId=${encodeURIComponent(orderId)}`} className={documentationActionClass("secondary", false, "sm")}>Create for this order <FiArrowRight aria-hidden="true" /></Link>}
            </div>
          </li>)}
        </ul>
      </details>
    ))}
  </section>;
}

function ConfigurationView() { const tools = [{ title: "Rules", icon: FiShield, description: "Define required documents, responsible roles, visibility, and active stage gates.", href: "/dashboard/documentation-rules" }, { title: "Conversions", icon: FiArrowRight, description: "Control type-aware document and operational-order conversion actions.", href: "/dashboard/documentation-conversions" }, { title: "Template Studio", icon: FiSettings, description: "Edit, preview, version, and publish layouts in one synchronized workspace.", href: "/dashboard/documentation-template-studio" }, { title: "Email Templates", icon: FiMail, description: "Manage reusable email content for document and operational communications.", href: "/dashboard/email-templates" }, { title: "Real-Life Scenarios", icon: FiBookOpen, description: "Create, preview, and publish representative role scenarios.", href: "/dashboard/real-life-scenarios" }]; return <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Documentation configuration" description="Manage document rules, conversions, templates, communications, and representative scenarios in one governed workspace." /><div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{tools.map(item => <div key={item.title} className="flex flex-col rounded-2xl border border-[var(--db-border)] p-5"><div className="flex justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-obaol-500/15 text-obaol-700"><item.icon /></span><DashboardStatusBadge tone="success">Available</DashboardStatusBadge></div><h2 className="mt-5 text-lg font-bold">{item.title}</h2><p className="mt-2 flex-1 text-sm leading-6 db-muted">{item.description}</p><Link href={item.href} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 text-sm font-bold text-obaol-950">Open {item.title.toLowerCase()} <FiArrowRight /></Link></div>)}</div></DashboardPanel>; }
