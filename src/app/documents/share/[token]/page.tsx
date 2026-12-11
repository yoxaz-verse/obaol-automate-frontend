"use client";

import React, { useContext, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiCheckCircle, FiDownload, FiShield } from "react-icons/fi";
import { getData, postData } from "@/core/api/apiHandler";
import instance from "@/core/api/axiosInstance";
import { apiRoutes } from "@/core/api/apiRoutes";
import AuthContext from "@/context/AuthContext";

export default function SharedDocumentPage() {
  const params = useParams(), router = useRouter(), token = String(params.token || ""), api = apiRoutes.commercialDocuments, client = useQueryClient();
  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);
  const [message, setMessage] = useState(""), [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      const returnTo = `/documents/share/${token}`;
      router.replace(`/auth?view=signin&returnTo=${encodeURIComponent(returnTo)}`);
    }
  }, [authLoading, isAuthenticated, router, token]);
  const query = useQuery({ queryKey: ["shared-commercial-document", token], queryFn: async () => (await getData(api.share(token))).data.data, enabled: Boolean(token && isAuthenticated), retry: false });
  const rendered = useQuery({ queryKey: ["shared-commercial-document-render", token], queryFn: async () => (await instance.get(`${api.share(token)}/render`, { responseType: "text" })).data, enabled: Boolean(token && query.data), retry: false });

  async function decide(decision: "ACCEPTED" | "REJECTED") { setBusy(decision); setMessage(""); try { await postData(`${api.share(token)}/decision`, { decision }); setMessage(`Quotation ${decision === "ACCEPTED" ? "accepted" : "rejected"}.`); await client.invalidateQueries({ queryKey: ["shared-commercial-document", token] }); } catch (e: any) { setMessage(e?.response?.data?.message || "Your decision could not be recorded."); } finally { setBusy(null); } }
  async function download() { setBusy("download"); setMessage(""); try { const response = await instance.get(`${api.share(token)}/pdf`, { responseType: "blob" }); const url = URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.download = `${query.data?.documentNumber || query.data?.number || "document"}.pdf`; link.click(); URL.revokeObjectURL(url); } catch (e: any) { setMessage(e?.response?.data?.message || "Could not download PDF."); } finally { setBusy(null); } }
  const doc = query.data;

  return <main className="min-h-screen overflow-x-hidden bg-slate-50 p-3 text-brand-abyssal sm:p-5 md:p-8">
    <header className="no-print mx-auto mb-5 flex max-w-[960px] min-w-0 flex-col gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-amber-700">OBAOL secure document</p><h1 className="notranslate mt-1 break-words text-lg font-bold" translate="no">{doc?.documentNumber || doc?.number || "Document invitation"}</h1></div>
      <button disabled={Boolean(busy) || !doc} onClick={download} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 font-semibold disabled:opacity-50"><FiDownload />{busy === "download" ? "Downloading…" : "Download PDF"}</button>
    </header>
    {authLoading || !isAuthenticated || query.isLoading ? <p className="text-center">Checking your OBAOL access…</p> : query.isError ? <p className="mx-auto max-w-xl rounded-2xl border bg-white p-8 text-center">This document is unavailable or is not assigned to your OBAOL company.</p> : <>
      {rendered.isLoading ? <p className="text-center">Rendering document…</p> : rendered.isError ? <p className="text-center">The formatted preview is temporarily unavailable.</p> : <iframe title={`${doc?.number || "Document"} preview`} srcDoc={String(rendered.data || "")} className="mx-auto h-[1120px] w-full max-w-[960px] rounded-2xl border bg-white shadow-sm" sandbox="allow-same-origin" />}
      {doc?.type === "QUOTATION" && doc?.status === "SENT" && <section className="no-print mx-auto mt-5 max-w-[960px] rounded-2xl border bg-white p-5 shadow-sm md:p-6">
        <div className="flex min-w-0 items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800"><FiShield /></span><div className="min-w-0"><h2 className="text-xl font-bold">Respond to quotation</h2><p className="mt-1 text-sm text-slate-600">Your logged-in OBAOL company access authorizes this response.</p></div></div>
        <div className="mt-5"><p className="flex items-center gap-2 text-sm font-semibold text-green-700"><FiCheckCircle /> OBAOL account verified</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><button disabled={Boolean(busy)} onClick={() => decide("ACCEPTED")} className="min-h-11 rounded-xl bg-green-700 px-5 font-bold text-white disabled:opacity-60">{busy === "ACCEPTED" ? "Accepting…" : "Accept quotation"}</button><button disabled={Boolean(busy)} onClick={() => decide("REJECTED")} className="min-h-11 rounded-xl border border-red-500 px-5 font-bold text-red-700 disabled:opacity-60">{busy === "REJECTED" ? "Rejecting…" : "Reject quotation"}</button></div></div>
        {message && <p role="status" aria-live="polite" className="mt-4 break-words rounded-xl bg-slate-100 p-3 text-sm">{message}</p>}
      </section>}
      {doc?.status === "ACCEPTED" && <p className="no-print mx-auto mt-5 max-w-[960px] rounded-2xl border border-green-200 bg-green-50 p-5 text-center font-semibold text-green-800">Quotation accepted. The sender can now continue with the configured trade action.</p>}
      {doc?.status === "REJECTED" && <p className="no-print mx-auto mt-5 max-w-[960px] rounded-2xl border border-red-200 bg-red-50 p-5 text-center font-semibold text-red-800">Quotation rejected.</p>}
    </>}
    <style jsx global>{`@media print { .no-print { display: none !important; } body { background: white !important; } .commercial-sheet { max-width: none !important; } @page { size: A4; margin: 16mm; } }`}</style>
  </main>;
}
