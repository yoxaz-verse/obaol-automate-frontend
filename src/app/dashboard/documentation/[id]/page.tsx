"use client";

import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiArrowRight, FiCheck, FiChevronDown, FiCopy, FiDownload, FiEdit3, FiExternalLink, FiFileText, FiLink, FiMail, FiRefreshCw, FiShare2, FiShield, FiX, FiXCircle } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import AuthContext from "@/context/AuthContext";
import { getData, patchData, postData } from "@/core/api/apiHandler";
import instance from "@/core/api/axiosInstance";
import { apiRoutes } from "@/core/api/apiRoutes";
import { formatActivity } from "@/components/dashboard/CommercialDocuments/documentStudio";
import LoadingState from "@/components/ui/LoadingState";
import AppCombobox from "@/components/ui/AppCombobox";
import { DashboardEmptyState, DashboardField, DashboardPage, DashboardPanel, DashboardSectionHeader, DashboardStatusBadge } from "@/components/dashboard/DashboardUI";
import { DocumentationButton, InlineNotice, StatusBadge, documentationActionClass, documentLabel, formatDate, formatDateTime, humanize, join } from "@/components/dashboard/Documentation/DocumentationUI";
import { formatDocumentMoney } from "@/components/dashboard/Documentation/documentMoney";
import { featureFlags } from "@/config/featureFlags";
import { InvoicePayments } from "@/components/dashboard/Documentation/InvoicePayments";
import { freshAuthorization } from "@/utils/freshAuthorization";

type Tab = "preview" | "data" | "original" | "activity" | "revisions" | "sharing";
const TABS: Array<[Tab, string]> = [["preview", "Preview"], ["data", "Structured data"], ["original", "Original file"], ["activity", "Activity"], ["revisions", "Revisions"], ["sharing", "Sharing"]];
const expiryOptions = [7, 14, 30, 60, 90].map(days => ({ key: String(days), label: `${days} days` }));
const isDraftStatus = (value: unknown) => String(value || "").trim().toUpperCase() === "DRAFT";

