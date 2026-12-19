import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const detail = readFileSync(new URL("../src/app/dashboard/requirements/[id]/page.tsx", import.meta.url), "utf8");
const opportunities = readFileSync(new URL("../src/app/dashboard/requirements/opportunities/page.tsx", import.meta.url), "utf8");

test("requirement views omit empty-route placeholders", () => {
  for (const source of [detail, opportunities]) {
    assert.doesNotMatch(source, /Origin pending|Destination pending/);
    assert.match(source, /route\?\.from && route\?\.to/);
    assert.match(source, /Destination: \$\{route\.to\}/);
  }
});

test("requirement detail displays saved buying trade and budget context", () => {
  assert.match(detail, /row\.trade\?\.orderType/);
  assert.match(detail, /row\.trade\?\.buyerMarket/);
  assert.match(detail, /Budget:/);
});
