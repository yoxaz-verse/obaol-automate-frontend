import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const page = fs.readFileSync(new URL("../src/components/dashboard/ProductBiddingWorkspace.tsx", import.meta.url), "utf8");
const buyerPage = fs.readFileSync(new URL("../src/app/dashboard/requirements/purchases/[id]/page.tsx", import.meta.url), "utf8");
const legacyPage = fs.readFileSync(new URL("../src/app/dashboard/bidding/my/page.tsx", import.meta.url), "utf8");
const requirements = fs.readFileSync(new URL("../src/app/dashboard/requirements/page.tsx", import.meta.url), "utf8");
const access = fs.readFileSync(new URL("../src/utils/dashboardAccess.ts", import.meta.url), "utf8");
const sidebar = fs.readFileSync(new URL("../src/utils/utils.tsx", import.meta.url), "utf8");
const dashboardNav = fs.readFileSync(new URL("../src/utils/dashboardNav.ts", import.meta.url), "utf8");

test("buyer requests live under Requirements and seller opportunities have their own navigation", () => {
  assert.match(access, /path: "\/dashboard\/bidding"/);
  assert.match(access, /path: "\/dashboard\/requirements\/purchases"/);
  assert.doesNotMatch(access, /path: "\/dashboard\/bidding\/my"[^\n]*nav: true/);
  assert.match(sidebar, /link: "\/dashboard\/bidding"/);
  assert.doesNotMatch(sidebar, /link: "\/dashboard\/bidding\/my"/);
  assert.match(requirements, /apiRoutes.requirements.workspace/);
  assert.doesNotMatch(requirements, /Requirements views/);
  assert.match(legacyPage, /redirect\("\/dashboard\/requirements"\)/);
});

test("bidding workspace fixes the seller page and buyer page to separate modes", () => {
  assert.match(page, /Offer identities and prices unlock only after closing/);
  assert.match(page, /key="available" title="Open"/);
  assert.match(page, /key="participating" title="My Offers"/);
  assert.match(page, /key="history" title="Closed"/);
  assert.match(page, /Create buying requirement/);
  assert.match(page, /Variant \/ Grade/);
  assert.match(page, /productVariant/);
  assert.match(page, /isDismissable=\{false\}/);
  assert.match(page, /Review draft/);
  assert.match(page, /Confirm enquiry/);
  assert.match(page, /Open now/);
  assert.match(page, /Schedule for later/);
  assert.match(page, /Delivery must be on a later day than closing/);
  assert.match(page, /detectOffPlatformDisclosure/);
  assert.match(page, /role="alert"/);
  assert.match(page, /maxListboxHeight=\{224\}/);
  assert.match(buyerPage, /fixedMode="buyer"/);
});

test("buying request catalog pickers use controlled debounced server search", () => {
  assert.match(page, /useDebouncedValue\(productSearch\.trim\(\), 300\)/);
  assert.match(page, /useDebouncedValue\(variantSearch\.trim\(\), 300\)/);
  assert.match(page, /queryKey: \["bidding-products", debouncedProductSearch\]/);
  assert.match(page, /queryKey: \["bidding-product-variants", draft\.product, debouncedVariantSearch\]/);
  assert.match(page, /search: debouncedProductSearch/);
  assert.match(page, /product: draft\.product/);
  assert.match(page, /search: debouncedVariantSearch/);
  assert.match(page, /inputValue=\{productSearch\}/);
  assert.match(page, /inputValue=\{variantSearch\}/);
  assert.match(page, /clearProductSelection\(\)/);
  assert.match(page, /variantInputRef\.current\?\.blur\(\)/);
  assert.match(page, /productInputRef\.current\?\.blur\(\)/);
  assert.match(page, /allowsCustomValue=\{false\}/);
});

test("buying request catalog selection is owned by selection events", () => {
  assert.match(page, /const handleProductInputChange = \(value: string\) => \{\s*setProductSearch\(value\);\s*\};/);
  assert.match(page, /if \(key == null\) \{\s*clearProductSelection\(\);\s*return;/);
  assert.match(page, /productChanged[\s\S]*productVariant: ""/);
  assert.match(page, /const handleVariantInputChange = \(value: string\) => \{\s*setVariantSearch\(value\);\s*\};/);
  assert.match(page, /if \(key == null\) \{\s*setDraft\(\(current: any\) => \(\{ \.\.\.current, productVariant: "" \}\)\);/);
  assert.doesNotMatch(page, /productInputRef\.current\?\.blur\(\);\s*clearCreateFieldError\("product"\)/);
  assert.doesNotMatch(page, /variantInputRef\.current\?\.blur\(\);\s*clearCreateFieldError\("productVariant"\)/);
  assert.match(page, /isLoading=\{Boolean\(draft\.product\) && variantSearchPending\}/);
});

test("buying request modal exposes useful catalog states and flat surfaces", () => {
  assert.match(page, /Searching products\.\.\./);
  assert.match(page, /Unable to load products\./);
  assert.match(page, /No matching products found/);
  assert.match(page, /Searching variants\.\.\./);
  assert.match(page, /Unable to load variants\./);
  assert.match(page, /No matching variants found/);
  assert.match(page, /backdrop="opaque"/);
  assert.match(page, /base: "border border-default-200 bg-content1 shadow-none/);
  assert.match(page, /content: "border border-default-200 bg-content1 shadow-none/);
});

test("buyer-priority navigation and admin ownership controls are explicit", () => {
  assert.match(dashboardNav, /sought\.has\("buyer"\)[\s\S]*?"\/dashboard\/requirements"/);
  assert.match(page, /Request ownership/);
  assert.match(page, /productBiddingRoutes\.buyerContacts/);
  assert.match(page, /buyerCompany, buyer: buyerContact/);
  assert.match(page, /Select an approved buyer contact/);
  assert.match(page, /Manage trade listings/);
  assert.match(page, /requestKey: requestKey.current/);
  assert.match(page, /Use suggested title/);
  assert.match(page, /!draft.specifications.trim\(\)/);
  assert.match(page, /label="Delivery PIN code"/);
  assert.match(page, /Submitting…/);
  assert.doesNotMatch(page, /productBiddingRoutes\.publish\(created/);
});
