"use client";

import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiBookmark } from "react-icons/fi";
import { getData, postData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import { DocumentationButton } from "./DocumentationUI";

type TermField = "paymentTerms" | "deliveryTerms" | "termsAndConditions";
type TermOptions = { saved: string[]; recent: string[] };

type Props = {
  field: TermField;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  companyId?: string;
  userId?: string;
};

export function ReusableTermField({ field, label, value, onChange, placeholder, companyId, userId }: Props) {
  const id = useId();
  const pickerId = `${id}-picker`;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const client = useQueryClient();
  const queryKey = ["reusable-document-terms", userId, companyId, field];
  const termQuery = useQuery<TermOptions>({
    queryKey,
    enabled: Boolean(userId && companyId && open),
    retry: false,
    queryFn: async () => (await getData(apiRoutes.tradeDocuments.reusableTerms, { companyId, field }, { cacheMode: "bypass" })).data.data,
  });
  const saveTerm = useMutation({
    mutationFn: (text: string) => postData(apiRoutes.tradeDocuments.reusableTerms, { companyId, field, text }),
    onSuccess: (_response, text) => {
      client.setQueryData<TermOptions>(queryKey, previous => previous && ({
        saved: [text, ...previous.saved.filter(term => term !== text)].slice(0, 100),
        recent: previous.recent.filter(term => term !== text),
      }));
      void client.invalidateQueries({ queryKey });
      setAnnouncement("Saved for your company.");
    },
  });
  const saved = termQuery.data?.saved ?? [];
  const recent = termQuery.data?.recent ?? [];
  const currentText = value.trim();
  const searchTerm = search.trim().toLowerCase();
  const groups = [
    { label: "Saved terms", terms: saved },
    { label: "Recent terms", terms: recent },
  ].map(group => ({ ...group, terms: group.terms.filter(text => text.toLowerCase().includes(searchTerm)) }));

  function insertTerm(text: string) {
    onChange(currentText ? `${value.trimEnd()}\n\n${text}` : text);
    setAnnouncement("Term inserted. You can edit it below.");
  }

  return <div className="min-w-0">
    <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <label htmlFor={id} className="text-sm font-bold">{label} <span className="text-xs font-normal db-muted">Optional</span></label>
      {userId && companyId && <DocumentationButton type="button" size="sm" aria-expanded={open} aria-controls={pickerId} onClick={() => setOpen(!open)}>
        <FiBookmark aria-hidden="true" /> Reuse terms
      </DocumentationButton>}
    </div>
    <div id={pickerId} hidden={!open} className="mb-2 rounded-xl border border-[var(--db-border-subtle)] p-2">
      {termQuery.isLoading && <p role="status" className="text-xs db-muted">Loading terms…</p>}
      {termQuery.isError && <p role="alert" className="text-xs">Terms could not be loaded. <button type="button" className="font-bold underline" onClick={() => void termQuery.refetch()}>Try again</button></p>}
      {termQuery.data && (saved.length || recent.length ? <>
        <input type="search" aria-label={`Search reusable ${label.toLowerCase()}`} placeholder="Search saved and recent terms" value={search} onChange={event => { event.stopPropagation(); setSearch(event.target.value); }} onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} className="doc-field px-3" />
        <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
          {groups.filter(group => group.terms.length > 0).map(group => <div key={group.label}>
            <p className="px-2 text-xs font-bold db-muted">{group.label}</p>
            <ul className="space-y-1">
              {group.terms.map(text => <li key={text}>
                <button type="button" onClick={() => insertTerm(text)} disabled={currentText.split("\n\n").includes(text) || currentText === text} className="w-full whitespace-pre-wrap break-words rounded-lg px-2 py-1.5 text-left text-sm hover:bg-obaol-500/10 focus-visible:outline-obaol-500 disabled:opacity-60">{text}</button>
              </li>)}
            </ul>
          </div>)}
          {groups.every(group => !group.terms.length) && <p className="text-xs db-muted">No matching terms.</p>}
        </div>
      </> : <p className="text-xs db-muted">No reusable terms yet.</p>)}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <DocumentationButton
          size="sm"
          disabled={!currentText || currentText.length > 8000 || saved.includes(currentText) || saveTerm.isPending}
          onClick={() => { setAnnouncement(""); saveTerm.mutate(currentText); }}
        >
          {saveTerm.isPending ? "Saving…" : "Save current text"}
        </DocumentationButton>
        {currentText.length > 8000 && <p className="text-xs db-muted">Save up to 8,000 characters as a reusable term.</p>}
      </div>
      {saveTerm.isError && <p role="alert" className="mt-1 text-xs text-danger">Term could not be saved. Try again.</p>}
    </div>
    <textarea id={id} rows={3} value={value} onChange={event => { setAnnouncement(""); onChange(event.target.value); }} placeholder={placeholder} className="doc-field px-3 py-2" />
    <p role="status" className={announcement ? "mt-1 text-xs db-muted" : "sr-only"}>{announcement}</p>
  </div>;
}
