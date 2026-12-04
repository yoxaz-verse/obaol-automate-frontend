export type DashboardCommitKind = "origin" | "requested" | "redirect" | "superseded";

const DEFAULT_BASE = "http://dashboard.local";

export function normalizeDashboardDestination(path: string, base = DEFAULT_BASE) {
  if (!path) return "";
  try {
    const url = new URL(path, base);
    return `${url.pathname}${url.search}`;
  } catch {
    return path.split("#")[0];
  }
}

export function dashboardDestinationFromParts(pathname: string, search = "") {
  const query = search.startsWith("?") ? search.slice(1) : search;
  return `${pathname}${query ? `?${query}` : ""}`;
}

export function classifyDashboardCommit({
  committed,
  origin,
  requested,
  superseded,
}: {
  committed: string;
  origin: string;
  requested: string;
  superseded: ReadonlySet<string>;
}): DashboardCommitKind {
  if (committed === origin) return "origin";
  if (committed === requested) return "requested";
  if (superseded.has(committed)) return "superseded";
  return "redirect";
}
