"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiTrash2 } from "react-icons/fi";
import { deleteData, getData } from "@/core/api/apiHandler";
import { apiRoutes } from "@/core/api/apiRoutes";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardPage, DashboardPanel, DashboardSectionHeader } from "@/components/dashboard/DashboardUI";
import { InlineNotice } from "@/components/dashboard/Documentation/DocumentationUI";

export default function DocumentEmailSettingsPage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["company-mail-connection"],
    queryFn: async () => (await getData(apiRoutes.mailConnections.status)).data.data,
  });

  const disconnect = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (window.confirm("Disconnect this company mailbox? Document history will remain available.")) {
      mutation.mutate();
    }
  };
  const mutation = useMutation({
    mutationFn: () => deleteData(apiRoutes.mailConnections.disconnect),
    onSuccess: () => client.invalidateQueries({ queryKey: ["company-mail-connection"] }),
  });

  return (
    <DashboardPage className="py-3 sm:py-5">
      <PageHeader title="Document email" description="OBAOL Trade Desk sends issued documents on your company’s behalf. You can send a PDF and a secure review link from the document page." />
      {query.data && (
        <DashboardPanel className="p-5 sm:p-6">
          <DashboardSectionHeader title="Previously connected mailbox" description={query.data.email} />
          <form onSubmit={disconnect} className="mt-4">
            <button type="submit" disabled={mutation.isPending} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-danger-500 px-4 text-sm font-bold text-danger-600">
              <FiTrash2 /> {mutation.isPending ? "Disconnecting…" : "Disconnect"}
            </button>
          </form>
          {mutation.isError && <div className="mt-4"><InlineNotice tone="danger">Could not disconnect the mailbox. Try again.</InlineNotice></div>}
        </DashboardPanel>
      )}
    </DashboardPage>
  );
}
