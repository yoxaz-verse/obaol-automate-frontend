import { redirect } from "next/navigation";
import { partnerDirectoryHref } from "@/utils/partnersDirectory";

export default async function LegacyDirectory({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  redirect(partnerDirectoryHref("warehouses", await searchParams));
}
