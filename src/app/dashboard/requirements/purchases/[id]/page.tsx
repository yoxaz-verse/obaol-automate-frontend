import ProductBiddingWorkspace from "@/components/dashboard/ProductBiddingWorkspace";

export default function BuyingRequirementPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return <ProductBiddingWorkspace fixedMode="buyer" eventId={id} />;
}
