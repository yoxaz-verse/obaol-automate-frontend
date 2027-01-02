import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  canAccessDashboardRoute,
  DASHBOARD_ADMIN_GROUP_ORDER,
  getAccessibleDashboardRoutes,
  getDashboardAdminGroups,
  getDashboardHelpId,
  getDashboardRoute,
  getDashboardGovernedPath,
  hasWarehouseWorkspaceAccess,
  isDashboardRouteActive,
  isWarehouseDashboardPath,
  normalizeDashboardRole,
  getDashboardRouteLabel,
} from "../src/utils/dashboardAccess.ts";
import { DASHBOARD_ADMIN_WORKFLOW_GROUPS } from "../src/utils/adminSidebarGroups.ts";

const collectPages = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const fullPath = join(directory, entry.name);
  if (entry.isDirectory()) return collectPages(fullPath);
  return entry.name === "page.tsx" ? [fullPath] : [];
});

test("unknown dashboard routes are denied", () => {
  assert.equal(getDashboardRoute("/dashboard/not-a-real-route"), null);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/not-a-real-route", role: "Admin" }), false);
});

test("contextual help uses the current page topic and documented parent fallbacks", () => {
  assert.equal(getDashboardHelpId("/dashboard/orders"), "orders");
  assert.equal(getDashboardHelpId("/dashboard/orders/507f1f77bcf86cd799439011"), "orders");
  assert.equal(getDashboardHelpId("/dashboard/settings/mail"), "settings");
  assert.equal(getDashboardHelpId("/dashboard/not-a-real-route"), null);
});

test("import reservation labels reflect the viewer scope", () => {
  assert.equal(getDashboardRouteLabel("/dashboard/imports/reservations", "Associate"), "My Import Reservations");
  for (const role of ["Admin", "Operator", "Team"]) {
    assert.equal(getDashboardRouteLabel("/dashboard/imports/reservations", role), "Import Reservations");
  }
  assert.equal(getDashboardRouteLabel("/dashboard/imports", "Associate"), "Import Opportunities");
  assert.equal(
    getAccessibleDashboardRoutes({ role: "Associate" }).find((route) => route.path === "/dashboard/imports/reservations")?.label,
    "My Import Reservations",
  );
});

test("legacy Customer is normalized to an Associate without capability gating", () => {
  assert.equal(normalizeDashboardRole("Customer"), "associate");
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/marketplace", role: "Customer" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/product", role: "Customer" }), true);
});

test("detail routes keep their parent navigation item active", () => {
  assert.equal(isDashboardRouteActive("/dashboard/enquiries/507f1f77bcf86cd799439011", "/dashboard/enquiries"), true);
  assert.equal(isDashboardRouteActive("/dashboard/orders/507f1f77bcf86cd799439011", "/dashboard/orders"), true);
  assert.equal(isDashboardRouteActive("/dashboard/inland-transportation/trips", "/dashboard/inland-transportation"), false);
  assert.equal(isDashboardRouteActive("/dashboard/inland-transportation/trips", "/dashboard/inland-transportation/trips"), true);
  assert.equal(isDashboardRouteActive("/dashboard/inland-transportation/trips/507f1f77bcf86cd799439011", "/dashboard/inland-transportation/trips"), true);
  assert.equal(isDashboardRouteActive("/dashboard/orders/507f1f77bcf86cd799439011", "/dashboard"), false);
  assert.equal(isDashboardRouteActive("/dashboard/documentation/new", "/dashboard/documentation"), true);
  assert.equal(isDashboardRouteActive("/dashboard/documentation/507f1f77bcf86cd799439011", "/dashboard/documentation"), true);
  assert.equal(isDashboardRouteActive("/dashboard/commercial-documents", "/dashboard/documentation"), true);
});

test("governance resolves nested and legacy Requirements routes to the canonical destination", () => {
  assert.equal(getDashboardGovernedPath("/dashboard/requirements/new"), "/dashboard/requirements");
  assert.equal(getDashboardGovernedPath("/dashboard/requirements/507f1f77bcf86cd799439011"), "/dashboard/requirements");
  assert.equal(getDashboardGovernedPath("/dashboard/external-orders"), "/dashboard/requirements");
  assert.equal(getDashboardGovernedPath("/dashboard/external-orders/new"), "/dashboard/requirements");
});

