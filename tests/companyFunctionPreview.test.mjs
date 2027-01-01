import test from "node:test";
import assert from "node:assert/strict";
import {
  CANONICAL_COMPANY_FUNCTION_SLUGS,
  COMPANY_FUNCTION_PREVIEW_DEFINITIONS,
  filterCanonicalPreviewFunctions,
  getCapabilityActionLinks,
  getCompanyFunctionRoleContext,
  getPreviewDefinition,
} from "../src/utils/companyFunctionPreview.ts";
import { getDashboardRoute } from "../src/utils/dashboardAccess.ts";
import { orderCompanyFunctionIds } from "../src/utils/companyFunctionPriorities.ts";
import { readFileSync } from "node:fs";

test("preview contains the complete canonical taxonomy once", () => {
  assert.equal(COMPANY_FUNCTION_PREVIEW_DEFINITIONS.length, 9);
  assert.deepEqual(
    COMPANY_FUNCTION_PREVIEW_DEFINITIONS.map(({ slug }) => slug),
    CANONICAL_COMPANY_FUNCTION_SLUGS
  );
  assert.equal(new Set(CANONICAL_COMPANY_FUNCTION_SLUGS).size, 9);
});

test("legacy buying and selling rows do not duplicate canonical buyer and seller", () => {
  const rows = [
    { _id: "legacy-buy", slug: "buying" },
    { _id: "seller", slug: "seller" },
    { _id: "legacy-sell", slug: "selling" },
    { _id: "buyer", slug: "buyer" },
    { _id: "unknown", slug: "unimplemented-function" },
  ];
  const filtered = filterCanonicalPreviewFunctions(rows);
  assert.deepEqual(filtered.map(({ slug }) => slug), ["buyer", "seller"]);
  assert.deepEqual(filtered.map(({ _id }) => _id), ["buyer", "seller"]);
});

test("buyer and seller have distinct role-specific primary actions", () => {
  const buyer = getPreviewDefinition("buyer");
  const seller = getPreviewDefinition("seller");
  assert.equal(buyer?.actions.find(({ primary }) => primary)?.href, "/dashboard/marketplace");
  assert.equal(seller?.actions.find(({ primary }) => primary)?.label, "Start selling");
  assert.equal(seller?.actions.find(({ primary }) => primary)?.href, "/dashboard/product");
});

test("sought trade capabilities use the counterparty workflow", () => {
  const seekingSeller = getPreviewDefinition("seller", "sought");
  const seekingBuyer = getPreviewDefinition("buyer", "sought");
  assert.equal(seekingSeller?.actions.find(({ primary }) => primary)?.href, "/dashboard/marketplace");
  assert.equal(seekingBuyer?.actions.find(({ primary }) => primary)?.href, "/dashboard/product");
  assert.doesNotMatch(seekingSeller?.actions.find(({ primary }) => primary)?.label || "", /start selling/i);
});

test("capability action links preserve selection order, invert sought roles, and deduplicate within a group", () => {
  const providing = getCapabilityActionLinks(["buyer", "agritech-companies", "buyer"], "provided");
  const seeking = getCapabilityActionLinks(["buyer"], "sought");
  assert.equal(providing[0], "/dashboard/marketplace");
  assert.equal(providing.filter((path) => path === "/dashboard/marketplace").length, 1);
  assert.equal(seeking[0], "/dashboard/product");
  assert.ok(seeking.includes("/dashboard/inventory"));
});

test("selected service capabilities expose their specific destinations", () => {
  assert.ok(getCapabilityActionLinks(["agritech-companies"], "provided").includes("/dashboard/execution-enquiries"));
  assert.ok(getCapabilityActionLinks(["testing"], "provided").includes("/dashboard/quality-labs"));
  assert.ok(getCapabilityActionLinks(["warehouse-storage"], "provided").includes("/dashboard/warehouse-rent"));
  assert.ok(getCapabilityActionLinks(["importing-to-india"], "provided").includes("/dashboard/imports"));
});

test("buyer and seller capability context explains the user's actual trade role", () => {
  assert.deepEqual(getCompanyFunctionRoleContext("buyer", "sought"), {
    perspectiveLabel: "Seeking",
    roleLabel: "Seller workspace",
    explanation: "You are selling to buyers your company wants to reach.",
  });
  assert.deepEqual(getCompanyFunctionRoleContext("seller", "sought"), {
    perspectiveLabel: "Seeking",
    roleLabel: "Buyer workspace",
    explanation: "You are finding sellers and products for your company to buy.",
  });
  assert.equal(getCompanyFunctionRoleContext("seller", "provided").roleLabel, "Seller workspace");
});

test("all preview actions point to registered dashboard screens", () => {
  for (const slug of CANONICAL_COMPANY_FUNCTION_SLUGS) {
    for (const perspective of ["provided", "sought"]) {
      for (const action of getPreviewDefinition(slug, perspective).actions) {
        assert.ok(getDashboardRoute(action.href), `${slug}: ${action.href} must be registered`);
      }
    }
  }
});

test("freight providers and seekers start in different workflows", () => {
  const providing = getPreviewDefinition("freight-forwarding", "provided");
  const seeking = getPreviewDefinition("freight-forwarding", "sought");
  assert.equal(providing.actions.find(({ primary }) => primary)?.href, "/dashboard/freight-forwarding?view=providing");
  assert.equal(seeking.actions.find(({ primary }) => primary)?.href, "/dashboard/requirements/new?service=freight");
  assert.ok(seeking.actions.some(({ href }) => href === "/dashboard/freight-forwarding?view=seeking"));
  assert.ok(providing.actions.some(({ href }) => href === "/dashboard/freight-forwarding/my"));
});

test("labs and imports expose their implemented workspaces", () => {
  assert.ok(getPreviewDefinition("testing")?.actions.some(({ href }) => href === "/dashboard/quality-labs"));
  assert.ok(getPreviewDefinition("testing")?.actions.some(({ href }) => href === "/dashboard/sample-requests"));
  assert.ok(getPreviewDefinition("importing-to-india")?.actions.some(({ href }) => href === "/dashboard/imports"));
});

test("function configuration and Associate dashboard use persisted company capabilities", () => {
  const configuration = readFileSync("src/app/dashboard/function-preview/page.tsx", "utf8");
  const dashboard = readFileSync("src/components/dashboard/AssociateDashboard.tsx", "utf8");
  const card = readFileSync("src/components/dashboard/CompanyFunctionComponent.tsx", "utf8");
  assert.match(configuration, /associateCompanyId: companyId/);
  assert.match(configuration, /providedFunctionIds: provided\.ids/);
  assert.match(configuration, /soughtFunctionIds: sought\.ids/);
  assert.match(configuration, /activeIds\.length >= 6/);
  assert.match(configuration, /CompanyFunctionComponent/);
  assert.match(dashboard, /useCompanyWorkspaceCapabilities/);
  assert.match(dashboard, /orderCompanyFunctionIds/);
  assert.match(card, /<summary[^>]*>[\s\S]*?More actions/);
  assert.match(card, /activity\?\.nextAction/);
});


test("approved functions keep their stored priorities and catalog order", () => {
  assert.deepEqual(orderCompanyFunctionIds(["buyer", "seller", "testing", "freight"], ["seller", "missing"]), [
    "seller", "buyer", "testing", "freight",
  ]);
  assert.deepEqual(orderCompanyFunctionIds(["seller", "testing"], []), ["seller", "testing"]);
});
