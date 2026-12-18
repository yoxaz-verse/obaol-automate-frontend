import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const page = readFileSync(new URL("../src/app/dashboard/requirements/new/page.tsx", import.meta.url), "utf8");
const compactStyles = readFileSync(new URL("../src/app/dashboard/requirements/new/compact.css", import.meta.url), "utf8");

test("requirement wizard supports automatic and persisted density", () => {
  assert.match(page, /obaol:requirement-wizard-density/);
  assert.match(page, /\(max-width: 1535px\), \(max-height: 900px\)/);
  assert.match(page, /window\.matchMedia\(COMPACT_VIEWPORT_QUERY\)/);
  assert.match(page, /media\.addEventListener\("change", syncViewportDensity\)/);
  assert.match(page, /window\.localStorage\.setItem\(DENSITY_STORAGE_KEY, next\)/);
});

test("requirement wizard exposes an accessible compact layout control", () => {
  assert.match(page, /data-requirement-density=\{compact \? "compact" : "comfortable"\}/);
  assert.match(page, /aria-label=\{`Switch to \$\{compact \? "comfortable" : "compact"\} layout`\}/);
  assert.match(page, /onPress=\{toggleDensity\}/);
  assert.match(page, /compact \? "Comfortable" : "Compact"/);
});

test("compact density reduces wizard cards, panels, and summary spacing", () => {
  assert.match(page, /compact \? "sm:min-h-52 sm:rounded-2xl sm:p-5" : "sm:min-h-72 sm:rounded-\[2rem\] sm:p-7"/);
  assert.match(page, /compact \? "gap-4 xl:grid-cols-\[1fr_280px\]" : "gap-8 xl:grid-cols-\[1fr_330px\]"/);
  assert.match(compactStyles, /main \.p-6/);
  assert.match(compactStyles, /main \.md\\:p-8/);
  assert.match(compactStyles, /aside \.space-y-4/);
});

test("mobile journey choices use compact accessible selection rows", () => {
  assert.match(page, /aria-pressed=\{isSelected\}/);
  assert.match(page, /min-h-\[84px\]/);
  assert.match(page, /items-center gap-3 sm:flex-col/);
  assert.match(page, /line-clamp-2[\s\S]*sm:line-clamp-none/);
  assert.match(page, /isSelected \?\s*<LuCheck\s*\/>\s*:\s*<LuArrowRight\s*\/>/);
  assert.match(page, /hidden items-center gap-2[\s\S]*sm:flex/);
});

test("product inquiries start with catalog-aware details and retain custom values", () => {
  assert.match(page, /\/catalog\/products\/search/);
  assert.match(page, /fetchCatalogHierarchyOptions/);
  assert.match(page, /allowsCustomValue/);
  assert.match(page, /productId: match\.product\.id/);
  assert.match(page, /variantId: match\.id/);
  assert.match(page, /\{productBriefFields\}[\s\S]*Trade type/);
});

test("product inquiry suggestions stop after manual edits and require quantity", () => {
  assert.match(page, /!titleEdited[\s\S]*setTitle\(suggestedTitle\)/);
  assert.match(page, /!descriptionEdited[\s\S]*setDescription\(suggestedDescription\)/);
  assert.match(page, /setTitleEdited\(true\)/);
  assert.match(page, /setDescriptionEdited\(true\)/);
  assert.match(page, /Number\(product\.quantity\) > 0/);
  assert.match(page, /product\.unit\.trim\(\)/);
});