test("settings owns account subpages while notifications stays independently active", () => {
  const links = new Set(
    getAccessibleDashboardRoutes({ role: "Associate" }).map((route) => route.path)
  );
  assert.equal(links.has("/dashboard/settings"), true);
  assert.equal(links.has("/dashboard/company"), false);
  assert.equal(links.has("/dashboard/notifications"), false);
  assert.equal(links.has("/dashboard/profile"), false);
  assert.equal(links.has("/dashboard/security"), false);
  assert.equal(links.has("/dashboard/shortcuts"), false);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/company", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/notifications", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/profile", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/security", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/shortcuts", role: "Associate" }), true);
  assert.equal(isDashboardRouteActive("/dashboard/company", "/dashboard/settings"), true);
  assert.equal(isDashboardRouteActive("/dashboard/notifications", "/dashboard/settings"), false);
  assert.equal(isDashboardRouteActive("/dashboard/notifications", "/dashboard/notifications"), true);
  assert.equal(isDashboardRouteActive("/dashboard/profile", "/dashboard/settings"), true);
  assert.equal(isDashboardRouteActive("/dashboard/security", "/dashboard/settings"), true);
  assert.equal(isDashboardRouteActive("/dashboard/shortcuts", "/dashboard/settings"), true);
});

test("non-Associate roles retain standalone notification navigation", () => {
  for (const role of ["Admin", "Operator", "Team"]) {
    const links = new Set(getAccessibleDashboardRoutes({ role }).map((route) => route.path));
    assert.equal(links.has("/dashboard/notifications"), true, `${role} should retain Notifications navigation`);
  }
});

test("Associate capabilities personalize without gating navigation", () => {
  for (const capabilities of [["buyer"], ["seller"], ["importing-to-india"], []]) {
    const links = new Set(getAccessibleDashboardRoutes({ role: "Associate", capabilities }).map((route) => route.path));
    assert.equal(links.has("/dashboard/marketplace"), true);
    assert.equal(links.has("/dashboard/product"), true);
    assert.equal(links.has("/dashboard/settings"), true);
    assert.equal(links.has("/dashboard/customer-support"), true);
  }
});

test("Customer Support is available to every dashboard role", () => {
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/customer-support", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/customer-support", role: "Admin" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/customer-support", role: "Operator" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/customer-support", role: "Team" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/customer-support", role: "CustomerSupport" }), true);
});

test("Customer Support agents receive only their support workspace and account routes", () => {
  const links = new Set(getAccessibleDashboardRoutes({ role: "CustomerSupport" }).map((route) => route.path));
  assert.deepEqual([...links], [
    "/dashboard",
    "/dashboard/notifications",
    "/dashboard/settings",
    "/dashboard/customer-support",
  ]);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/profile", role: "CustomerSupport" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/security", role: "CustomerSupport" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/orders", role: "CustomerSupport" }), false);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/users", role: "CustomerSupport" }), false);
});

test("Associate sidebar routes use the requested buying, account, and support groups", () => {
  assert.equal(getDashboardRoute("/dashboard/marketplace")?.taskGroup, "Buy");
  assert.equal(getDashboardRoute("/dashboard/catalog")?.taskGroup, "Company & Account");
  assert.equal(getDashboardRoute("/dashboard/settings")?.taskGroup, "Company & Account");
  assert.equal(getDashboardRoute("/dashboard/guidance")?.taskGroup, "Support");
  assert.equal(getDashboardRoute("/dashboard/customer-support")?.taskGroup, "Support");
});

test("Associate desktop and mobile navigation share capability-family sidebar groups", () => {
  const navigation = readFileSync("src/utils/dashboardNav.ts", "utf8");
  const desktop = readFileSync("src/components/dashboard/Sidebar.tsx", "utf8");
  const mobile = readFileSync("src/components/dashboard/TopBar.tsx", "utf8");
  const labels = ["Home", "Quick Access", "Services", "Common"];
  let previousIndex = -1;
  for (const label of labels) {
    const index = navigation.indexOf(`label: \"${label}\"`, previousIndex + 1);
    assert.ok(index > previousIndex, `${label} should appear in the expected Associate sidebar order`);
    previousIndex = index;
  }
  assert.match(navigation, /getCapabilityActionLinks\(selectedCapabilities, perspective\)/);
  assert.match(navigation, /!selectedCapabilityLinks\.has\(path\)/);
  assert.match(navigation, /SIDEBAR_HOME_ROUTES\.filter/);
  assert.match(navigation, /SIDEBAR_UTILITY_ROUTES\.filter/);
  assert.match(navigation, /groupAssociateServiceLinks\(serviceLinks, providedCapabilities, soughtCapabilities\)/);
  assert.match(readFileSync("src/utils/associateServiceFamilies.ts", "utf8"), /label: "Other Services"/);
  assert.match(readFileSync("src/utils/utils.tsx", "utf8"), /link: "\/dashboard\/documentation"/);
  for (const source of [desktop, mobile]) {
    assert.match(source, /user\?\.providedCapabilities \|\| \[\]/);
    assert.match(source, /user\?\.soughtCapabilities \|\| \[\]/);
  }
});

