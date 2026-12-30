"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ProductBiddingWorkspace from "@/components/dashboard/ProductBiddingWorkspace";

function PurchaseRequests() {
  const params = useSearchParams();
  return <ProductBiddingWorkspace
    key={params.toString()}
    fixedMode="buyer"
    openCreate={params.get("create") === "1"}
    eventId={params.get("eventId") || ""}
  />;
}

export default function PurchaseRequestsPage() {
  return <Suspense fallback={null}><PurchaseRequests /></Suspense>;
}
