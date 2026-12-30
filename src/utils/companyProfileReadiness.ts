type ReadinessProfile = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  location?: { label?: string };
  description?: string;
  aboutUs?: string;
  logo?: string;
  banner?: string;
  website?: string;
  customDomain?: string;
  subdomain?: string;
  slug?: string;
} | null | undefined;

export const getCompanyPreviewUrl = (company: ReadinessProfile) => {
  const customDomain = String(company?.customDomain || "").trim();
  if (customDomain) return `https://${customDomain}`;
  const subdomain = String(company?.subdomain || "").trim();
  if (subdomain) return `https://${subdomain}.company.obaol.com`;
  const slug = String(company?.slug || "").trim();
  if (slug) return `https://obaol.com/obaol/${slug}`;
  return "";
};

export function getCompanyProfileReadiness(company: ReadinessProfile, hasBothPerspectives: boolean, hasMembers: boolean) {
  const profileChecks = [
    { label: "Company identity", complete: Boolean(company?.name) },
    { label: "Contact details", complete: Boolean(company?.email && company?.phone) },
    { label: "Location", complete: Boolean(company?.address || company?.location?.label) },
    { label: "Company story", complete: Boolean(company?.description || company?.aboutUs) },
    { label: "Brand assets", complete: Boolean(company?.logo || company?.banner) },
    { label: "Website", complete: Boolean(company?.website || getCompanyPreviewUrl(company)) },
    { label: "Capabilities", complete: hasBothPerspectives },
    { label: "Team", complete: hasMembers },
  ];
  const profileCompleteness = Math.round((profileChecks.filter((item) => item.complete).length / profileChecks.length) * 100);
  return { profileChecks, profileCompleteness };
}