test("Operator and Team navigation always uses complete role-authorized workflow accordions", () => {
  const navigation = readFileSync("src/utils/dashboardNav.ts", "utf8");
  assert.match(navigation, /normalizedRole === "operator" \|\| normalizedRole === "team"/);
  assert.match(navigation, /label: "Business Workflows"/);
  assert.match(navigation, /buildAvailableWorkflowGroups\(availableLinks, workflowLinks\)/);
  assert.doesNotMatch(navigation, /filterOperatorWorkflowGroups/);
  assert.match(navigation, /label: "Other Services"/);
  assert.match(navigation, /groups: getDashboardAdminGroups\(operationalRoutes\)/);
});

test("Admin sidebar groups operational routes by workflow without duplicates", () => {
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.map((group) => group.label), [
    "Buying",
    "Selling",
    "Trade",
    "Agritech",
    "Labs",
    "Packaging",
    "Finance",
    "Freight",
    "Transportation",
    "Warehouse",
  ]);
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Buying")?.links, [
    "/dashboard/marketplace",
    "/dashboard/imports",
    "/dashboard/catalog",
  ]);
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Selling")?.links, [
    "/dashboard/product",
    "/dashboard/bidding",
    "/dashboard/imports/my-listings",
    "/dashboard/inventory",
  ]);
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Labs")?.links, [
    "/dashboard/quality-labs/my",
    "/dashboard/quality-labs/execution",
  ]);
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Agritech")?.links, [
    "/dashboard/agritech-startups",
  ]);
  const groupedLinks = DASHBOARD_ADMIN_WORKFLOW_GROUPS.flatMap((group) => group.links);
  const expectedOperationalLinks = getAccessibleDashboardRoutes({ role: "Admin" })
    .filter((route) => ["Trade", "Products", "Services", "Warehouse"].includes(route.section) || route.path === "/dashboard/inventory")
    .filter((route) => !["/dashboard/documents", "/dashboard/commercial-documents"].includes(route.path))
    .map((route) => route.path);
  assert.equal(new Set(groupedLinks).size, groupedLinks.length);
  assert.deepEqual(new Set(groupedLinks), new Set(expectedOperationalLinks));
});