export default function DocumentationDetail() {
  const { id } = useParams(), router = useRouter(), searchParams = useSearchParams(), client = useQueryClient(), { user } = useContext(AuthContext);
  const key = String(id || ""), role = String(user?.role || "").toLowerCase(), canOwn = ["associate", "operator", "team"].includes(role), canConvert = canOwn || role === "admin", canVerify = ["admin", "operator", "team"].includes(role);
  const [tab, setTab] = useState<Tab>("preview"), [error, setError] = useState(""), [notice, setNotice] = useState(""), [busyAction, setBusyAction] = useState<string | null>(null), [issueOpen, setIssueOpen] = useState(false), [shareOpen, setShareOpen] = useState(false), [emailOpen, setEmailOpen] = useState(false), [whatsappOpen, setWhatsappOpen] = useState(false), [decisionOpen, setDecisionOpen] = useState(false), [conversionRule, setConversionRule] = useState<any>(null);
  const [showImmutableNotice, setShowImmutableNotice] = useState(searchParams.get("notice") === "immutable");
  useEffect(() => { if (searchParams.get("notice") === "immutable") setShowImmutableNotice(true); }, [searchParams]);
  const query = useQuery({ queryKey: ["documentation-document", key], queryFn: async () => (await getData(apiRoutes.tradeDocuments.getOne(key), {}, { cacheMode: "bypass" })).data.data, enabled: Boolean(key) });
  const revisions = useQuery({ queryKey: ["documentation-revisions", key], queryFn: async () => (await getData(`${apiRoutes.tradeDocuments.getOne(key)}/revisions`)).data.data || [], enabled: Boolean(key) && canOwn });
  const doc = query.data;
  const isDraft = isDraftStatus(doc?.status);
  const canEditCompanyDocument = role === "associate"
    ? Boolean(user?.companyRole !== "VIEWER" && doc?.ownerCompanyId && String(doc.ownerCompanyId) === String(user?.associateCompanyId || user?.companyApproval?.companyId || ""))
    : canOwn;
  const acceptedQuotation = doc?.type === "QUOTATION" && doc.status === "ACCEPTED";
  const publishedProforma = doc?.type === "PROFORMA_INVOICE" && doc.status === "SENT";
  const canCreateInvoice = (canEditCompanyDocument || role === "admin") && (acceptedQuotation || publishedProforma);
  const templates = useQuery({ queryKey: ["documentation-templates", doc?.type, doc?.ownerCompanyId], queryFn: async () => (await getData(apiRoutes.documentTemplates.available, { documentType: doc.type, ...(doc.ownerCompanyId ? { companyId: doc.ownerCompanyId } : {}) })).data.data || [], enabled: Boolean(doc?.type) });
  const conversions = useQuery({ queryKey: ["document-conversion-rules", doc?.type, doc?.status], queryFn: async () => (await getData(apiRoutes.documentConversionRules.list, { sourceType: doc.type, status: doc.status })).data.data || [], enabled: Boolean(doc?.type && doc?.status && canConvert) });
  const availableConversions = canEditCompanyDocument || role === "admin"
    ? (conversions.data || []).filter((rule: any) => rule.isActive !== false &&
      (rule.targetKind !== "ORDER" || doc?.orderId || doc?.enquiryId) &&
      !(canCreateInvoice && rule.targetKind === "DOCUMENT" && rule.targetDocumentType === "INVOICE"))
    : [];
  const linkedInvoice = doc?.convertedInvoice || doc?.relatedDocuments?.find((related: any) => related.relationship === "DERIVED" && related.type === "INVOICE");
  const rendered = useQuery({ queryKey: ["documentation-render", key, doc?.selectedTemplateId, doc?.selectedTemplateVersion], queryFn: async () => { const response = await instance.get(apiRoutes.tradeDocuments.render(key), { responseType: "text", headers: { "Cache-Control": "no-cache, no-store, must-revalidate", Pragma: "no-cache", Expires: "0" } }); const value = String(response.data || ""); if (!value.trim() || !/<(?:!doctype|html|body|main|section|div)\b/i.test(value)) throw new Error("The renderer returned an empty or invalid preview."); return value; }, enabled: Boolean(key && doc), retry: 1 });
  const deliveries = useQuery({ queryKey: ["document-email-deliveries", key], queryFn: async () => (await getData(apiRoutes.tradeDocuments.emailDeliveries(key))).data.data || [], enabled: Boolean(key && canOwn && doc && !isDraft) });
  const whatsappConnection = useQuery({ queryKey: ["company-whatsapp-connection"], queryFn: async () => (await getData(apiRoutes.whatsapp.status)).data.data, enabled: Boolean(canOwn && featureFlags.associateWhatsappIntegration) });
  const whatsappDeliveries = useQuery({ queryKey: ["document-whatsapp-deliveries", key], queryFn: async () => (await getData(apiRoutes.tradeDocuments.whatsappDeliveries(key))).data.data || [], enabled: Boolean(key && canOwn && featureFlags.associateWhatsappIntegration && doc && !isDraft) });
  const signatures = useQuery({ queryKey: ["document-issue-signatures"], queryFn: async () => ((await getData("/signatures")).data.data || []).filter((row: any) => row.status === "ACTIVE"), enabled: Boolean(canOwn && isDraft && issueOpen) });
  async function refreshDocumentViews() { await Promise.all([client.invalidateQueries({ queryKey: ["documentation-document", key] }), client.invalidateQueries({ queryKey: ["documentation-library"] }), client.invalidateQueries({ queryKey: ["documentation-summary"] }), client.invalidateQueries({ queryKey: ["documentation-revisions"] })]); }
  async function action(name: string, body: any = {}) { if (busyAction) return; setBusyAction(name); setError(""); setNotice(""); try {
    if (name === "issue") {
      const signature = body.signatureId ? (signatures.data || []).find((row: any) => String(row.id) === String(body.signatureId)) : null;
      if (body.signatureId && !signature) throw new Error("The selected signature is no longer available.");
      if (signature) {
        const payload = { documentId: key, signatureId: signature.id, signatureVersion: signature.version, signatureChecksum: signature.checksum };
        body = { signatureId: signature.id, authorizationIntentId: await freshAuthorization("DOCUMENT_ISSUE", payload) };
      } else body = {};
    }
    const result = await postData(`${apiRoutes.tradeDocuments.getOne(key)}/${name}`, body);
    if (name === "issue" && result.data?.data) client.setQueryData(["documentation-document", key], result.data.data);
    if (name === "to-invoice") {
      void refreshDocumentViews();
      router.push(`/dashboard/documentation/${result.data.data._id}`);
      return;
    }
    await refreshDocumentViews();
    if (name === "issue") { setIssueOpen(false); setNotice(body.signatureId ? "Document published with the selected signature. Share it with an authorized OBAOL recipient when ready." : "Document published without a signature. Share it with an authorized OBAOL recipient when ready."); }
    if (name === "revise") router.push(`/dashboard/documentation/${result.data.data._id}`);
  } catch (e: any) { setError(e?.response?.data?.message || e?.message || "Action failed."); } finally { setBusyAction(null); } }
  async function recordPayment(payment: { amount: number; paidAt?: string; reference: string; requestId: string }) {
    const response = await postData(`${apiRoutes.tradeDocuments.getOne(key)}/payments`, payment);
    client.setQueryData(["documentation-document", key], (current: typeof doc) => current ? { ...current, ...response.data.data } : response.data.data);
    void refreshDocumentViews();
  }
  async function recordExternalDecision(value: { decision: "ACCEPTED" | "REJECTED"; reference?: string; notes?: string }) { if (busyAction) return; setBusyAction("decision"); setError(""); setNotice(""); try { await postData(`${apiRoutes.tradeDocuments.getOne(key)}/decision`, value); await refreshDocumentViews(); setDecisionOpen(false); setNotice(value.decision === "ACCEPTED" ? "External acceptance recorded. The quotation can now be converted." : "External rejection recorded."); } catch (e: any) { setError(e?.response?.data?.message || "The external decision could not be recorded."); throw e; } finally { setBusyAction(null); } }
  async function executeConversion(rule: any, conversionOrder?: any) { if (busyAction) return; setBusyAction(`convert:${rule._id}`); setError(""); setNotice(""); try { const response = await postData(apiRoutes.documentConversionRules.convert(key, rule._id), conversionOrder ? { conversionOrder } : {}); await refreshDocumentViews(); setConversionRule(null); if (response.data.targetKind === "ORDER") router.push(response.data.route || `/dashboard/orders/${response.data.data._id}`); else router.push(`/dashboard/documentation/${response.data.data._id}`); } catch (e: any) { setError(e?.response?.data?.message || "Conversion could not be completed."); } finally { setBusyAction(null); } }
  function convert(rule: any) { if (rule.targetKind === "ORDER") setConversionRule(rule); else if (rule.requiresConfirmation === false || window.confirm(`${rule.name}? The source document will remain unchanged.`)) executeConversion(rule); }
  async function verify(value: "VERIFIED" | "REJECTED") { setBusyAction("verify"); setError(""); try { await patchData(apiRoutes.tradeDocuments.update(key), { verifiedStatus: value }); await refreshDocumentViews(); } catch (e: any) { setError(e?.response?.data?.message || "Verification failed."); } finally { setBusyAction(null); } }
  async function selectTemplate(templateId: string) { if (busyAction) return; setBusyAction("template"); setError(""); setNotice(""); try { const response = await patchData(apiRoutes.tradeDocuments.selectTemplate(key), { templateId }); client.setQueryData(["documentation-document", key], response.data.data); await client.invalidateQueries({ queryKey: ["documentation-render", key] }); await refreshDocumentViews(); setNotice("Template changed and the preview was refreshed."); } catch (e: any) { setError(e?.response?.data?.message || e?.message || "The template could not be selected."); } finally { setBusyAction(null); } }
  async function downloadPdf() { setError(""); try { const response = await instance.get(apiRoutes.commercialDocuments.pdf(key), { responseType: "blob" }); const url = URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.download = `${doc?.documentNumber || "document"}.pdf`; link.click(); URL.revokeObjectURL(url); } catch { setError("The PDF could not be downloaded."); } }
  function dismissImmutableNotice() { const next = new URLSearchParams(searchParams.toString()); next.delete("notice"); setShowImmutableNotice(false); router.replace(`/dashboard/documentation/${key}${next.size ? `?${next.toString()}` : ""}`); }

  if (query.isLoading) return <DashboardPage className="p-6 md:p-10"><LoadingState title="Loading document" /></DashboardPage>;
  if (query.isError || !doc) return <DashboardPage className="p-6 md:p-10"><DashboardEmptyState title="Document could not be loaded" description="It may have been removed or you may not have access." action={<Link href="/dashboard/documentation?view=library" className={documentationActionClass("primary")}>Return to library</Link>} /></DashboardPage>;
  const invitationActive = Boolean(doc.inviteExpiresAt && new Date(doc.inviteExpiresAt).getTime() > Date.now() && !doc.inviteRevokedAt);
  const invitationExpired = Boolean(doc.status === "SENT" && doc.inviteExpiresAt && new Date(doc.inviteExpiresAt).getTime() <= Date.now() && !doc.inviteRevokedAt);
  const downloadLabel = isDraft ? "Download preview" : "Download formatted PDF";
  const lifecycleLabel = doc.status === "SENT" ? invitationActive ? "Awaiting response" : invitationExpired ? "Invitation expired" : "Published" : humanize(doc.status);
  const lifecycleTone = isDraft || invitationExpired ? "warning" : doc.status === "ACCEPTED" ? "success" : ["REJECTED", "CANCELLED"].includes(doc.status) ? "danger" : "brand";
  return <DashboardPage className="min-w-0 gap-3 overflow-x-hidden px-3 py-3 sm:px-4">
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 translate="no" className="notranslate min-w-0 break-words text-xl font-bold tracking-tight sm:text-2xl">{doc.documentNumber || "Untitled document"}</h1>
          <DashboardStatusBadge tone={lifecycleTone}>{lifecycleLabel}</DashboardStatusBadge>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs db-muted">
          <span>{documentLabel(doc.type)} · {doc.seller?.name || "Unknown seller"} to {doc.buyer?.name || "Unknown buyer"}</span>
          <span>Revision {doc.revision || 1} · {doc.authorityLabel || (doc.sourceMode === "UPLOADED" ? "Uploaded" : "Created in OBAOL")}</span>
          <StatusBadge value={doc.verifiedStatus} verification />
        </div>
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2" role="group" aria-label="Document actions">
        <DocumentationButton size="sm" variant="secondary" className="app-button--secondary aspect-square !px-0" aria-label={downloadLabel} title={downloadLabel} disabled={Boolean(busyAction)} onClick={downloadPdf}>
          <FiDownload aria-hidden="true" />
        </DocumentationButton>
        {canOwn && isDraft && <>
          <Link href={`/dashboard/documentation/new?edit=${key}&type=${doc.type}`} aria-label="Edit draft" title="Edit draft" className={join(documentationActionClass("secondary", false, "sm"), "app-button--secondary aspect-square !px-0")}>
            <FiEdit3 aria-hidden="true" />
          </Link>
          {!["BILL_OF_LADING", "AIR_WAYBILL"].includes(String(doc.type)) && (
            <DocumentationButton size="sm" variant="primary" className="app-button--primary" disabled={Boolean(busyAction)} onClick={() => setIssueOpen(true)}>
              {busyAction === "issue" ? "Publishing…" : "Publish document"}
            </DocumentationButton>
          )}
        </>}
        {canOwn && !isDraft && <>
          <DocumentationButton size="sm" disabled={Boolean(busyAction)} onClick={() => setEmailOpen(true)}><FiMail aria-hidden="true" /> Send email</DocumentationButton>
          <DocumentationButton size="sm" variant="secondary" disabled={Boolean(busyAction)} onClick={() => setShareOpen(true)}><FiShare2 aria-hidden="true" /> Share with OBAOL user</DocumentationButton>
          <DocumentationButton size="sm" variant="tertiary" disabled={Boolean(busyAction)} onClick={() => action("revise")}><FiRefreshCw aria-hidden="true" className={busyAction === "revise" ? "animate-spin" : ""} /> {busyAction === "revise" ? "Opening revision…" : "Create revision"}</DocumentationButton>
        </>}
      </div>
    </header>
    {showImmutableNotice && !isDraft && <InlineNotice tone="warning"><div className="flex w-full items-start justify-between gap-4"><div><strong>This published revision cannot be edited.</strong><p className="mt-1 text-sm">Create a new draft revision to make corrections while keeping this published version unchanged.</p></div><button type="button" aria-label="Dismiss immutability notice" onClick={dismissImmutableNotice} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg hover:bg-black/5"><FiX /></button></div></InlineNotice>}
    {error && <InlineNotice tone="danger">{error}</InlineNotice>}
    {notice && <InlineNotice tone="success">{notice}</InlineNotice>}
    {doc.authorityLabel === "OBAOL draft" && <InlineNotice tone="warning">Draft — not carrier issued. Upload the carrier-issued original before verification.</InlineNotice>}
    {canOwn && doc.type === "QUOTATION" && doc.status === "SENT" && <div className="dashboard-panel flex flex-wrap items-center gap-3 p-3"><div className="mr-auto"><p className="text-sm font-bold">Decision received outside OBAOL?</p><p className="text-xs db-muted">Record the recipient&apos;s response and keep the issued quotation unchanged.</p></div><DocumentationButton size="sm" variant="secondary" disabled={Boolean(busyAction)} onClick={() => setDecisionOpen(true)}><FiCheck /> Record external decision</DocumentationButton></div>}
    {canVerify && doc.sourceMode === "UPLOADED" && <div className="dashboard-panel flex flex-wrap gap-2 p-3"><span className="mr-2 self-center text-xs font-bold tracking-wide db-muted">Verification</span><button disabled={Boolean(busyAction)} onClick={() => verify("VERIFIED")} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-success-500 px-4 text-sm font-bold text-white"><FiShield /> Verify upload</button><button disabled={Boolean(busyAction)} onClick={() => verify("REJECTED")} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-danger-500 px-4 text-sm font-bold text-danger-600"><FiXCircle /> Reject</button></div>}
    {(canCreateInvoice || availableConversions.length > 0 || doc.convertedOrder) && <DashboardPanel className="p-4">
      <DashboardSectionHeader title={acceptedQuotation ? "Continue from quotation" : "Create linked document"} />
      <div className="mt-3 flex flex-wrap gap-2">
        {canCreateInvoice && <DocumentationButton size="sm" variant="primary" className="app-button--primary" disabled={Boolean(busyAction)} onClick={() => linkedInvoice?.route ? router.push(linkedInvoice.route) : action("to-invoice")}>
          {busyAction === "to-invoice" ? "Opening invoice…" : linkedInvoice ? "Open invoice" : "Create invoice"} <FiArrowRight aria-hidden="true" />
        </DocumentationButton>}
        {availableConversions.map((rule: any) => (
          <DocumentationButton key={rule._id} size="sm" disabled={Boolean(busyAction)} onClick={() => convert(rule)}>
            {busyAction === `convert:${rule._id}` ? "Opening…" : acceptedQuotation && rule.targetKind === "DOCUMENT" && rule.targetDocumentType === "PROFORMA_INVOICE" ? "Create proforma invoice" : rule.name} <FiArrowRight aria-hidden="true" />
          </DocumentationButton>
        ))}
        {doc.convertedOrder && <Link href={doc.convertedOrder.route} className={documentationActionClass("secondary", false, "sm")}>Open order <FiArrowRight aria-hidden="true" /></Link>}
      </div>
      {canCreateInvoice && conversions.isError && <p className="mt-2 text-sm db-muted">Other conversion choices could not be loaded. <button type="button" className="font-bold underline" onClick={() => void conversions.refetch()}>Try again</button></p>}
    </DashboardPanel>}
    {doc.type === "INVOICE" && !isDraft && <InvoicePayments key={key} invoice={doc} canRecord={canEditCompanyDocument && ["SENT", "ACCEPTED", "REJECTED"].includes(doc.status)} onRecord={recordPayment} />}
    {Boolean(doc.relatedDocuments?.length) && <DashboardPanel className="p-5">
      <DashboardSectionHeader title="Related documents" description="Source and derived documents in this documentation chain." />
      <div className="mt-4 grid gap-3 md:grid-cols-2">{doc.relatedDocuments.map((related: any) => <Link key={`${related.relationship}-${related.id}`} href={related.route} className="rounded-2xl border border-[var(--db-border)] p-4 transition hover:border-obaol-500"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-obaol-700">{related.relationship === "SOURCE" ? "Created from" : "Created next"}</p><p className="mt-1 font-bold">{related.documentNumber}</p><p className="mt-1 text-xs db-muted">{documentLabel(related.type)} · Revision {related.revision}</p></div><StatusBadge value={related.status} /></div></Link>)}</div>
    </DashboardPanel>}
    {doc.type === "QUOTATION" && doc.status === "REJECTED" && <InlineNotice tone="danger">The recipient rejected this revision. The published version remains unchanged; create a draft revision to propose updated terms.</InlineNotice>}
    {canOwn && !isDraft && <DashboardPanel className="p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">Send document</p><p className="text-xs db-muted">Send the PDF with a secure review link for linked OBAOL recipients.</p></div><div className="flex flex-wrap gap-2"><button onClick={() => setEmailOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold"><FiMail /> Email</button>{featureFlags.associateWhatsappIntegration && <button onClick={() => setWhatsappOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-success-600 px-4 text-sm font-bold text-white"><FaWhatsapp /> WhatsApp</button>}</div></div></DashboardPanel>}
    <nav aria-label="Document details" className="dashboard-panel overflow-x-auto p-1.5 shadow-sm"><div className="flex min-w-max gap-1" role="tablist">{TABS.map(([value, label]) => <button key={value} role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={join("min-h-11 rounded-xl px-4 text-sm font-bold outline-none transition-all focus-visible:ring-2 focus-visible:ring-obaol-500 focus-visible:ring-offset-2", tab === value ? "bg-obaol-500 text-obaol-950 shadow-sm" : "db-muted-strong hover:bg-obaol-500/10 hover:text-obaol-700 dark:hover:text-obaol-300")}>{label}</button>)}</div></nav>
    {tab === "preview" && <DocumentPreview doc={doc} templates={templates.data || []} html={rendered.data} loading={rendered.isLoading} failed={rendered.isError} previewError={rendered.error} busy={Boolean(busyAction)} canSelect={canOwn && isDraft} select={selectTemplate} retry={() => rendered.refetch()} />}
    {tab === "data" && <StructuredData doc={doc} />}
    {tab === "original" && <OriginalFile doc={doc} id={key} />}
    {tab === "activity" && <Activity doc={doc} />}
    {tab === "revisions" && <Revisions doc={doc} rows={revisions.data || []} canOwn={canOwn} busy={busyAction === "revise"} create={() => action("revise")} />}
    {tab === "sharing" && <Sharing doc={doc} canOwn={canOwn} openShare={() => setShareOpen(true)} openEmail={() => setEmailOpen(true)} openWhatsapp={() => setWhatsappOpen(true)} deliveries={deliveries.data || []} whatsappDeliveries={whatsappDeliveries.data || []} />}
    {tab === "sharing" && featureFlags.associateWhatsappIntegration && <WhatsappDeliveryHistory rows={whatsappDeliveries.data || []} />}
    <IssueDocumentDialog open={issueOpen} signatures={signatures.data || []} loading={signatures.isLoading} busy={busyAction === "issue"} onClose={() => !busyAction && setIssueOpen(false)} onIssue={(signatureId?: string) => action("issue", signatureId ? { signatureId } : {})} />
    <ShareDialog open={shareOpen} doc={doc} documentId={key} onClose={() => setShareOpen(false)} refresh={refreshDocumentViews} />
    <EmailDocumentDialog open={emailOpen} doc={doc} documentId={key} onClose={() => setEmailOpen(false)} onSent={async () => { await Promise.all([deliveries.refetch(), refreshDocumentViews()]); }} />
    {featureFlags.associateWhatsappIntegration && <WhatsappDocumentDialog open={whatsappOpen} doc={doc} documentId={key} connection={whatsappConnection.data} onClose={() => setWhatsappOpen(false)} onSent={async () => { await Promise.all([whatsappDeliveries.refetch(), refreshDocumentViews()]); }} />}
    <ExternalDecisionDialog open={decisionOpen} doc={doc} busy={busyAction === "decision"} error={error} onClose={() => !busyAction && setDecisionOpen(false)} onConfirm={recordExternalDecision} />
    <ConversionDialog open={Boolean(conversionRule)} doc={doc} rule={conversionRule} busy={Boolean(busyAction)} error={error} onClose={() => !busyAction && setConversionRule(null)} onConfirm={(conversionOrder: any) => executeConversion(conversionRule, conversionOrder)} />
  </DashboardPage>;
}

function IssueDocumentDialog({ open, signatures, loading, busy, onClose, onIssue }: any) {
  const [selectedSignatureId, setSelectedSignatureId] = useState("");
  useEffect(() => { if (open) setSelectedSignatureId(signatures.length === 1 ? String(signatures[0].id) : ""); }, [open, signatures.length]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[120] grid place-items-center bg-black/60 p-4" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}><section role="dialog" aria-modal="true" aria-labelledby="issue-document-title" className="w-full max-w-xl rounded-2xl border border-[var(--db-border)] bg-background p-5 shadow-2xl md:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold text-obaol-700">Final document</p><h2 id="issue-document-title" className="mt-1 text-2xl font-bold">Publish and lock this revision?</h2><p className="mt-2 text-sm db-muted">After publishing, this revision cannot be edited. Any correction must be made in a new draft revision, while this published version remains unchanged.</p></div><button aria-label="Close publish dialog" disabled={busy} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-default-100"><FiX /></button></div>
    <div className="mt-5 rounded-2xl border border-[var(--db-border)] p-4"><h3 className="font-bold">Publish without signature</h3><p className="mt-1 text-sm db-muted">The PDF will not contain an authorized-signature section.</p><button disabled={busy} onClick={() => onIssue()} className="mt-4 min-h-11 rounded-xl border border-[var(--db-border)] px-5 text-sm font-bold disabled:opacity-50">{busy ? "Publishing…" : "Publish and lock without signature"}</button></div>
    <div className="mt-4 rounded-2xl border border-obaol-500/30 bg-obaol-500/5 p-4"><h3 className="font-bold">Apply a signature and publish</h3><p className="mt-1 text-sm db-muted">Signed publishing requires passkey or email OTP confirmation.</p>{loading ? <div className="mt-4"><LoadingState compact title="Loading signatures" /></div> : signatures.length ? <><div className="mt-4"><AppCombobox label="Signature to apply" value={selectedSignatureId || null} onChange={value => setSelectedSignatureId(value || "")} options={signatures.map((signature: any) => ({ key: String(signature.id), label: `${signature.signerName} (${signature.ownerType === "COMPANY" ? "Company" : "Personal"})` }))} /></div><button disabled={busy || !selectedSignatureId} onClick={() => onIssue(selectedSignatureId)} className="mt-4 min-h-11 rounded-xl bg-obaol-500 px-5 text-sm font-bold text-obaol-950 disabled:opacity-50">{busy ? "Confirming…" : "Confirm, sign, and publish"}</button></> : <p className="mt-4 text-sm db-muted">No verified signature is available. You can publish without one or <Link href="/dashboard/settings/signature-management" className="font-bold text-obaol-700 underline">configure a signature</Link>.</p>}</div>
  </section></div>;
}

function DocumentPreview({ doc, templates, html, loading, failed, previewError, busy, canSelect, select, retry }: any) {
  const [browserOpen, setBrowserOpen] = useState(false);
  const uniqueTemplates = useMemo(() => {
    const seen = new Set<string>();
    return templates.filter((template: any) => { const identity = `${template.visualStyle || template.name}:${template.scope}:${template.companyId || "global"}:v${template.version}`; if (seen.has(identity)) return false; seen.add(identity); return true; });
  }, [templates]);
  const selected = uniqueTemplates.find((template: any) => String(doc.selectedTemplateId || doc.templateSnapshot?._id || "") === String(template._id)) || uniqueTemplates.find((template: any) => template.isDefault) || uniqueTemplates[0];
  return <div className="space-y-5">
    <DashboardPanel className="p-5">
      <DashboardSectionHeader title="Document template" description={canSelect ? "The chosen admin-published template is frozen when this draft is issued." : "This issued document uses its frozen published template version."} />
      {selected ? <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[var(--db-border)] p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-obaol-500/15 text-obaol-700"><FiCheck /></span><div className="min-w-0"><p className="font-bold">{selected.name || humanize(selected.visualStyle || "Template")}</p><p className="truncate text-xs db-muted">{humanize(selected.visualStyle || "custom")} · {selected.scope === "COMPANY_OVERRIDE" ? "Company" : "Global"} · version {selected.version}</p></div></div>{canSelect && <button type="button" aria-expanded={browserOpen} onClick={() => setBrowserOpen(value => !value)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold">Browse templates <FiChevronDown className={browserOpen ? "rotate-180" : ""} /></button>}</div> : <div className="mt-4"><InlineNotice tone="warning">No published template is available for this document type. Ask an administrator to publish one.</InlineNotice></div>}
      {browserOpen && uniqueTemplates.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{uniqueTemplates.map((template: any) => {
        const isSelected = String(selected?._id || "") === String(template._id);
        return <button type="button" key={template._id} disabled={!canSelect || busy || isSelected} onClick={async () => { await select(String(template._id)); setBrowserOpen(false); }} className={join("rounded-2xl border p-4 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-obaol-500", isSelected ? "border-obaol-500 bg-obaol-500/10" : "border-[var(--db-border)] hover:border-obaol-500", !canSelect && "cursor-default")} aria-pressed={isSelected}>
          <div className="flex items-start justify-between gap-3"><div><strong className="block">{template.name || humanize(template.visualStyle || "Template")}</strong><span className="mt-1 block text-xs db-muted">{humanize(template.visualStyle || "custom")} · {template.scope === "COMPANY_OVERRIDE" ? "Company" : "Global"} · v{template.version}</span></div>{template.isDefault && <DashboardStatusBadge tone="brand">Default</DashboardStatusBadge>}</div>
          {template.description && <p className="mt-3 line-clamp-2 text-xs db-muted">{template.description}</p>}
          {isSelected && <p className="mt-3 text-xs font-bold text-obaol-700">Selected for this document</p>}
        </button>;
      })}</div> : null}
    </DashboardPanel>
    <div className="overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface-muted)] shadow-sm">
      {loading ? <div className="p-10"><LoadingState title="Rendering document" /></div> : failed ? <div className="p-8"><DashboardEmptyState title="Preview could not be rendered" description={String(previewError?.response?.data?.message || previewError?.message || "The renderer or selected template may be unavailable.")} action={<button type="button" onClick={retry} className="rounded-xl bg-obaol-500 px-4 py-2 font-bold text-obaol-950"><FiRefreshCw className="mr-2 inline" />Try again</button>} /></div> : <iframe title={`${doc.documentNumber || "Document"} preview`} srcDoc={String(html || "")} className="h-[1120px] w-full bg-white" sandbox="allow-same-origin" />}
    </div>
  </div>;
}

function StructuredData({ doc }: { doc: any }) {
  const lineItems = Array.isArray(doc.lineItems) ? doc.lineItems : [], data = doc.documentData || {};
  const currency = doc.totals?.currency || doc.currency || "INR";
  return <div className="space-y-5"><div className="grid gap-5 lg:grid-cols-3"><DashboardPanel className="p-5"><DashboardSectionHeader title="Parties" /><dl className="mt-4 grid gap-4"><DashboardField label="Seller" value={doc.seller?.name} /><DashboardField label="Buyer" value={doc.buyer?.name} /></dl></DashboardPanel><DashboardPanel className="p-5"><DashboardSectionHeader title="Transaction links" /><dl className="mt-4 grid gap-4"><DashboardField label="Enquiry" value={doc.enquiryId || "Standalone"} /><DashboardField label="Order" value={doc.orderId || "Not linked"} /></dl></DashboardPanel><DashboardPanel className="p-5"><DashboardSectionHeader title="Dates and totals" /><dl className="mt-4 grid grid-cols-2 gap-4"><DashboardField label="Issue date" value={formatDate(doc.issueDate)} /><DashboardField label="Due date" value={formatDate(doc.dueDate)} /><DashboardField label="Currency" value={currency} /><DashboardField label="Grand total" value={formatDocumentMoney(doc.totals?.grandTotal, currency)} /></dl></DashboardPanel></div><DashboardPanel className="overflow-hidden"><div className="p-5"><DashboardSectionHeader title="Line items" description={`${lineItems.length} item${lineItems.length === 1 ? "" : "s"}`} /></div>{lineItems.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="db-inset"><tr>{["Description", "Quantity", "Unit", "Rate", "Amount"].map(value => <th key={value} className="px-5 py-3 text-xs db-muted">{value}</th>)}</tr></thead><tbody>{lineItems.map((item: any, index: number) => <tr key={item._id || index} className="border-t border-[var(--db-border-subtle)]"><td className="px-5 py-4 font-semibold">{item.description || item.name || "Item"}</td><td className="px-5 py-4">{item.quantity ?? "—"}</td><td className="px-5 py-4">{item.unit || "—"}</td><td className="px-5 py-4">{formatDocumentMoney(item.rate ?? item.unitPrice, currency)}</td><td className="px-5 py-4">{formatDocumentMoney(item.amount ?? item.total, currency)}</td></tr>)}</tbody></table></div> : <div className="p-5 pt-0"><DashboardEmptyState title="No line items" description="This document does not contain structured line-item data." /></div>}</DashboardPanel><DashboardPanel className="p-5"><DashboardSectionHeader title="Terms and notes" /><dl className="mt-4 grid gap-4 md:grid-cols-2"><DashboardField label="Payment terms" value={doc.terms?.paymentTerms || "Not provided"} /><DashboardField label="Delivery terms" value={doc.terms?.deliveryTerms || "Not provided"} /><DashboardField label="Terms and conditions" value={doc.terms?.termsAndConditions || "Not provided"} /><DashboardField label="Recipient notes" value={doc.terms?.notes || "Not provided"} /></dl></DashboardPanel><DashboardPanel className="p-5"><details><summary className="cursor-pointer text-sm font-bold">Developer data</summary><p className="mt-2 text-xs db-muted">Raw supplemental fields for troubleshooting and uncommon document types.</p><pre className="mt-3 max-h-96 overflow-auto rounded-xl db-inset p-4 text-xs">{JSON.stringify({ terms: doc.terms, documentData: data }, null, 2)}</pre></details></DashboardPanel></div>;
}

function OriginalFile({ doc, id }: { doc: any; id: string }) { return <DashboardPanel className="p-6"><DashboardSectionHeader title="Original file" description="The secured source uploaded before OCR review." />{doc.sourceMode === "UPLOADED" ? <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-[var(--db-border)] p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-obaol-500/15 text-obaol-700"><FiFileText /></span><div className="min-w-0"><p className="truncate font-bold">{doc.originalFileName || "Uploaded document"}</p><p className="text-xs db-muted">{doc.fileMimeType || "Unknown type"} · {Math.ceil(Number(doc.fileSize || 0) / 1024)} KB</p></div></div><a href={apiRoutes.tradeDocuments.file(id)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 text-sm font-bold text-obaol-950">Open secured original <FiExternalLink /></a></div> : <div className="mt-5"><DashboardEmptyState title="No uploaded original" description="This document was created from structured OBAOL data." /></div>}</DashboardPanel>; }

function Activity({ doc }: { doc: any }) { const events = [...(doc.activityTimeline || [])].reverse(); return <DashboardPanel className="p-6"><DashboardSectionHeader title="Activity" description="An audit trail of document changes, decisions, and sharing events." />{events.length ? <ol className="relative mt-6 border-l border-[var(--db-border)] pl-6">{events.map((event: any, index: number) => <li key={`${event.createdAt}-${index}`} className="relative pb-6 last:pb-0"><span className="absolute -left-[31px] top-0 grid h-3 w-3 rounded-full border-2 border-background bg-obaol-500" /><div className="flex flex-col gap-1 sm:flex-row sm:justify-between"><strong className="text-sm">{formatActivity(event.action)}</strong><time className="text-xs db-muted">{formatDateTime(event.createdAt)}</time></div><p className="mt-1 text-xs db-muted">{event.actorRole ? `By ${humanize(event.actorRole)}` : "System event"}</p></li>)}</ol> : <div className="mt-5"><DashboardEmptyState title="No activity yet" description="Changes and recipient interactions will appear here." /></div>}</DashboardPanel>; }

function Revisions({ doc, rows, canOwn, busy, create }: any) { const list = rows.length ? rows : [doc], openDraft = list.find((row: any) => isDraftStatus(row.status) && String(row._id) !== String(doc._id)); const begin = () => { if (openDraft || window.confirm("Create an editable draft from this issued version? The issued document will remain unchanged.")) create(); }; return <DashboardPanel className="p-6"><DashboardSectionHeader title="Revisions" description="A revision is a new editable draft linked to an immutable issued version. Only one open draft revision is allowed." action={canOwn && !isDraftStatus(doc.status) ? <button disabled={busy} onClick={begin} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold disabled:opacity-60"><FiRefreshCw className={busy ? "animate-spin" : ""} /> {busy ? "Opening revision…" : openDraft ? "Open draft revision" : "Create draft revision"}</button> : undefined} />{openDraft && <div className="mt-4"><InlineNotice>A draft revision already exists. The action opens that draft instead of creating a duplicate.</InlineNotice></div>}<div className="mt-5 grid gap-3 md:grid-cols-2">{list.map((row: any) => <Link key={row._id} href={`/dashboard/documentation/${row._id}`} className={join("rounded-2xl border p-4 transition hover:border-obaol-500", String(row._id) === String(doc._id) ? "border-obaol-500 bg-obaol-500/5" : "border-[var(--db-border)]")}><div className="flex justify-between gap-3"><strong>{row.documentNumber || row.number}</strong><DashboardStatusBadge tone={String(row._id) === String(doc._id) ? "brand" : "neutral"}>Version {row.revision || 1}</DashboardStatusBadge></div><p className="mt-2 text-xs db-muted">{humanize(row.status)} · {formatDate(row.createdAt)}</p></Link>)}</div></DashboardPanel>; }

function Sharing({ doc, canOwn, openShare, openEmail, deliveries }: any) { const active = Boolean(doc.inviteExpiresAt && new Date(doc.inviteExpiresAt).getTime() > Date.now() && !doc.inviteRevokedAt), isDraft = isDraftStatus(doc.status); return <div className="space-y-5"><div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"><DashboardPanel className="min-w-0 p-6"><DashboardSectionHeader title="Send or share" description="Send the PDF or create a tracked link for the linked OBAOL recipient. Sign-in is always required." />{canOwn && !isDraft && <div className="mt-5 flex flex-wrap gap-2"><button onClick={openEmail} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-obaol-500 px-4 text-sm font-bold text-obaol-950"><FiMail /> Send email</button><button onClick={openShare} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold"><FiShare2 /> {active ? "Manage link" : "Share with OBAOL user"}</button></div>}{isDraft && <div className="mt-5"><InlineNotice tone="warning">Publish the document before sharing it with an OBAOL recipient.</InlineNotice></div>}</DashboardPanel><DashboardPanel className="min-w-0 p-6"><DashboardSectionHeader title="Recipient activity" /><dl className="mt-5 grid grid-cols-2 gap-5"><DashboardField label="Link state" value={doc.inviteRevokedAt ? "Revoked" : active ? "Active" : doc.inviteExpiresAt ? "Expired" : "Not shared"} /><DashboardField label="Expires" value={formatDateTime(doc.inviteExpiresAt)} /><DashboardField label="Views" value={doc.viewCount || 0} /><DashboardField label="Downloads" value={doc.downloadCount || 0} /><DashboardField className="col-span-2" label="Last viewed" value={formatDateTime(doc.lastViewedAt)} /><DashboardField className="col-span-2" label="Decision" value={doc.decision ? humanize(doc.decision) : "Awaiting response"} /></dl></DashboardPanel></div><DashboardPanel className="p-6"><DashboardSectionHeader title="Email delivery history" description="Provider acceptance is recorded separately from document and recipient status." />{deliveries.length ? <div className="mt-5 space-y-3">{deliveries.map((row: any) => <div key={row._id} className="flex flex-col gap-2 rounded-xl border border-[var(--db-border)] p-4 sm:flex-row sm:items-center sm:justify-between"><div><strong className="text-sm">{row.recipient}</strong><p className="mt-1 text-xs db-muted">From {row.sender} · {formatDateTime(row.createdAt)}</p>{row.failureMessage && <p className="mt-1 text-xs text-danger-600">{row.failureMessage}</p>}</div><DashboardStatusBadge tone={row.status === "SENT" ? "success" : row.status === "FAILED" ? "danger" : "warning"}>{humanize(row.status)}</DashboardStatusBadge></div>)}</div> : <div className="mt-5"><DashboardEmptyState title="No document emails sent" description="Sent and failed attempts will appear here." /></div>}</DashboardPanel></div>; }

function ExternalDecisionDialog({ open, doc, busy, error, onClose, onConfirm }: any) {
  const [decision, setDecision] = useState<"ACCEPTED" | "REJECTED">("ACCEPTED"), [reference, setReference] = useState(""), [notes, setNotes] = useState("");
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    setDecision("ACCEPTED"); setReference(""); setNotes("");

    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("keydown", escape); previousFocus.current?.focus(); };
  }, [open, busy, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[105] grid place-items-center bg-black/60 p-4" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}><section role="dialog" aria-modal="true" aria-labelledby="external-decision-title" className="max-h-[92vh] w-full max-w-xl overflow-auto rounded-2xl border border-[var(--db-border)] bg-background p-5 shadow-2xl md:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-obaol-700">Issued quotation</p><h2 id="external-decision-title" className="mt-1 text-2xl font-bold">Record external decision</h2><p className="mt-1 text-sm db-muted">Use this only when {doc.buyer?.name || "the recipient"} responded outside OBAOL.</p></div><button aria-label="Close decision dialog" disabled={busy} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-default-100 disabled:opacity-50"><FiX /></button></div>
    <div className="mt-5 space-y-4"><AppCombobox label="Recipient decision" value={decision} onChange={value => setDecision((value || "ACCEPTED") as "ACCEPTED" | "REJECTED")} options={[{ key: "ACCEPTED", label: "Accepted" }, { key: "REJECTED", label: "Rejected" }]} /><label className="block text-sm"><span className="font-bold">Reference <span className="font-normal db-muted">(optional)</span></span><input value={reference} maxLength={250} onChange={event => setReference(event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" placeholder="Signed PDF, email subject, call reference…" /></label><label className="block text-sm"><span className="font-bold">Notes <span className="font-normal db-muted">(optional)</span></span><textarea rows={4} value={notes} maxLength={1000} onChange={event => setNotes(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--db-border)] bg-transparent p-3" placeholder="Where and when the response was received" /></label></div>
    <div className="mt-4"><InlineNotice tone="warning">This records the owner&apos;s evidence of the recipient&apos;s response. It does not impersonate a recipient action and cannot be changed on this issued revision.</InlineNotice></div>{error && <div className="mt-4"><InlineNotice tone="danger">{error}</InlineNotice></div>}
    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button disabled={busy} onClick={onClose} className="min-h-11 rounded-xl border border-[var(--db-border)] px-5 font-bold disabled:opacity-50">Cancel</button><button disabled={busy} onClick={() => onConfirm({ decision, reference: reference.trim() || undefined, notes: notes.trim() || undefined })} className={join("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 font-bold disabled:opacity-50", decision === "ACCEPTED" ? "bg-success-600 text-white" : "bg-danger-600 text-white")}><FiCheck />{busy ? "Recording…" : `Record ${decision === "ACCEPTED" ? "acceptance" : "rejection"}`}</button></div>
  </section></div>;
}

function ConversionDialog({ open, doc, rule, busy, error, onClose, onConfirm }: any) {
  const configured = doc.documentData?.conversionOrder || {};
  const previousFocus = useRef<HTMLElement | null>(null);
  const initial = useMemo(() => {
    const item = doc.lineItems?.[0] || {}, configuredOrder = doc.documentData?.conversionOrder || {};
    return {
      product: String(configuredOrder.externalProduct?.name || item.description || item.productName || ""),
      variant: String(configuredOrder.externalProduct?.variant || item.productVariantName || ""),
      quantity: String(configuredOrder.externalProduct?.quantity || item.quantity || item.quantityKG || item.quantityMT || ""),
      unit: String(configuredOrder.externalProduct?.unit || item.unit || "KG"),
      tradeType: String(configuredOrder.externalTradeType || doc.documentData?.tradeType || (rule?.tradeType === "DOMESTIC" ? "DOMESTIC" : "INTERNATIONAL")),
      packaging: String(configuredOrder.packagingSpecifications || doc.documentData?.packagingSpecifications || ""),
      execution: configuredOrder.executionContext || doc.documentData?.executionContext || {},
      responsibilities: configuredOrder.responsibilities || doc.documentData?.responsibilities || {},
    };
  }, [doc, rule]);
  const [form, setForm] = useState<any>(initial);
  useEffect(() => { if (open) setForm(initial); }, [open, initial]);
  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement;
    window.setTimeout(() => document.querySelector<HTMLElement>('[aria-labelledby="conversion-dialog-title"] input')?.focus(), 0);
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape" && !busy) onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => { window.removeEventListener("keydown", onKeyDown); previousFocus.current?.focus(); };
  }, [open, busy, onClose]);
  if (!open || !rule) return null;
  const buyer = configured.externalBuyer || doc.buyer || {}, seller = configured.externalSeller || doc.seller || {};
  const responsibilityKeys = form.tradeType === "DOMESTIC" ? ["procurementBy", "qualityTestingBy", "packagingBy", "transportBy"] : ["procurementBy", "qualityTestingBy", "packagingBy", "transportBy", "shippingBy", "certificateBy"];
  const locationKeys = form.tradeType === "DOMESTIC" ? [["originState", "Origin state"], ["originDistrict", "Origin district"], ["destinationState", "Destination state"], ["destinationDistrict", "Destination district"]] : [["originCountry", "Origin country"], ["originPort", "Origin port"], ["destinationCountry", "Destination country"], ["destinationPort", "Destination port"]];
  const missing = [["buyer", buyer.name], ["seller", seller.name], ["product", form.product], ["quantity", Number(form.quantity) > 0], ["trade type", form.tradeType], ["packaging specifications", form.packaging], ...locationKeys.map(([key, label]) => [label.toLowerCase(), form.execution?.[key]]), ...responsibilityKeys.map(key => [humanize(key).toLowerCase(), form.responsibilities?.[key]])].filter(([, value]) => !value).map(([label]) => String(label));
  const updateExecution = (key: string, value: string) => setForm((current: any) => ({ ...current, execution: { ...current.execution, [key]: value } }));
  const updateResponsibility = (key: string, value: string) => setForm((current: any) => ({ ...current, responsibilities: { ...current.responsibilities, [key]: value } }));
  const submit = () => onConfirm({
    externalBuyer: buyer,
    externalSeller: seller,
    externalProduct: { name: form.product.trim(), variant: form.variant.trim(), quantity: Number(form.quantity), unit: form.unit.trim() || "KG" },
    externalTradeType: form.tradeType,
    externalRole: "SELLER",
    packagingSpecifications: form.packaging.trim(),
    executionContext: form.execution,
    responsibilities: form.responsibilities,
    incotermId: configured.incotermId || doc.terms?.incotermId || null,
    paymentTermId: configured.paymentTermId || doc.documentData?.paymentTermId || null,
  });
  return <div className="fixed inset-0 z-[105] grid place-items-center bg-black/60 p-3 sm:p-4" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}><section role="dialog" aria-modal="true" aria-labelledby="conversion-dialog-title" className="max-h-[94vh] w-full max-w-3xl overflow-auto rounded-2xl border border-[var(--db-border)] bg-background p-4 shadow-2xl sm:p-5 md:p-6"><div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-obaol-700">Accepted quotation</p><h2 id="conversion-dialog-title" className="mt-1 break-words text-2xl font-bold">{rule.name}</h2><p className="mt-2 text-sm db-muted">Complete the operational details. Repeated submissions reuse the existing converted order.</p></div><button aria-label="Close conversion review" disabled={busy} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-default-100"><FiX /></button></div>
    <dl className="mt-5 grid gap-3 rounded-2xl db-inset p-4 sm:grid-cols-2"><DashboardField label="Buyer" value={buyer.name || "Missing"} /><DashboardField label="Seller" value={seller.name || "Missing"} /></dl>
    <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm"><span className="font-bold">First product</span><input value={form.product} onChange={event => setForm({ ...form, product: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label><label className="text-sm"><span className="font-bold">Variant <span className="font-normal db-muted">(optional)</span></span><input value={form.variant} onChange={event => setForm({ ...form, variant: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label><div className="grid grid-cols-[minmax(0,1fr)_110px] gap-3"><label className="text-sm"><span className="font-bold">Quantity</span><input type="number" min="0.0001" step="any" value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label><label className="text-sm"><span className="font-bold">Unit</span><input value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label></div><AppCombobox label="Trade type" value={form.tradeType} onChange={value => setForm({ ...form, tradeType: value || "DOMESTIC", execution: {}, responsibilities: {} })} options={[{ key: "DOMESTIC", label: "Domestic" }, { key: "INTERNATIONAL", label: "International" }]} /><label className="text-sm sm:col-span-2"><span className="font-bold">Packaging specifications</span><input value={form.packaging} onChange={event => setForm({ ...form, packaging: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label></div>
    <fieldset className="mt-5"><legend className="font-bold">Execution route</legend><div className="mt-3 grid gap-4 sm:grid-cols-2">{locationKeys.map(([key, label]) => <label key={key} className="text-sm"><span className="font-bold">{label}</span><input value={form.execution?.[key] || ""} onChange={event => updateExecution(key, event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label>)}</div></fieldset>
    <fieldset className="mt-5"><legend className="font-bold">Responsibilities</legend><p className="mt-1 text-xs db-muted">Choose who performs each part of this order.</p><div className="mt-3 grid gap-4 sm:grid-cols-2">{responsibilityKeys.map(key => <div key={key}><AppCombobox label={humanize(key)} value={form.responsibilities?.[key] || null} onChange={value => updateResponsibility(key, value || "")} options={[{ key: "buyer", label: "Buyer" }, { key: "seller", label: "Seller" }, { key: "obaol", label: "OBAOL" }]} /></div>)}</div></fieldset>
    {missing.length > 0 && <div className="mt-4"><InlineNotice tone="warning">Complete: {missing.join(", ")}.</InlineNotice></div>}{error && <div className="mt-4"><InlineNotice tone="danger">{error}</InlineNotice></div>}<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button disabled={busy} onClick={onClose} className="min-h-11 rounded-xl border border-[var(--db-border)] px-5 font-bold">Cancel</button><button disabled={busy || missing.length > 0} onClick={submit} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-5 font-bold text-obaol-950 disabled:opacity-50"><FiArrowRight />{busy ? "Creating order…" : "Create operational order"}</button></div></section></div>;
}

const safeInvitationUrl = (value: unknown) => {
  const raw = String(value || "");
  if (typeof window === "undefined") return raw;
  try {
    const parsed = new URL(raw), current = new URL(window.location.origin);
    const legacyLoopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(parsed.hostname.toLowerCase());
    const validSharePath = /^\/documents\/share\/[a-f0-9]{64}$/.test(parsed.pathname);
    const trustedOBAOLOrigin = current.protocol === "https:" && (current.hostname.toLowerCase() === "obaol.com" || current.hostname.toLowerCase().endsWith(".obaol.com"));
    return legacyLoopback && trustedOBAOLOrigin && validSharePath ? `${current.origin}${parsed.pathname}` : raw;
  } catch { return raw; }
};

function WhatsappDeliveryHistory({ rows }: { rows: any[] }) { return <DashboardPanel className="p-6"><DashboardSectionHeader title="WhatsApp delivery history" description="Meta webhook status is tracked separately from document and recipient status." />{rows.length ? <div className="mt-5 space-y-3">{rows.map(row => <div key={row._id} className="flex flex-col gap-2 rounded-xl border border-[var(--db-border)] p-4 sm:flex-row sm:items-center sm:justify-between"><div><strong className="text-sm">{row.recipient}</strong><p className="mt-1 text-xs db-muted">From {row.sender} · {formatDateTime(row.createdAt)}</p>{row.failureMessage && <p className="mt-1 text-xs text-danger-600">{row.failureMessage}</p>}</div><DashboardStatusBadge tone={["SENT","DELIVERED","READ"].includes(row.status) ? "success" : row.status === "FAILED" ? "danger" : "warning"}>{humanize(row.status)}</DashboardStatusBadge></div>)}</div> : <div className="mt-5"><DashboardEmptyState title="No WhatsApp documents sent" description="Sent, delivered, read, and failed attempts will appear here." /></div>}</DashboardPanel>; }

function WhatsappDocumentDialog({ open, doc, documentId, connection, onClose, onSent }: any) {
  const recipientParty = doc.recipient || (["PURCHASE_ORDER", "GOODS_RECEIPT"].includes(String(doc.type || "")) ? doc.seller : doc.buyer) || {};
  const [recipient, setRecipient] = useState(String(recipientParty.phone || "")), [expiresInDays, setExpiresInDays] = useState("30"), [busy, setBusy] = useState(false), [error, setError] = useState(""), [sent, setSent] = useState(false);
  useEffect(() => { if (open) { setRecipient(String(recipientParty.phone || "")); setError(""); setSent(false); } }, [open, recipientParty.phone]);
  if (!open) return null;
  const send = async () => { if (busy) return; setBusy(true); setError(""); try { const idempotencyKey = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${documentId}`; const payload = { documentId, recipient: recipient.trim(), expiresInDays: Number(expiresInDays), channel: "WHATSAPP" }; const authorizationIntentId = doc.hasIssuerSignature ? await freshAuthorization("DOCUMENT_WHATSAPP", payload) : undefined; await postData(apiRoutes.tradeDocuments.whatsapp(documentId), { recipient: recipient.trim(), expiresInDays: Number(expiresInDays), idempotencyKey, ...(authorizationIntentId ? { authorizationIntentId } : {}) }); setSent(true); await onSent(); } catch (value: any) { setError(value?.response?.data?.message || value?.message || "The WhatsApp document could not be sent."); } finally { setBusy(false); } };
  return <div className="fixed inset-0 z-[110] grid place-items-center bg-black/60 p-4" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}><section role="dialog" aria-modal="true" aria-labelledby="whatsapp-document-title" className="max-h-[92vh] w-full max-w-xl overflow-auto rounded-2xl border border-[var(--db-border)] bg-background p-5 shadow-2xl md:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold text-success-700">WhatsApp Business</p><h2 id="whatsapp-document-title" className="mt-1 text-2xl font-bold">Send {doc.documentNumber}</h2><p className="mt-1 text-sm db-muted">Meta will send the formatted PDF and secure review button using the approved document template.</p></div><button aria-label="Close WhatsApp dialog" disabled={busy} onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-default-100"><FiX /></button></div>{!connection || connection.reconnectRequired ? <div className="mt-5"><InlineNotice tone="warning"><span>{connection?.reconnectRequired ? "Your company WhatsApp number must be reconnected." : "Connect a company WhatsApp Business number before sending."} <Link href="/dashboard/settings/whatsapp" className="font-bold underline">Open WhatsApp Connection</Link></span></InlineNotice></div> : sent ? <div className="mt-5 space-y-4"><InlineNotice tone="success">The document was accepted by Meta and added to WhatsApp delivery history.</InlineNotice><button onClick={onClose} className="min-h-11 rounded-xl bg-obaol-500 px-5 font-bold text-obaol-950">Done</button></div> : <><dl className="mt-5 rounded-xl db-inset p-4"><DashboardField label="From" value={`${connection.verifiedName || "WhatsApp Business"} · ${connection.displayPhoneNumber}`} /></dl><div className="mt-5 grid gap-4"><label className="text-sm"><span className="font-bold">Recipient WhatsApp number</span><input type="tel" value={recipient} onChange={event => setRecipient(event.target.value)} placeholder="+91 98765 43210" className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /><span className="mt-1 block text-xs db-muted">Include the international country code.</span></label><AppCombobox label="Secure-link expiry" value={expiresInDays} onChange={value => setExpiresInDays(value || "30")} options={expiryOptions} /></div>{error && <div className="mt-4"><InlineNotice tone="danger">{error}</InlineNotice></div>}<div className="mt-5 flex justify-end gap-2"><button disabled={busy} onClick={onClose} className="min-h-11 rounded-xl border border-[var(--db-border)] px-5 font-bold">Cancel</button><button disabled={busy || !recipient} onClick={send} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-success-600 px-5 font-bold text-white disabled:opacity-50"><FaWhatsapp /> {busy ? "Sending…" : "Send PDF and secure link"}</button></div></>}
  </section></div>;
}

function EmailDocumentDialog({ open, doc, documentId, onClose, onSent }: any) {
  const recipientParty = doc.recipient || (["PURCHASE_ORDER", "GOODS_RECEIPT"].includes(String(doc.type || "")) ? doc.seller : doc.buyer) || {};
  const linkedRecipient = Boolean(recipientParty.companyId || recipientParty.associateId);
  const [recipient, setRecipient] = useState(String(recipientParty.email || "")), [cc, setCc] = useState(""), [subject, setSubject] = useState(`OBAOL ${documentLabel(doc.type)} ready • ${doc.documentNumber}`), [message, setMessage] = useState(""), [expiresInDays, setExpiresInDays] = useState("30"), [busy, setBusy] = useState(false), [error, setError] = useState(""), [sent, setSent] = useState(false);
  useEffect(() => { if (open) { setRecipient(String(recipientParty.email || "")); setError(""); setSent(false); } }, [open, recipientParty.email]);
  if (!open) return null;
  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const idempotencyKey = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${documentId}`;
      const recipients = cc.split(",").map(value => value.trim()).filter(Boolean);
      const payload = { documentId, recipient: recipient.trim(), cc: recipients, subject: subject.trim(), message: message.trim(), expiresInDays: Number(expiresInDays), channel: "EMAIL" };
      const authorizationIntentId = doc.hasIssuerSignature ? await freshAuthorization("DOCUMENT_EMAIL", payload) : undefined;
      const response = await postData(apiRoutes.tradeDocuments.email(documentId), { ...payload, idempotencyKey, ...(authorizationIntentId ? { authorizationIntentId } : {}) });
      if (response.data.data?.status !== "SENT") throw new Error("Email delivery could not be confirmed. Check the delivery history.");
      setSent(true);
    } catch (value: any) {
      setError(value?.response?.data?.message || value?.message || "The document email could not be sent.");
    } finally {
      await onSent().catch(() => undefined);
      setBusy(false);
    }
  };

  const inputClass = "mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3";
  return (
    <div className="fixed inset-0 z-[110] grid place-items-center bg-black/60 p-4" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="email-document-title" className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-2xl border border-[var(--db-border)] bg-background p-5 shadow-2xl md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="email-document-title" className="text-2xl font-bold">Email {doc.documentNumber}</h2>
            <p className="mt-1 text-sm db-muted">OBAOL sends the PDF on your company’s behalf and identifies you and the issuing company. {linkedRecipient && "The email also includes a secure review link."}</p>
          </div>
          <button aria-label="Close email dialog" disabled={busy} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-default-100"><FiX /></button>
        </div>
        {sent ? (
          <div className="mt-5 space-y-4">
            <InlineNotice tone="success">The email was accepted for delivery. You can find it in the delivery history.</InlineNotice>
            <button onClick={onClose} className="min-h-11 rounded-xl bg-obaol-500 px-5 font-bold text-obaol-950">Done</button>
          </div>
        ) : (
          <form onSubmit={send} className="mt-5">
            <dl className="rounded-xl db-inset p-4"><DashboardField label="From" value="OBAOL Trade Desk" /></dl>
            <fieldset disabled={busy} className="mt-5 grid gap-4">
              <label className="text-sm font-bold">To<input required type="email" value={recipient} onChange={event => setRecipient(event.target.value)} className={`${inputClass} font-normal`} /></label>
              <label className="text-sm font-bold">CC <span className="font-normal db-muted">(optional, comma-separated)</span><input value={cc} onChange={event => setCc(event.target.value)} className={`${inputClass} font-normal`} /></label>
              <label className="text-sm font-bold">Subject<input required maxLength={200} value={subject} onChange={event => setSubject(event.target.value)} className={`${inputClass} font-normal`} /></label>
              <label className="text-sm font-bold">Message <span className="font-normal db-muted">(optional)</span><textarea rows={3} maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--db-border)] bg-transparent p-3 font-normal" /></label>
              {linkedRecipient && <AppCombobox label="Secure-link expiry" value={expiresInDays} onChange={value => setExpiresInDays(value || "30")} options={expiryOptions} />}
            </fieldset>
            {error && <div className="mt-4"><InlineNotice tone="danger">{error}</InlineNotice></div>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={onClose} className="min-h-11 rounded-xl border border-[var(--db-border)] px-5 font-bold">Cancel</button>
              <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-obaol-500 px-5 font-bold text-obaol-950 disabled:opacity-50"><FiMail /> {busy ? "Sending…" : "Send email"}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function ShareDialog({ open, doc, documentId, onClose, refresh }: any) {
  const recipient = doc.recipient || (["PURCHASE_ORDER", "GOODS_RECEIPT"].includes(String(doc.type || "")) ? doc.seller : doc.buyer) || {};
  const [expiresInDays, setExpiresInDays] = useState("30"), [sendEmail, setSendEmail] = useState(Boolean(recipient.email)), [recipientEmail, setRecipientEmail] = useState(String(recipient.email || "")), [message, setMessage] = useState(""), [busy, setBusy] = useState<"invite" | "revoke" | null>(null), [error, setError] = useState(""), [result, setResult] = useState<any>(null), [copied, setCopied] = useState(false);
  const lock = useRef(false), previousFocus = useRef<HTMLElement | null>(null);
  const active = Boolean(doc.inviteExpiresAt && new Date(doc.inviteExpiresAt).getTime() > Date.now() && !doc.inviteRevokedAt);
  useEffect(() => { if (!open) return; previousFocus.current = document.activeElement as HTMLElement; setError(""); setCopied(false); const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !lock.current) onClose(); }; window.addEventListener("keydown", escape); return () => { window.removeEventListener("keydown", escape); previousFocus.current?.focus(); }; }, [open, onClose]);
  useEffect(() => { setRecipientEmail(String(recipient.email || "")); setSendEmail(Boolean(recipient.email)); }, [recipient.email]);
  if (!open) return null;
  const generate = async () => { if (lock.current) return; lock.current = true; setBusy("invite"); setError(""); setCopied(false); try { const idempotencyKey = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${documentId}`; const payload = { documentId, recipient: sendEmail ? recipientEmail : undefined, message, expiresInDays: Number(expiresInDays), channel: sendEmail ? "EMAIL" : "LINK" }; const authorizationIntentId = doc.hasIssuerSignature ? await freshAuthorization("DOCUMENT_INVITE", payload) : undefined; const response = await postData(`${apiRoutes.tradeDocuments.getOne(documentId)}/invite`, { expiresInDays: Number(expiresInDays), sendEmail, recipientEmail: sendEmail ? recipientEmail : undefined, message, idempotencyKey, ...(authorizationIntentId ? { authorizationIntentId } : {}) }); setResult({ ...response.data, inviteUrl: safeInvitationUrl(response.data.inviteUrl) }); await refresh(); } catch (value: any) { setError(value?.response?.data?.message || value?.message || "The secure invitation could not be created."); } finally { lock.current = false; setBusy(null); } };
  const revoke = async () => { if (lock.current) return; lock.current = true; setBusy("revoke"); setError(""); try { await postData(`${apiRoutes.tradeDocuments.getOne(documentId)}/revoke-invite`, {}); setResult(null); await refresh(); } catch (value: any) { setError(value?.response?.data?.message || "The invitation could not be revoked."); } finally { lock.current = false; setBusy(null); } };
  const copy = async () => { try { await navigator.clipboard.writeText(result?.inviteUrl || ""); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setError("Your browser blocked clipboard access. Open the link and copy it from the address bar."); } };
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4" role="presentation" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}><section role="dialog" aria-modal="true" aria-labelledby="share-dialog-title" className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-2xl border border-[var(--db-border)] bg-background p-5 shadow-2xl md:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-obaol-700">{documentLabel(doc.type)}</p><h2 id="share-dialog-title" className="mt-1 text-2xl font-bold">Share {doc.documentNumber}</h2><p className="mt-1 text-sm db-muted">Create a revocable link for {recipient.name || "the document recipient"}. The recipient must sign in to the linked OBAOL company.</p></div><button aria-label="Close share dialog" disabled={Boolean(busy)} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-default-100 disabled:opacity-50"><FiX /></button></div>
    <dl className="mt-5 grid gap-3 rounded-2xl db-inset p-4 sm:grid-cols-2"><DashboardField label="Recipient" value={recipient.name || "Not specified"} /><DashboardField label="Contact" value={recipient.contactName || recipient.email || "Not specified"} /><DashboardField label="Current state" value={doc.inviteRevokedAt ? "Revoked" : active ? "Active" : doc.inviteExpiresAt ? "Expired" : "Not shared"} /><DashboardField label="Current expiry" value={formatDateTime(doc.inviteExpiresAt)} /></dl>
    {error && <div className="mt-4"><InlineNotice tone="danger">{error}</InlineNotice></div>}
    {result?.inviteUrl ? <div className="mt-5 min-w-0 space-y-4"><InlineNotice tone={result.emailDelivery === "failed" ? "warning" : "success"}>{result.emailDelivery === "sent" ? "Secure link created and emailed to the recipient." : result.emailWarning || "Secure link created. Copy it and send it to the recipient."}</InlineNotice><div className="min-w-0 rounded-2xl border border-[var(--db-border)] p-4"><p className="notranslate max-w-full break-all text-sm text-obaol-700" translate="no">{result.inviteUrl}</p><div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap"><button onClick={copy} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-4 text-sm font-bold text-obaol-950"><FiCopy /> {copied ? "Copied" : "Copy link"}</button><a href={result.inviteUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold"><FiExternalLink /> Open recipient preview</a></div></div><p className="text-xs db-muted">Expires {formatDateTime(result.expiresAt)}. Closing this dialog removes the raw link from this screen; replace it later if another copy is needed.</p></div> : <div className="mt-5 space-y-4"><AppCombobox label="Link expiry" value={expiresInDays} onChange={value => setExpiresInDays(value || "30")} options={expiryOptions} /><label className="flex items-center gap-3 rounded-xl border border-[var(--db-border)] p-3 text-sm font-bold"><input type="checkbox" checked={sendEmail} onChange={event => setSendEmail(event.target.checked)} className="h-4 w-4" /><FiMail /> Email the secure link via OBAOL</label>{sendEmail && <label className="block text-sm"><span className="font-bold">Recipient email</span><input type="email" value={recipientEmail} onChange={event => setRecipientEmail(event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-[var(--db-border)] bg-transparent px-3" /></label>}<label className="block text-sm"><span className="font-bold">Message <span className="font-normal db-muted">(optional)</span></span><textarea rows={3} maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--db-border)] bg-transparent p-3" placeholder="Add a short note for the recipient" /></label><div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap"><button disabled={Boolean(busy)} onClick={generate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-obaol-500 px-5 text-sm font-bold text-obaol-950 disabled:opacity-60"><FiLink /> {busy === "invite" ? sendEmail ? "Generating and sending…" : "Generating link…" : active ? "Replace secure link" : "Generate secure link"}</button>{active && <button disabled={Boolean(busy)} onClick={revoke} className="min-h-11 rounded-xl border border-danger-500 px-4 text-sm font-bold text-danger-600 disabled:opacity-60">{busy === "revoke" ? "Revoking…" : "Revoke current link"}</button>}</div></div>}
  </section></div>;
}
