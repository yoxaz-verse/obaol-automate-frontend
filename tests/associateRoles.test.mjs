import assert from "node:assert/strict";
import test from "node:test";
import {
  associateRoleDefinitions,
  associateRoleGroups,
  associateRoleSlugs,
  getAssociateRoleBySlug,
  getAssociateRolesByGroup,
} from "../src/data/associateRoles.ts";

const expectedGroups = {
  trade: ["traders", "importers", "exporters"],
  "supply-procurement": ["suppliers", "procurement-partners"],
  "logistics-quality-compliance": [
    "warehouse-owners", "inland-transportation", "freight-forwarders", "logistics-providers",
    "packaging-companies", "quality-testing-labs", "customs-clearance-agencies",
  ],
  "finance-technology": ["finance-partners", "insurance-partners", "agritech-companies"],
};

test("associate directory contains the 15 unique business roles", () => {
  assert.equal(associateRoleDefinitions.length, 15);
  assert.equal(new Set(associateRoleSlugs).size, 15);
});

test("every associate role satisfies the public content contract", () => {
  const modes = new Set(["BUY", "SELL", "BOTH", "SERVICE"]);
  const groups = new Set(associateRoleGroups.map((group) => group.key));

  for (const role of associateRoleDefinitions) {
    assert.ok(groups.has(role.group), `${role.slug}: invalid group`);
    assert.ok(role.participationModes.length > 0, `${role.slug}: missing participation mode`);
    assert.ok(role.participationModes.every((mode) => modes.has(mode)), `${role.slug}: invalid participation mode`);
    assert.ok(modes.has(role.registrationIntent), `${role.slug}: invalid registration intent`);
    for (const field of ["shortDescription", "bestFor", "longDescription", "ctaLabel"]) {
      assert.ok(role[field].trim().length > 12, `${role.slug}: incomplete ${field}`);
    }
    for (const field of ["eligibility", "responsibilities", "workflow", "platformBenefits", "prerequisites"]) {
      assert.ok(role[field].length >= 3, `${role.slug}: incomplete ${field}`);
      assert.ok(role[field].every((item) => item.trim().length > 8), `${role.slug}: weak ${field} item`);
    }
    for (const field of ["availableNow", "comingNext", "collaborationOpportunities"]) {
      assert.ok(role[field].length >= 1, `${role.slug}: missing ${field}`);
      for (const { problem, solution } of role[field]) {
        assert.ok(problem.trim().length > 12, `${role.slug}: missing ${field} problem`);
        assert.ok(solution.trim().length > 12, `${role.slug}: missing ${field} solution`);
      }
    }
    assert.equal(role.cardFeatures.length, 2, `${role.slug}: directory card must have exactly two features`);
    assert.equal(new Set(role.cardFeatures).size, 2, `${role.slug}: directory card features must be unique`);
    assert.ok(role.cardFeatures.every((item) => item.trim().length > 8), `${role.slug}: weak directory card feature`);
    const liveCapabilities = new Set(role.availableNow.map((item) => item.solution.trim().toLowerCase()));
    assert.ok(role.comingNext.every((item) => !liveCapabilities.has(item.solution.trim().toLowerCase())), `${role.slug}: capability cannot be both available and upcoming`);
    assert.ok(role.faqs.length >= 2, `${role.slug}: missing FAQs`);
    assert.ok(role.seo.title && role.seo.description && role.seo.keywords.length >= 3, `${role.slug}: incomplete SEO`);
    assert.ok(role.relatedRoles.length >= 3, `${role.slug}: missing related roles`);
    assert.ok(role.relatedRoles.every((slug) => slug !== role.slug && getAssociateRoleBySlug(slug)), `${role.slug}: invalid related role`);
  }
});

test("associate capability statuses identify representative live, upcoming, and collaborative work", () => {
  assert.match(getAssociateRoleBySlug("traders").availableNow.map((item) => item.solution).join(" "), /catalogue|enquir/i);
  assert.match(getAssociateRoleBySlug("importers").comingNext.map((item) => item.solution).join(" "), /booking|reservation/i);
  assert.match(getAssociateRoleBySlug("warehouse-owners").comingNext.map((item) => item.solution).join(" "), /automated warehouse|booking/i);
  assert.match(getAssociateRoleBySlug("inland-transportation").availableNow.map((item) => item.solution).join(" "), /bid/i);
  assert.match(getAssociateRoleBySlug("quality-testing-labs").availableNow.map((item) => item.solution).join(" "), /sample|testing/i);
  assert.match(getAssociateRoleBySlug("finance-partners").collaborationOpportunities.map((item) => item.solution).join(" "), /diligence|approval/i);
  assert.match(getAssociateRoleBySlug("insurance-partners").collaborationOpportunities.map((item) => item.solution).join(" "), /underwriting|policy/i);
  assert.match(getAssociateRoleBySlug("agritech-companies").collaborationOpportunities.map((item) => item.solution).join(" "), /pre-trade|traceability|technology/i);
});

test("inland transportation explains the complete provider journey", () => {
  const journey = getAssociateRoleBySlug("inland-transportation").serviceJourney;
  assert.ok(journey, "inland transportation must have a dedicated service journey");
  assert.ok(journey.steps.length >= 8, "journey should cover the end-to-end transport process");
  assert.match(journey.steps.map((step) => `${step.title} ${step.description}`).join(" "), /register/i);
  assert.match(journey.steps.map((step) => `${step.title} ${step.description}`).join(" "), /bid/i);
  assert.match(journey.steps.map((step) => `${step.title} ${step.description}`).join(" "), /pickup/i);
  assert.match(journey.steps.map((step) => `${step.title} ${step.description}`).join(" "), /transit/i);
  assert.match(journey.steps.map((step) => `${step.title} ${step.description}`).join(" "), /proof of delivery/i);
});

test("functional groups contain every role exactly once in the intended order", () => {
  const groupedSlugs = associateRoleGroups.flatMap((group) => getAssociateRolesByGroup(group.key).map((role) => role.slug));
  assert.deepEqual(groupedSlugs, associateRoleSlugs);
  assert.deepEqual(Object.fromEntries(associateRoleGroups.map((group) => [group.key, getAssociateRolesByGroup(group.key).map((role) => role.slug)])), expectedGroups);
});
