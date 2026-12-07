import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formatEntitlement, formatTierRange } from "../src/features/trade-score/adminGuide.ts";

test("formats bounded and open-ended tier ranges", () => {
  assert.equal(formatTierRange({ minScore: 250, maxScore: 499 }), "250–499");
  assert.equal(formatTierRange({ minScore: 750, maxScore: null }), "750+");
});

test("formats entitlement booleans, limits, percentages, and unlimited values", () => {
  assert.deepEqual(formatEntitlement("selling.publish", true), { label: "Publish selling rates", value: "Unlocked" });
  assert.equal(formatEntitlement("payments.custom_terms", false).value, "Locked");
  assert.equal(formatEntitlement("selling.live_listing_limit", 5).value, "5");
  assert.equal(formatEntitlement("selling.rate_deviation_percent", 5).value, "5%");
  assert.equal(formatEntitlement("trading.concurrent_deal_limit", -1).value, "Unlimited");
});

test("admin page renders the backend guide without replacing existing controls", () => {
  const source = readFileSync("src/app/dashboard/trade-score/page.tsx", "utf8");
  for (const text of ["scoringGuide", "How the Trade Score works", "Standard access", "Accordion", "Save draft", "Publish &amp; rebuild", "Recalculate all", "Audited adjustment"]) assert.ok(source.includes(text), `${text} should remain visible`);
  assert.match(source, /component\.parameters/);
  assert.match(source, /component\.calculation/);
  assert.match(source, /component\.specialCases/);
  assert.match(source, /guide\.rules\.activityWindowDays/);
  assert.match(source, /guide\.rules\.rateBenchmarkWindowDays/);
  assert.match(source, /guide\.rules\.rateGoodDeviationPercent/);
  assert.doesNotMatch(source, /Score range 250|activity window[^\n]*90|maximum deviation[^\n]*15/i);
});
