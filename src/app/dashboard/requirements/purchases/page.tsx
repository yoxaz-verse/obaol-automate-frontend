import { redirect } from "next/navigation";

export default function LegacyPurchaseRequestsPage({ searchParams }: {
  searchParams: { eventId?: string; create?: string };
}) {
  const { eventId, create } = searchParams;
  if (typeof eventId === "string" && /^[0-9a-f]{24}$/i.test(eventId)) {
    redirect(`/dashboard/requirements/purchases/${eventId}`);
  }
  redirect(create === "1" ? "/dashboard/requirements/new?buy=1" : "/dashboard/requirements");
}
