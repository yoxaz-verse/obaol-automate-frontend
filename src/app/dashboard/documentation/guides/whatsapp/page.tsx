import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiAlertTriangle, FiArrowLeft, FiCheck, FiCheckCircle, FiRefreshCw, FiShield, FiTrash2 } from "react-icons/fi";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardPage, DashboardPanel, DashboardSectionHeader, DashboardStatusBadge } from "@/components/dashboard/DashboardUI";

const steps = [
  ["Select the company", "Choose an approved associate company from the settings page. A sender is managed separately for each company."],
  ["Open Meta signup", "Select Connect WhatsApp Business and sign in with a Meta account that can manage the company’s WhatsApp Business Account."],
  ["Choose the sender", "Select the correct business account and eligible phone number in Meta Embedded Signup, then finish the authorization."],
  ["Confirm the result", "Return to OBAOL and check that the verified name, display number, and Connected status appear."],
];

const troubleshooting = [
  ["Meta popup does not open", "Allow popups for OBAOL, disable strict popup blocking for this attempt, and select Connect again."],
  ["Signup was cancelled", "Start Connect or Reconnect again and complete every Meta step. A partial signup is not saved."],
  ["Number is unavailable", "Confirm the Meta account has access to the correct business and that the number is eligible for WhatsApp Business Platform."],
  ["Test fails", "Use Reconnect when authorization has expired or Meta access changed. Escalate repeated failures with the company name and time of the attempt."],
  ["Template delivery fails", "Confirm the recipient has consented and that the selected template is approved by Meta with the expected variables."],
  ["Webhook or central sender is unhealthy", "Record the health card status and latest failure time, then contact the platform operator. Administrators do not configure these server settings."],
];

function NumberedStep({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return <li className="flex gap-4 rounded-2xl border border-[var(--db-border)] p-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-obaol-500 font-bold text-obaol-950">{number}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 db-muted">{children}</p></div></li>;
}

function InterfacePreview() {
  return <figure className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-page)] p-4" aria-labelledby="sender-preview-caption">
    <div className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-panel)] p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider db-muted">Company WhatsApp Business sender</p><div className="mt-3 flex flex-wrap items-center gap-2"><FiCheckCircle className="text-success-600" /><strong>+00 00000 00000</strong><DashboardStatusBadge tone="success">Connected</DashboardStatusBadge></div><p className="mt-2 text-xs db-muted">Example Business · Last successful use: recently</p></div><div className="flex flex-wrap gap-2"><span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--db-border)] px-3 text-xs font-bold"><FiCheckCircle /> Test</span><span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--db-border)] px-3 text-xs font-bold"><FiRefreshCw /> Reconnect</span><span className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-danger-500 px-3 text-xs font-bold text-danger-600"><FiTrash2 /> Disconnect</span></div></div>
    </div>
    <figcaption id="sender-preview-caption" className="mt-3 text-xs leading-5 db-muted">Sanitized interface preview: use Test to validate the saved number, Reconnect to renew Meta authorization, and Disconnect only to remove the sender connection.</figcaption>
  </figure>;
}

