export const normalizeBrandAssetUrl = (value?: string | null) => {
  const url = String(value || "").trim();
  if (!url) return "";

  if (url.startsWith("/api/") || /^(?:https?:|blob:|data:)/i.test(url)) return url;
  if (url.startsWith("/v1/web/")) return `/api${url}`;
  if (url.startsWith("v1/web/")) return `/api/${url}`;

  return url;
};
