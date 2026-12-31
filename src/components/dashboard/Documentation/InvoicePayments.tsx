"use client";

import { useRef, useState, type FormEvent } from "react";
import { DashboardPanel, DashboardSectionHeader, DashboardStatusBadge } from "@/components/dashboard/DashboardUI";
import { DocumentationButton, InlineNotice, formatDate, humanize } from "./DocumentationUI";
import { formatDocumentMoney } from "./documentMoney";

type PaymentEntry = { _id?: string; amount: number; paidAt: string; reference?: string };
type PaymentRequest = { amount: number; paidAt?: string; reference: string; requestId: string };

type Props = {
  invoice: {
    currency?: string;
    amountPaid?: number;
    balanceDue?: number;
    paymentStatus?: string;
    payments?: PaymentEntry[];
  };
  canRecord: boolean;
  onRecord: (payment: PaymentRequest) => Promise<void>;
};

export function InvoicePayments({ invoice, canRecord, onRecord }: Props) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [paidAt, setPaidAt] = useState("");
  const [reference, setReference] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const request = useRef<{ key: string; id: string } | null>(null);
  const { amountPaid = 0, balanceDue = 0, paymentStatus = "UNPAID", payments = [], currency = "INR" } = invoice;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || value > balanceDue) {
      setError("Enter an amount greater than zero and within the balance due.");
      return;
    }
    const key = JSON.stringify([value, paidAt, reference.trim()]);
    if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
    setPending(true);
    setError("");
    try {
      await onRecord({ amount: value, paidAt: paidAt || undefined, reference: reference.trim(), requestId: request.current.id });
      setOpen(false);
      setAmount("");
      setPaidAt("");
      setReference("");
      request.current = null;
      setNotice("Payment recorded.");
    } catch (cause) {
      setError((cause as { response?: { data?: { message?: string } } }).response?.data?.message || "Payment could not be recorded. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <DashboardPanel className="space-y-3 p-4">
    <DashboardSectionHeader title="Payments" action={
      <DashboardStatusBadge tone={paymentStatus === "PAID" ? "success" : paymentStatus === "OVERDUE" ? "warning" : "neutral"}>{humanize(paymentStatus)}</DashboardStatusBadge>
    } />
    <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      <div><dt className="db-muted">Amount paid</dt><dd className="font-semibold">{formatDocumentMoney(amountPaid, currency)}</dd></div>
      <div><dt className="db-muted">Balance due</dt><dd className="font-semibold">{formatDocumentMoney(balanceDue, currency)}</dd></div>
    </dl>
    {notice && <p role="status" className="text-sm">{notice}</p>}
    {canRecord && balanceDue > 0 && (open ? <form onSubmit={submit} className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="text-sm font-semibold">Amount ({currency})<input autoFocus type="number" min="0.01" max={balanceDue} step="0.01" required value={amount} onChange={event => setAmount(event.target.value)} className="doc-field mt-1 px-3" /></label>
        <label className="text-sm font-semibold">Payment date<input type="date" value={paidAt} onChange={event => setPaidAt(event.target.value)} className="doc-field mt-1 px-3" /></label>
        <label className="text-sm font-semibold">Reference (optional)<input value={reference} maxLength={250} onChange={event => setReference(event.target.value)} className="doc-field mt-1 px-3" /></label>
      </div>
      {error && <InlineNotice tone="danger">{error}</InlineNotice>}
      <div className="flex flex-wrap gap-2">
        <DocumentationButton size="sm" type="submit" variant="primary" className="app-button--primary" disabled={pending}>{pending ? "Recording…" : "Save payment"}</DocumentationButton>
        <DocumentationButton size="sm" disabled={pending} onClick={() => { setOpen(false); setError(""); }}>Cancel</DocumentationButton>
      </div>
    </form> : <DocumentationButton size="sm" onClick={() => { setOpen(true); setNotice(""); }}>Record payment</DocumentationButton>)}
    {payments.length > 0 && <details>
      <summary className="cursor-pointer text-sm font-semibold">Payment history ({payments.length})</summary>
      <ul className="mt-2 divide-y divide-[var(--db-border-subtle)] text-sm">
        {payments.map((payment, index) => <li key={payment._id || index} className="flex flex-wrap items-center gap-x-3 py-2">
          <strong>{formatDocumentMoney(payment.amount, currency)}</strong><span className="db-muted">{formatDate(payment.paidAt)}</span>
          {payment.reference && <span className="break-all">{payment.reference}</span>}
        </li>)}
      </ul>
    </details>}
  </DashboardPanel>;
}
