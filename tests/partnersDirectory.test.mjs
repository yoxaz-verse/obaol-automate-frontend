import assert from "node:assert/strict";
import test from "node:test";
import { getAccessibleDashboardRoutes, getDashboardGovernedPath } from "../src/utils/dashboardAccess.ts";
import {
  PARTNER_TAB_KEYS,
  PARTNER_TABS,
  hasPartnerManagementCapability,
  partnerDirectoryHref,
} from "../src/utils/partnersDirectory.ts";
import { getGovernedRouteStatus, indexResolvedSidebarGovernance } from "../src/utils/sidebarGovernance.ts";

test("the sidebar has one directory destination and legacy browsing routes retain their governance", () => {
  for (const role of ["Admin", "Associate", "Operator", "Team"]) {
    const links = new Set(getAccessibleDashboardRoutes({ role }).map(({ path }) => path));
    assert.equal(links.has("/dashboard/partners-directory"), true);
    for (const key of ["labs", "warehouses", "transport"]) {
      assert.equal(links.has(PARTNER_TABS[key].browsePath), false);
    }
  }
  assert.equal(getDashboardGovernedPath("/dashboard/inland-transportation/directory/123"), PARTNER_TABS.transport.browsePath);
  assert.equal(getDashboardGovernedPath("/dashboard/quality-labs/123"), PARTNER_TABS.labs.browsePath);
});

test("the unified route inherits the best existing browse status without changing individual permissions", () => {
  const path = "/dashboard/partners-directory";
  const pages = [
    { routePath: PARTNER_TABS.labs.browsePath, placement: "SEEKING", status: "COMING_SOON", order: 1 },
    { routePath: PARTNER_TABS.transport.browsePath, placement: "PROVIDING", status: "LIVE", order: 2 },
  ];
  assert.equal(getGovernedRouteStatus(pages, path), "LIVE");
  assert.equal(getGovernedRouteStatus(pages.slice(0, 1), path), "COMING_SOON");
  assert.equal(getGovernedRouteStatus([], path), "HIDDEN");
  const indexed = indexResolvedSidebarGovernance(pages);
  assert.equal(indexed.getRouteStatus(path), "LIVE");
  assert.equal(indexed.getRouteStatus(PARTNER_TABS.labs.browsePath), "COMING_SOON");
  assert.equal(indexed.getRouteStatus(PARTNER_TABS.freight.browsePath), "HIDDEN");
});

test("management actions require both the selected service and a permitted role", () => {
  assert.equal(PARTNER_TAB_KEYS.length, 5);
  for (const tab of PARTNER_TAB_KEYS) {
    assert.equal(hasPartnerManagementCapability(tab, "Associate", [PARTNER_TABS[tab].capability]), true);
    assert.equal(hasPartnerManagementCapability(tab, "Associate", ["seller"]), false);
    assert.equal(hasPartnerManagementCapability(tab, "Admin", []), false);
    assert.equal(hasPartnerManagementCapability(tab, "CustomerSupport", [PARTNER_TABS[tab].capability]), false);
  }
  assert.equal(hasPartnerManagementCapability("labs", "Operator", ["testing"]), false);
  assert.equal(hasPartnerManagementCapability("transport", "Operator", ["INLAND_LOGISTICS"]), true);
  assert.equal(hasPartnerManagementCapability("warehouses", "Associate", ["testing"]), false);
});

test("legacy browse links select the correct tab and keep encoded filter values", () => {
  const legacy = partnerDirectoryHref("labs", { tab: "freight", search: "Food & Spices", city: ["Pune", "Mumbai"], page: "2" });
  const url = new URL(legacy, "https://example.com");
  assert.equal(url.pathname, "/dashboard/partners-directory");
  assert.equal(url.searchParams.get("tab"), "labs");
  assert.equal(url.searchParams.get("search"), "Food & Spices");
  assert.deepEqual(url.searchParams.getAll("city"), ["Pune", "Mumbai"]);
  assert.equal(url.searchParams.get("page"), "2");
});
