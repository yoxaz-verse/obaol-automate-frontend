"use client";

import { useContext } from "react";
import Link from "next/link";
import { FiArrowRight, FiBell, FiBookOpen, FiBriefcase, FiChevronDown, FiCommand, FiDatabase, FiEdit3, FiLock, FiMail, FiSettings, FiUser } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardPage, DashboardPanel, DashboardSectionHeader } from "@/components/dashboard/DashboardUI";
import AuthContext from "@/context/AuthContext";
import { featureFlags } from "@/config/featureFlags";
import DesktopUpdateSettings from "@/components/desktop/DesktopUpdateSettings";

const settingsLinks = [
  {
    title: "Profile",
    description: "Manage your personal account details and verification.",
    href: "/dashboard/profile",
    icon: FiUser,
    associateOnly: false,
  },
  {
    title: "Password & Security",
    description: "Change your password, manage passkeys, and review signed-in devices.",
    href: "/dashboard/security",
    icon: FiLock,
    associateOnly: false,
  },
  {
    title: "My Company",
    description: "Review your company profile and update what your company provides, what it is seeking, priorities, verification, and service details.",
    href: "/dashboard/company",
    icon: FiBriefcase,
    associateOnly: true,
  },
  {
    title: "Signature Management",
    description: "Register personal or company signatures and protect every change with fresh verification.",
    href: "/dashboard/settings/signature-management",
    icon: FiEdit3,
    associateOnly: false,
  },
  {
    title: "Notifications",
    description: "View workspace alerts, updates, and activity that may need your attention.",
    href: "/dashboard/notifications",
    icon: FiBell,
    associateOnly: false,
  },
  {
    title: "Document email",
    description: "See how OBAOL sends issued documents on your company’s behalf.",
    href: "/dashboard/settings/mail",
    icon: FiMail,
    associateOnly: true,
  },
  {
    title: "WhatsApp Connection",
    description: "Connect your company WhatsApp Business number to send document PDFs and tracked invitations.",
    href: "/dashboard/settings/whatsapp",
    icon: FaWhatsapp,
    associateOnly: false,
    adminOnly: true,
  },
  {
    title: "Listing Rulebook",
    description: "Review the fixed seller listing cycle, edit permissions, deletion rules, and administrator overrides.",
    href: "/dashboard/settings/listing-rulebook",
    icon: FiBookOpen,
    associateOnly: false,
    adminOnly: true,
  },
  {
    title: "AWS S3 Storage",
    description: "Review private bucket setup and verify upload, read, and delete access without exposing credentials.",
    href: "/dashboard/settings/storage",
    icon: FiDatabase,
    associateOnly: false,
    adminOnly: true,
  },
  {
    title: "Keyboard Shortcuts",
    description: "Customize the quick commands used to navigate your dashboard.",
    href: "/dashboard/shortcuts",
    icon: FiCommand,
    associateOnly: false,
  },
];

export default function SettingsPage() {
  const { user } = useContext(AuthContext);
  const isAssociate = String(user?.role || "").toLowerCase() === "associate";
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";
  const visibleSettingsLinks = settingsLinks.filter((item) =>
    (!item.associateOnly || isAssociate) &&
    (!("adminOnly" in item) || !item.adminOnly || isAdmin || (
      item.href === "/dashboard/settings/whatsapp" &&
      isAssociate &&
      featureFlags.associateWhatsappIntegration
    )),
  );

  return (
    <DashboardPage className="py-3 sm:py-5">
      <PageHeader
        title="Settings"
        description="Manage your account preferences and personalize your OBAOL workspace."
      />

      <DesktopUpdateSettings />

      <DashboardPanel className="overflow-hidden">
        <div className="flex items-start gap-4 border-b db-border-subtle px-5 py-5 sm:px-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-obaol-500/20 bg-obaol-500/10 text-obaol-700 dark:text-obaol-300">
            <FiSettings size={21} />
          </div>
          <DashboardSectionHeader
            title="Account settings"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:p-5 lg:grid-cols-2">
          {visibleSettingsLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-3 rounded-xl border db-border-subtle db-inset p-4 transition-colors hover:border-obaol-500/40 hover:bg-obaol-500/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-obaol-500/20 bg-obaol-500/10 text-obaol-700 dark:text-obaol-300">
                  <Icon aria-hidden="true" size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-foreground">{item.title}</h2>
                  <p className="mt-1 text-sm leading-5 db-muted">{item.description}</p>
                </div>
                <FiArrowRight aria-hidden="true" className="mt-1 shrink-0 text-default-400 transition-transform group-hover:translate-x-0.5 group-hover:text-obaol-600" size={16} />
              </Link>
            );
          })}
        </div>

        <details className="group border-t db-border-subtle">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-foreground hover:bg-obaol-500/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-obaol-500 sm:px-5 [&::-webkit-details-marker]:hidden">
            Account &amp; Privacy
            <FiChevronDown aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" size={16} />
          </summary>
          <div className="px-4 pb-4 text-sm sm:px-5">
            <Link href="/delete-account" className="rounded-sm db-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obaol-500">
              Account &amp; Data Deletion
            </Link>
          </div>
        </details>
      </DashboardPanel>
    </DashboardPage>
  );
}