export default function WhatsappSetupGuidePage() {
  return <DashboardPage className="py-3 sm:py-5">
    <PageHeader eyebrow="Administrator guide" title="WhatsApp Business setup and operations" description="Connect a company sender, validate it, recover authorization, manage consent, and understand delivery health." breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Documentation", href: "/dashboard/documentation" }, { label: "WhatsApp guide" }]} actions={<Link href="/dashboard/settings/whatsapp" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-success-500 px-4 text-sm font-bold text-white"><FaWhatsapp /> Open WhatsApp settings</Link>} />

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Before you connect" description="Have these items ready before opening Meta Embedded Signup." /><ul className="mt-5 grid gap-3 md:grid-cols-2">{["OBAOL administrator access", "An approved associate company", "A Meta account with business access", "A verified or verification-ready Meta business", "An eligible phone number", "Meta-approved templates for outbound notifications"].map(item => <li key={item} className="flex gap-2 rounded-xl border border-[var(--db-border)] p-3 text-sm"><FiCheck className="mt-0.5 shrink-0 text-success-600" />{item}</li>)}</ul><p className="mt-4 text-xs leading-5 db-muted">OBAOL uses Meta Embedded Signup. Do not paste access tokens or app secrets into the settings page.</p></DashboardPanel>

        <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Connect the company sender" description="One verified number is shared by authorized users of the selected company." /><ol className="mt-5 space-y-3">{steps.map(([title, body], index) => <NumberedStep key={title} number={index + 1} title={title}>{body}</NumberedStep>)}</ol><div className="mt-5"><InterfacePreview /></div></DashboardPanel>

        <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Choose the correct action" description="The three sender controls have different effects." /><div className="mt-5 grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-[var(--db-border)] p-4"><FiCheckCircle className="text-success-600" /><h3 className="mt-3 font-bold">Test</h3><p className="mt-2 text-sm leading-6 db-muted">Asks Meta to validate and refresh the saved number. It does not send a sample WhatsApp message.</p></div><div className="rounded-2xl border border-[var(--db-border)] p-4"><FiRefreshCw className="text-warning-600" /><h3 className="mt-3 font-bold">Reconnect</h3><p className="mt-2 text-sm leading-6 db-muted">Run Meta Embedded Signup again when authorization expires, permissions change, or the page says reconnect is required.</p></div><div className="rounded-2xl border border-danger-500/40 p-4"><FiTrash2 className="text-danger-600" /><h3 className="mt-3 font-bold">Disconnect</h3><p className="mt-2 text-sm leading-6 db-muted">Removes the saved connection after confirmation. Existing delivery history remains available.</p></div></div></DashboardPanel>

        <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Consent, templates, and deliveries" description="A connected sender is only one part of successful notification delivery." /><div className="mt-5 space-y-4"><div className="rounded-2xl border border-[var(--db-border)] p-4"><h3 className="font-bold">1. Recipient consent</h3><p className="mt-2 text-sm leading-6 db-muted">The recipient must provide and verify the number used for notifications. Administrators can review or suspend access but cannot grant consent on the recipient’s behalf.</p></div><div className="rounded-2xl border border-[var(--db-border)] p-4"><h3 className="font-bold">2. Approved templates</h3><p className="mt-2 text-sm leading-6 db-muted">Outside Meta’s customer-service window, OBAOL can initiate only messages that use an approved template with the expected variables.</p></div><div className="rounded-2xl border border-[var(--db-border)] p-4"><h3 className="font-bold">3. Delivery monitoring</h3><p className="mt-2 text-sm leading-6 db-muted">Check Recent notification deliveries for status and error details. Retry only when the interface offers a retry for an eligible terminal failure; repeated failures need investigation first.</p></div></div></DashboardPanel>

        <DashboardPanel className="p-5 md:p-6"><DashboardSectionHeader title="Troubleshooting" description="Start with the symptom that matches what you see." /><div className="mt-5 divide-y divide-[var(--db-border)]">{troubleshooting.map(([title, body]) => <details key={title} className="group py-4 first:pt-0 last:pb-0"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold"><span className="flex items-center gap-2"><FiAlertTriangle className="text-warning-600" />{title}</span><span aria-hidden="true" className="text-xl transition group-open:rotate-45">+</span></summary><p className="mt-3 pl-7 text-sm leading-6 db-muted">{body}</p></details>)}</div></DashboardPanel>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-4 xl:self-start">
        <DashboardPanel className="p-5"><DashboardSectionHeader title="Healthy setup" /><ul className="mt-4 space-y-3 text-sm">{["Central sender: Configured", "Webhook: Configured", "Company sender: Connected", "Test: Confirmed by Meta", "Consent: Enabled for the recipient"].map(item => <li key={item} className="flex gap-2"><FiCheckCircle className="mt-0.5 shrink-0 text-success-600" />{item}</li>)}</ul></DashboardPanel>
        <DashboardPanel className="p-5"><FiShield className="text-obaol-700" /><h2 className="mt-3 font-bold">When to escalate</h2><p className="mt-2 text-sm leading-6 db-muted">Contact the platform operator for central sender, webhook, or repeated Meta validation failures. Include the company name, the visible status or error, and the time of the last attempt. Never send tokens or secrets.</p></DashboardPanel>
        <Link href="/dashboard/settings/whatsapp" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--db-border)] px-4 text-sm font-bold hover:border-obaol-500"><FiArrowLeft /> Return to WhatsApp settings</Link>
      </aside>
    </div>
  </DashboardPage>;
}