test("Freight navigation is registered for the sidebar and accessible to operational roles", () => {
  const options = readFileSync("src/utils/utils.tsx", "utf8");
  const freightLinks = [
    "/dashboard/freight-forwarding",
    "/dashboard/freight-forwarding/my",
    "/dashboard/freight-forwarding/associates",
    "/dashboard/freight-forwarding/shipments",
    "/dashboard/freight-forwarding/customs",
    "/dashboard/freight-forwarding/finance",
    "/dashboard/freight-forwarding/eway-bills",
  ];
  assert.deepEqual(DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Freight")?.links, freightLinks);
  for (const path of freightLinks) {
    assert.match(options, new RegExp(`link: "${path.replaceAll("/", "\\/")}"`));
    const allowedRoles = path.endsWith("/associates") ? ["Admin"] : ["Admin", "Associate", "Operator", "Team"];
    for (const role of allowedRoles) {
      assert.equal(canAccessDashboardRoute({ path, role }), true, `${role} should access ${path}`);
    }
    if (path.endsWith("/associates")) {
      for (const role of ["Associate", "Operator", "Team"]) {
        assert.equal(canAccessDashboardRoute({ path, role }), false, `${role} should not access ${path}`);
      }
    }
    assert.equal(canAccessDashboardRoute({ path, role: "CustomerSupport" }), false);
  }
  assert.equal(isDashboardRouteActive("/dashboard/freight-forwarding/shipments/507f1f77bcf86cd799439011", "/dashboard/freight-forwarding/shipments"), true);
});

test("Admin sidebar places Organization below Operations/Admin", () => {
  const navigation = readFileSync("src/utils/dashboardNav.ts", "utf8");
  const adminBranch = navigation.slice(navigation.indexOf('if (normalizedRole === "admin")'));
  const operationsIndex = adminBranch.indexOf('label: "Operations/Admin"');
  const organizationIndex = adminBranch.indexOf('label: "Organization"');

  assert.ok(operationsIndex >= 0);
  assert.ok(organizationIndex > operationsIndex);
});

test("Associate coming-soon navigation excludes the legacy Document Studio entry without changing direct route access", () => {
  const navigation = readFileSync("src/utils/dashboardNav.ts", "utf8");
  const documents = navigation.indexOf('"/dashboard/documents"');
  const externalOrders = navigation.indexOf('"/dashboard/external-orders"');
  assert.ok(documents >= 0 && documents < externalOrders);
  assert.equal(navigation.includes('"/dashboard/commercial-documents"'), false);
  assert.match(navigation, /normalizeDashboardRole\(role\) !== "admin" && COMING_SOON_NAV_PATHS\.has\(path\)/);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/commercial-documents", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/documents", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/external-orders", role: "Associate" }), true);
});

test("Requirements stays accessible and visible in Associate fallback navigation", () => {
  const navigation = readFileSync("src/utils/dashboardNav.ts", "utf8");
  const executePaths = navigation.slice(
    navigation.indexOf("const ASSOCIATE_EXECUTE_PATHS"),
    navigation.indexOf("const DOCUMENTATION_PATHS"),
  );
  assert.ok(executePaths.indexOf('"/dashboard/requirements"') < executePaths.indexOf('"/dashboard/execution-enquiries"'));
  const tradeLinks = DASHBOARD_ADMIN_WORKFLOW_GROUPS.find((group) => group.label === "Trade")?.links || [];
  assert.equal(tradeLinks.includes("/dashboard/requirements"), true);
  assert.equal(tradeLinks.includes("/dashboard/external-orders"), false);
  assert.equal(tradeLinks.indexOf("/dashboard/requirements") + 1, tradeLinks.indexOf("/dashboard/execution-enquiries"));
  for (const role of ["Admin", "Associate", "Operator", "Team"]) {
    assert.equal(canAccessDashboardRoute({ path: "/dashboard/requirements", role }), true);
    assert.equal(canAccessDashboardRoute({ path: "/dashboard/requirements/test-id", role }), true);
  }
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/requirements", role: "CustomerSupport" }), false);
});

test("SERVICE Associates receive one unified directory navigation entry", () => {
  const links = new Set(getAccessibleDashboardRoutes({
    role: "Associate",
        capabilities: ["warehouse-storage"],
  }).map((route) => route.path));
  assert.equal(links.has("/dashboard/partners-directory"), true);
  assert.equal(links.has("/dashboard/warehouse-rent"), false);
  assert.equal(links.has("/dashboard/quality-labs"), false);
  assert.equal(links.has("/dashboard/inland-transportation/directory"), false);
});

test("Team receives Operator routes without Admin routes", () => {
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/operator/team", role: "team" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/product", role: "team" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/approvals", role: "team" }), false);
});

test("Warehouse routes are live for associates regardless of capabilities", () => {
  const interestedLinks = new Set(getAccessibleDashboardRoutes({
    role: "Associate",
        capabilities: ["warehouse-storage"],
  }).map((route) => route.path));
  const uninterestedLinks = new Set(getAccessibleDashboardRoutes({
    role: "Associate",
        capabilities: ["testing"],
  }).map((route) => route.path));
  const operatorWithoutInterest = new Set(getAccessibleDashboardRoutes({
    role: "Operator",
        capabilities: [],
  }).map((route) => route.path));
  const adminWithoutInterest = new Set(getAccessibleDashboardRoutes({
    role: "Admin",
        capabilities: [],
  }).map((route) => route.path));

  assert.equal(interestedLinks.has("/dashboard/partners-directory"), true);
  assert.equal(uninterestedLinks.has("/dashboard/partners-directory"), true);
  assert.equal(operatorWithoutInterest.has("/dashboard/partners-directory"), true);
  assert.equal(adminWithoutInterest.has("/dashboard/partners-directory"), true);
  assert.equal(uninterestedLinks.has("/dashboard/quality-labs"), false);
  assert.equal(getDashboardRoute("/dashboard/warehouses")?.section, "Warehouse");
  assert.equal(getDashboardRoute("/dashboard/warehouse-rent")?.taskGroup, "Warehouse");

  assert.equal(hasWarehouseWorkspaceAccess("Associate", ["warehouse-storage"]), true);
  assert.equal(hasWarehouseWorkspaceAccess("Associate", ["testing"]), true);
  assert.equal(hasWarehouseWorkspaceAccess("Associate", []), true);
  assert.equal(hasWarehouseWorkspaceAccess("Admin", []), true);
  assert.equal(hasWarehouseWorkspaceAccess("Operator", []), true);
  assert.equal(hasWarehouseWorkspaceAccess("Team", []), true);
  assert.equal(isWarehouseDashboardPath("/dashboard/warehouses"), true);
  assert.equal(isWarehouseDashboardPath("/dashboard/warehouse-rent"), true);
  assert.equal(isWarehouseDashboardPath("/dashboard/warehouses/location"), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/warehouse-rent", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/warehouses", role: "Associate" }), true);
  assert.equal(canAccessDashboardRoute({ path: "/dashboard/warehouses/location", role: "Associate" }), true);
});

