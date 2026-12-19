import { FiClock, FiEdit3, FiLock, FiShield, FiTrash2 } from "react-icons/fi";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardPage, DashboardPanel, DashboardSectionHeader } from "@/components/dashboard/DashboardUI";

const cycleRows = [
  ["Never published", "Seller may edit every field and delete the draft.", "Administrator has full access."],
  ["First hour after going live", "Seller may edit only the base rate. Status changes do not restart the cycle.", "Administrator may override any field."],
  ["Hour 1 through hour 24", "Price and all listing fields are locked. Live status remains available.", "Administrator may override any field."],
  ["After hour 24", "No edit window opens automatically. A new window starts only after an offline-to-live transition.", "Administrator may override any field."],
];

export default function ListingRulebookPage() {
  return (
    <DashboardPage className="py-3 sm:py-5">
      <PageHeader title="Listing Rulebook" description="The fixed role and timing rules enforced for seller trade listings." />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          [FiClock, "24-hour cycle", "Each eligible publication begins one cycle."],
          [FiEdit3, "1-hour price window", "Only the stored base rate is seller-editable."],
          [FiLock, "No toggle reset", "Live and non-live changes never reset an active cycle."],
          [FiTrash2, "Published deletion lock", "Only administrators can delete a listing after publication."],
        ].map(([Icon, title, description]) => {
          const RuleIcon = Icon as typeof FiClock;
          return (
            <DashboardPanel key={String(title)} className="p-5">
              <RuleIcon className="text-obaol-600" size={22} />
              <h2 className="mt-4 font-semibold text-foreground">{String(title)}</h2>
              <p className="mt-2 text-sm leading-6 db-muted">{String(description)}</p>
            </DashboardPanel>
          );
        })}
      </div>

      <DashboardPanel className="mt-5 overflow-hidden">
        <div className="flex items-start gap-4 border-b db-border-subtle px-5 py-5 sm:px-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-obaol-500/20 bg-obaol-500/10 text-obaol-700 dark:text-obaol-300">
            <FiShield size={21} />
          </div>
          <DashboardSectionHeader title="Seller and administrator permissions" description="These values are read-only and enforced by the backend." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b db-border-subtle bg-default-100/60 text-xs uppercase tracking-wider text-default-500">
              <tr><th className="px-6 py-4">Listing state</th><th className="px-6 py-4">Seller</th><th className="px-6 py-4">Administrator</th></tr>
            </thead>
            <tbody className="divide-y db-divide-subtle">
              {cycleRows.map(([state, seller, admin]) => (
                <tr key={state}><td className="px-6 py-5 font-semibold text-foreground">{state}</td><td className="px-6 py-5 leading-6 db-muted">{seller}</td><td className="px-6 py-5 leading-6 db-muted">{admin}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashboardPanel>

      <DashboardPanel className="mt-5 p-5 sm:p-6">
        <h2 className="font-semibold text-foreground">Administrator overrides and audit</h2>
        <p className="mt-2 text-sm leading-6 db-muted">Administrator edits and deletions bypass seller locks and create an audit entry with the actor, action, timestamp, and before/after data.</p>
      </DashboardPanel>
    </DashboardPage>
  );
}
