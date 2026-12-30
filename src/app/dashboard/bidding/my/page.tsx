import { redirect } from "next/navigation";

export default function LegacyPurchaseRequestsPage() {
  redirect("/dashboard/requirements/purchases");
}