test("every dashboard page has an explicit access policy", () => {
  const dashboardDirectory = fileURLToPath(new URL("../src/app/dashboard", import.meta.url));
  const unmapped = collectPages(dashboardDirectory)
    .map((file) => {
      const directory = relative(dashboardDirectory, file.slice(0, -"/page.tsx".length));
      const suffix = directory
        ? `/${directory.split(sep).map((part) => part.replace(/^\[(.+)\]$/, ":$1")).join("/")}`
        : "";
      return `/dashboard${suffix}`;
    })
    .filter((route) => !getDashboardRoute(route.replace(/:\w+/g, "test-id")));
  assert.deepEqual(unmapped, []);
});

test("every dashboard route exposes complete experience metadata", () => {
  const routes = getAccessibleDashboardRoutes({ role: "Admin" });
  for (const route of routes) {
    assert.ok(route.description, `${route.path} needs a description`);
    assert.ok(route.journeyStage, `${route.path} needs a journey stage`);
    assert.ok(route.helpId, `${route.path} needs a help id`);
    assert.ok(route.requiredApprovalStates.length > 0, `${route.path} needs approval policy`);
    assert.ok(route.navIcon, `${route.path} needs a navigation icon key`);
    assert.ok(route.taskGroup, `${route.path} needs a task group`);
  }
});

test("Operations/Admin navigation is grouped in the intended order", () => {
  const routes = getAccessibleDashboardRoutes({ role: "Admin" });
  const groups = getDashboardAdminGroups(routes);

  assert.deepEqual(groups.map((group) => group.label), DASHBOARD_ADMIN_GROUP_ORDER);
  assert.deepEqual(groups.find((group) => group.label === "Team & Users")?.links, [
    "/dashboard/operator/hierarchy",
    "/dashboard/operator/team",
    "/dashboard/operator/earnings",
    "/dashboard/operators/overview",
    "/dashboard/users",
  ]);
  assert.deepEqual(groups.find((group) => group.label === "Rules & Automation")?.links, [
    "/dashboard/payments",
    "/dashboard/flow-rules",
    "/dashboard/order-rules",
    "/dashboard/enquiry-rules",
    "/dashboard/calculations",
  ]);
  assert.equal(groups.some((group) => group.label === "Documentation & Templates"), false);
  for (const path of [
    "/dashboard/documentation-rules",
    "/dashboard/documentation-conversions",
    "/dashboard/documentation-template-studio",
    "/dashboard/email-templates",
    "/dashboard/real-life-scenarios",
  ]) {
    const route = routes.find((candidate) => candidate.path === path);
    assert.ok(route, `${path} should remain admin-accessible and searchable`);
    assert.equal(route.searchable, true);
    assert.equal(route.navGroup, undefined);
  }
});

test("Operations/Admin groups omit inaccessible and empty groups", () => {
  for (const role of ["Operator", "Team"]) {
    const routes = getAccessibleDashboardRoutes({ role });
    const groups = getDashboardAdminGroups(routes);
    assert.deepEqual(groups.map((group) => group.label), ["Team & Users", "Platform Setup"]);
    assert.deepEqual(groups[0].links, [
      "/dashboard/operator/hierarchy",
      "/dashboard/operator/team",
      "/dashboard/operator/earnings",
    ]);
    assert.deepEqual(groups[1].links, ["/dashboard/customer-support"]);
  }
});

test("paused partner workspaces are visible only to admins", () => {
  for (const path of ["/dashboard/financial-partners", "/dashboard/insurance-partners"]) {
    for (const role of ["associate", "operator", "team", "customersupport"]) {
      assert.equal(canAccessDashboardRoute({ path, role }), false);
      assert.equal(canAccessDashboardRoute({ path: `${path}/partner-id`, role }), false);
    }
    assert.equal(canAccessDashboardRoute({ path, role: "admin" }), true);
  }
});
