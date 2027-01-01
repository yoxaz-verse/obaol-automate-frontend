import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const page = fs.readFileSync(new URL("../src/components/dashboard/ProductBiddingWorkspace.tsx", import.meta.url), "utf8");
const form = fs.readFileSync(new URL("../src/components/dashboard/BuyingRequirementForm.tsx", import.meta.url), "utf8");
const createPage = fs.readFileSync(new URL("../src/app/dashboard/requirements/new/buy/page.tsx", import.meta.url), "utf8");
const chooser = fs.readFileSync(new URL("../src/app/dashboard/requirements/new/page.tsx", import.meta.url), "utf8");
const legacyPurchases = fs.readFileSync(new URL("../src/app/dashboard/requirements/purchases/page.tsx", import.meta.url), "utf8");
const nextConfig = fs.readFileSync(new URL("../next.config.mjs", import.meta.url), "utf8");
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
  assert.match(form, /Create buying requirement/);
  assert.match(form, /Variant \/ Grade/);
  assert.match(form, /productVariant/);
  assert.match(page, /Review draft/);
  assert.match(page, /Confirm enquiry/);
  assert.match(form, /Open now/);
  assert.match(form, /Schedule for later/);
  assert.match(form, /Delivery must be on a later day than closing/);
  assert.match(form, /detectOffPlatformDisclosure/);
  assert.match(form, /role="alert"/);
  assert.match(form, /maxListboxHeight=\{224\}/);
  assert.match(buyerPage, /fixedMode="buyer"/);
});

test("buying request catalog pickers use controlled debounced server search", () => {
  assert.match(form, /useDebouncedValue\(productSearch\.trim\(\), 300\)/);
  assert.match(form, /useDebouncedValue\(variantSearch\.trim\(\), 300\)/);
  assert.match(form, /queryKey: \["bidding-products", debouncedProductSearch\]/);
  assert.match(form, /queryKey: \["bidding-product-variants", draft\.product, debouncedVariantSearch\]/);
  assert.match(form, /search: debouncedProductSearch/);
  assert.match(form, /product: draft\.product/);
  assert.match(form, /search: debouncedVariantSearch/);
  assert.match(form, /inputValue=\{productSearch\}/);
  assert.match(form, /inputValue=\{variantSearch\}/);
  assert.match(form, /clearProductSelection\(\)/);
  assert.match(form, /variantInputRef\.current\?\.blur\(\)/);
  assert.match(form, /productInputRef\.current\?\.blur\(\)/);
  assert.match(form, /allowsCustomValue=\{false\}/);
});

test("buying request catalog selection is owned by selection events", () => {
  assert.match(form, /const handleProductInputChange = \(value: string\) => \{\s*setProductSearch\(value\);\s*\};/);
  assert.match(form, /if \(key == null\) \{\s*clearProductSelection\(\);\s*return;/);
  assert.match(form, /productChanged[\s\S]*productVariant: ""/);
  assert.match(form, /const handleVariantInputChange = \(value: string\) => \{\s*setVariantSearch\(value\);\s*\};/);
  assert.match(form, /if \(key == null\) \{\s*setDraft\(\(current: any\) => \(\{ \.\.\.current, productVariant: "" \}\)\);/);
  assert.doesNotMatch(form, /productInputRef\.current\?\.blur\(\);\s*clearCreateFieldError\("product"\)/);
  assert.doesNotMatch(form, /variantInputRef\.current\?\.blur\(\);\s*clearCreateFieldError\("productVariant"\)/);
  assert.match(form, /isLoading=\{Boolean\(draft\.product\) && variantSearchPending\}/);
});

test("buying requirement page exposes catalog states and uses page scrolling", () => {
  assert.match(createPage, /<BuyingRequirementForm \/>/);
  assert.match(form, /<form noValidate/);
  assert.doesNotMatch(form, /<Modal|scrollBehavior=/);
  assert.match(form, /Searching products\.\.\./);
  assert.match(form, /Unable to load products\./);
  assert.match(form, /No matching products found/);
  assert.match(form, /Searching variants\.\.\./);
  assert.match(form, /Unable to load variants\./);
  assert.match(form, /No matching variants found/);
});

test("buying creation links use the dedicated Requirements page", () => {
  const path = "/dashboard/requirements/new/buy";
  assert.equal(chooser.split(`router.push("${path}")`).length - 1, 2);
  assert.ok(legacyPurchases.includes(path));
  assert.ok(nextConfig.includes(`destination: "${path}"`));
  assert.ok(access.includes(`path: "${path}"`));
  assert.doesNotMatch(chooser, /showBuyingForm|openCreate/);
});

test("buyer-priority navigation and admin ownership controls are explicit", () => {
  assert.match(dashboardNav, /sought\.has\("buyer"\)[\s\S]*?"\/dashboard\/requirements"/);
  assert.match(form, /Request ownership/);
  assert.match(form, /productBiddingRoutes\.buyerContacts/);
  assert.match(form, /buyerCompany, buyer: buyerContact/);
  assert.match(form, /Select an approved buyer contact/);
  assert.match(page, /Manage trade listings/);
  assert.match(form, /requestKey: requestKey.current/);
  assert.match(form, /Use suggested title/);
  assert.match(form, /!draft.specifications.trim\(\)/);
  assert.match(form, /label="Delivery PIN code"/);
  assert.match(form, /Submitting…/);
  assert.doesNotMatch(form, /productBiddingRoutes\.publish\(created/);
});
