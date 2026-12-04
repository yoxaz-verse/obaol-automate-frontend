import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyDashboardCommit,
  dashboardDestinationFromParts,
  normalizeDashboardDestination,
} from "../src/core/navigation/dashboardDestination.ts";

test("dashboard destinations keep pathname and query as one identity", () => {
  assert.equal(dashboardDestinationFromParts("/dashboard/enquiries", "tab=live"), "/dashboard/enquiries?tab=live");
  assert.equal(dashboardDestinationFromParts("/dashboard/enquiries", "?tab=past"), "/dashboard/enquiries?tab=past");
  assert.equal(dashboardDestinationFromParts("/dashboard/enquiries"), "/dashboard/enquiries");
  assert.equal(
    normalizeDashboardDestination("../orders?status=open#results", "https://obaol.com/dashboard/enquiries"),
    "/orders?status=open",
  );
});

test("dashboard commit classification protects newer transitions and accepts redirects", () => {
  const superseded = new Set(["/dashboard/marketplace"]);
  const common = { origin: "/dashboard", requested: "/dashboard/orders", superseded };

  assert.equal(classifyDashboardCommit({ ...common, committed: "/dashboard" }), "origin");
  assert.equal(classifyDashboardCommit({ ...common, committed: "/dashboard/marketplace" }), "superseded");
  assert.equal(classifyDashboardCommit({ ...common, committed: "/dashboard/orders" }), "requested");
  assert.equal(
    classifyDashboardCommit({ ...common, requested: "/dashboard/marketplace", committed: "/dashboard/marketplace" }),
    "requested",
  );
  assert.equal(classifyDashboardCommit({ ...common, committed: "/dashboard/orders/active" }), "redirect");
});
