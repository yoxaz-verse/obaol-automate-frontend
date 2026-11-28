import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

test("associate onboarding keeps company search behind a three-character query", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const service = read("../../obaol-automate-backend/src/services/authService.ts");
  assert.equal(form.includes("debouncedCompanySearch.length >= 3"), true);
  assert.equal(form.includes("Type at least 3 letters to search"), true);
  assert.equal(form.includes("isOpen={isCompanySearchOpen && canShowCompanySearchResults}"), true);
  assert.equal(form.includes("normalizedCompanySearch.length < 3"), true);
  assert.equal(service.includes("if (query.length < 3)"), true);
  assert.equal(service.includes(".limit(20)"), true);
});

test("associate company onboarding guides independent users to the Operator role", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  for (const token of [
    "Not representing a company?",
    "joining an existing company or registering a business",
    "the Operator role may be a better fit",
    'href="/roles/operator"',
    'target="_blank"',
    'rel="noopener noreferrer"',
    "Explore the Operator role",
  ]) assert.equal(form.includes(token), true, `missing Operator guidance token: ${token}`);
});

test("associate onboarding scopes a single blue focus treatment to its fields", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const styles = read("../src/app/globals.css");
  assert.equal(form.includes("associate-onboarding-form"), true);
  assert.equal(styles.includes("--associate-focus: #006fee"), true);
  assert.equal(styles.includes(".associate-onboarding-form :is(input, textarea):focus-visible"), true);
  assert.equal(styles.includes('[data-slot="input-wrapper"]'), true);
});

test("associate onboarding shows password requirements before submission", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  assert.equal(form.includes('aria-label="Password requirements"'), true);
  assert.equal(form.includes("ASSOCIATE_PASSWORD_REQUIREMENTS.map"), true);
  assert.equal(form.includes("isRepeatedDigitPhone(primaryPhone.national)"), true);
  assert.equal(form.includes("isRepeatedDigitPhone(companyPrimaryPhone.national)"), true);
});

test("associate onboarding requires legal consent before leaving the profile step", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  for (const token of [
    "hasAcceptedLegalTerms",
    "if (!hasAcceptedLegalTerms)",
    "stepErrors.legalConsent",
    "I agree to the",
    'href="/terms-and-conditions"',
    'href="/privacy-policy"',
    'target="_blank"',
  ]) assert.equal(form.includes(token), true, `missing ${token}`);

  assert.equal(form.includes("formData.hasAcceptedLegalTerms"), false);
  assert.equal(form.includes("payload.hasAcceptedLegalTerms"), false);
});

test("associate onboarding marks validated fields as required and leaves optional fields optional", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const phoneField = read("../src/components/form/PhoneField.tsx");

  for (const requiredField of [
    'label="Full Name"\n                    isRequired',
    'label="Email Address"\n                      isRequired',
    'label="Find Company"\n                            isRequired',
    'label="Legal Company Name"\n                            isRequired',
    'label="Corporate Email"\n                            isRequired',
    'label="Registered Office Address"\n                            isRequired',
    'label="Tax/Legal ID"\n                                isRequired',
    'label="Legal Information"\n                                isRequired',
    'label="Home Address"\n                        isRequired',
    'isRequired={filteredCompanyDivisions.length > 0}',
    'What your company provides',
    'What your company is seeking',
  ]) assert.equal(form.includes(requiredField), true, `missing required marker for ${requiredField}`);

  assert.equal(phoneField.includes("isRequired?: boolean"), true);
  assert.equal(phoneField.includes("isRequired={isRequired}"), true);
  assert.equal(phoneField.includes("showVisualLabel?: boolean"), true);
  assert.equal(phoneField.includes("showVisualLabel = true"), true);
  assert.equal(phoneField.includes("label && showVisualLabel"), true);
  assert.match(form, /data-onboarding-phone-label[\s\S]*Primary Phone Number[\s\S]*showVisualLabel=\{false\}/);
  assert.match(form, /data-onboarding-phone-label[\s\S]*Secondary Phone \(Optional\)[\s\S]*showVisualLabel=\{false\}/);
  assert.match(form, /label="Primary Phone Number"[\s\S]*isRequired[\s\S]*showVisualLabel=\{false\}/);
  for (const optionalLabel of [
    "Secondary Phone (Optional)",
    "GSTIN Number (Optional)",
    "IEC Code (Optional)",
    "CIN (Optional)",
    "Pincode (Optional)",
    "Verification Notes",
  ]) {
    assert.equal(form.includes(`label=\"${optionalLabel}\"\n                            isRequired`), false, `${optionalLabel} must remain optional`);
  }
});

test("associate onboarding captures independent provided and sought capability profiles", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const descriptions = read("../src/utils/companyFunctionDescriptions.ts");
  for (const token of [
    "What your company provides",
    "What your company is seeking",
    "providedFunctionIds",
    "soughtFunctionIds",
    "providedFunctionPriorities",
    "soughtFunctionPriorities",
  ]) assert.equal(form.includes(token), true, `missing ${token}`);
  assert.equal(form.includes("Type of Entity"), false);
  assert.equal(form.includes('buyer: <LuShoppingBag />'), true);
  assert.equal(form.includes('seller: <LuStore />'), true);
  assert.equal(form.includes('className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"'), true);
  assert.equal(form.includes("Select 1–6 in each section"), true);
  assert.equal(form.includes('href="/dashboard/company"'), true);
  assert.equal(form.includes("getCompanyFunctionPerspectiveDescription(fn?.slug, kind, fn?.description)"), true);
  for (const slug of ["buyer", "seller", "agritech-companies", "packaging", "testing", "warehouse-storage", "finance-risk", "importing-to-india", "exporting-from-india", "freight-forwarding", "inland-logistics"]) {
    assert.equal(descriptions.includes(`${slug}:`) || descriptions.includes(`${JSON.stringify(slug)}:`), true, `missing perspective copy for ${slug}`);
  }
  assert.equal(descriptions.includes('provided: "We purchase commodities or products from suppliers."'), true);
  assert.equal(descriptions.includes('sought: "We want to connect with buyers for our products."'), true);
});

test("associate onboarding removes duplicate participation modes", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  assert.equal(form.includes("How will your company participate?"), false);
  assert.equal(form.includes("tradeMode:"), false);
  assert.equal(form.includes('"importing-to-india"'), true);
  assert.equal(form.includes('"exporting-from-india"'), true);
  assert.equal(form.includes("TbPackageImport"), true);
  assert.equal(form.includes("TbPackageExport"), true);
  assert.equal(form.includes('grid grid-cols-1 gap-2.5 sm:grid-cols-2'), true);
  assert.equal(form.includes("Make priority"), false);
  assert.equal(form.includes("Remove priority"), false);
  assert.equal(form.includes("Your first three choices become priorities"), true);
});

test("Associate and Operator onboarding share readable progress and compact referral controls", () => {
  const associate = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const operator = read("../src/components/onboarding/OperatorOnboardingForm.tsx");
  const shared = read("../src/components/onboarding/OnboardingUI.tsx");
  const styles = read("../src/app/globals.css");
  for (const source of [associate, operator]) {
    assert.equal(source.includes("<OnboardingProgress"), true);
    assert.equal(source.includes("<ReferralCodeField"), true);
    assert.equal(source.includes("onboarding-form"), true);
    assert.equal(source.includes("onboarding"), true);
  }
  assert.equal(shared.includes("Step {currentStep} of {labels.length}"), true);
  assert.equal(shared.includes("maxLength={8}"), true);
  assert.equal(styles.includes(".onboarding-referral__field { width: 13rem"), true);
  assert.equal(styles.includes(".onboarding-referral__field { width: 100%"), true);
  assert.equal(styles.includes("font-size: 1rem !important"), true);
  assert.equal(styles.includes("--onboarding-control-height: 2.75rem"), true);
  assert.equal(styles.includes("--onboarding-control-height: 3rem"), true);
});

test("onboarding uses concise step purposes and optional contextual guidance", () => {
  const associate = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const operator = read("../src/components/onboarding/OperatorOnboardingForm.tsx");
  const layout = read("../src/components/Auth/AuthLayout.tsx");
  const dashboardPage = read("../src/app/dashboard/onboarding/page.tsx");

  for (const purpose of [
    "Confirm your contact details so we can verify your account.",
    "Link an existing company or register the business you represent.",
    "Tell us what your company provides and seeks to improve discovery and personalization.",
    "Check the information below before sending it for verification.",
  ]) assert.equal(associate.includes(purpose), true, `missing Associate purpose: ${purpose}`);

  assert.equal(operator.includes("Secure your account and add a referral code if you have one."), true);
  assert.equal(operator.includes("Add your location and languages so OBAOL can prepare relevant work."), true);
  assert.equal(layout.includes('<details className="onboarding-mobile-guidance">'), true);
  assert.equal(layout.includes("!compact && !!leftPanel.guidanceSections?.length"), true);
  assert.equal(dashboardPage.includes("Complete your OBAOL setup"), false);
  assert.equal(associate.includes("Why this process matters"), false);
  assert.equal(operator.includes("Why this process matters"), false);
});

test("onboarding uses the compact shared workspace and grouped Associate profile fields", () => {
  const associate = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const layout = read("../src/components/Auth/AuthLayout.tsx");
  const shared = read("../src/components/onboarding/OnboardingUI.tsx");
  const styles = read("../src/app/globals.css");

  for (const token of ["onboarding-embedded-grid", "onboarding-guidance-panel", "onboarding-workspace-card", "onboarding-workspace-header"]) {
    assert.equal(layout.includes(token), true, `missing compact shell token: ${token}`);
    assert.equal(styles.includes(`.${token}`), true, `missing compact shell style: ${token}`);
  }
  for (const section of ["Identity", "Contact details", "Account security", "Final details"]) {
    assert.equal(associate.includes(`<h3>${section}</h3>`), true, `missing Associate section: ${section}`);
  }
  assert.equal(associate.includes('className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2"'), true);
  assert.equal(shared.includes('role="progressbar"'), true);
  assert.equal(styles.includes("@media (min-width: 1024px)"), true);
  assert.equal(styles.includes(".onboarding-mobile-guidance { display: none; }"), true);
});

test("operator onboarding uses a four-stage task-oriented flow with review", () => {
  const operator = read("../src/components/onboarding/OperatorOnboardingForm.tsx");
  const styles = read("../src/app/globals.css");
  for (const token of [
    '["Personal details", "Account security", "Work location", "Review"]',
    'currentStep === 4',
    "Review your details before sending your profile for approval.",
    "Where will you operate?",
    "Languages you can work in",
    "Check your operator profile below.",
    "operator-review-card",
    "goToStep(1)",
    "goToStep(2)",
    "goToStep(3)",
    'postData("/auth/onboarding", { role: "Operator", ...payload })',
  ]) assert.equal(operator.includes(token), true, `missing operator onboarding token: ${token}`);
  assert.equal(styles.includes(".operator-review-grid"), true);
  assert.equal(styles.includes("bottom: 0"), true);
  assert.equal(operator.includes("Linguistic Profile // Languages Known"), false);
  assert.equal(operator.includes('aria-label={showPassword ? "Hide password" : "Show password"}'), true);
});

test("authenticated onboarding locks the session login email without disabling it", () => {
  const associate = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const operator = read("../src/components/onboarding/OperatorOnboardingForm.tsx");
  const shared = read("../src/components/onboarding/OnboardingUI.tsx");
  const styles = read("../src/app/globals.css");

  for (const source of [associate, operator]) {
    assert.equal(source.includes("const isLoginEmailLocked = isOnboarding || googleSignUp"), true);
    assert.equal(source.includes("isReadOnly={isLoginEmailLocked}"), true);
    assert.equal(source.includes("isDisabled={isLoginEmailLocked}"), false);
    assert.equal(source.includes("email: user.email || prev.email || \"\""), true);
    assert.equal(source.includes("<LoginEmailIndicator />"), true);
    assert.equal(source.includes("description={isLoginEmailLocked ? LOGIN_EMAIL_HELP : undefined}"), true);
  }

  assert.equal(associate.includes("hydrated.email = user.email"), true);
  assert.equal(operator.includes("...(user?.email ? { email: user.email } : {})"), true);
  assert.equal(shared.includes("This email is linked to your account and cannot be changed during onboarding."), true);
  assert.equal(shared.includes("Login email"), true);
  assert.equal(styles.includes(".onboarding-form .onboarding-locked-field"), true);
  assert.equal(styles.includes("caret-color: transparent"), true);
});

test("capability priorities preserve ranking and automatically fill the first three slots", async () => {
  const { reconcileCompanyFunctionPriorities } = await import("../src/utils/companyFunctionPriorities.ts");
  assert.deepEqual(reconcileCompanyFunctionPriorities(["a"], []), ["a"]);
  assert.deepEqual(reconcileCompanyFunctionPriorities(["a", "b", "c", "d"], []), ["a", "b", "c"]);
  assert.deepEqual(reconcileCompanyFunctionPriorities(["a", "b", "c", "d"], ["c", "a", "b"]), ["c", "a", "b"]);
  assert.deepEqual(reconcileCompanyFunctionPriorities(["a", "c", "d"], ["a", "b", "c"]), ["a", "c", "d"]);
  assert.deepEqual(reconcileCompanyFunctionPriorities(["a", "c", "d", "b"], ["a", "c", "d"]), ["a", "c", "d"]);
});

test("My Company edits and submits split capability profiles", () => {
  const workspace = read("../src/app/dashboard/company/page.tsx");
  for (const token of [
    "requestedProvidedFunctionIds",
    "requestedSoughtFunctionIds",
    "requestedProvidedFunctionPriorities",
    "requestedSoughtFunctionPriorities",
    'renderRequestedProfile("provided")',
    'renderRequestedProfile("sought")',
  ]) assert.equal(workspace.includes(token), true, `missing ${token}`);
});

test("registration bootstrap excludes company types and the full company directory", () => {
  const options = read("../src/utils/registerOptions.ts");
  assert.equal(options.includes("existingCompanies"), false);
  assert.equal(options.includes("companyTypes"), false);
});

test("registration options reject an incomplete company-function taxonomy", () => {
  const service = read("../../obaol-automate-backend/src/services/authService.ts");
  assert.equal(service.includes("COMPANY_FUNCTION_TAXONOMY_INCOMPLETE"), true);
  assert.equal(service.includes("missingCompanyFunctionSlugs"), true);
});

test("Indian company onboarding captures optional verification identifiers", () => {
  const form = read("../src/components/onboarding/AssociateOnboardingForm.tsx");
  const approvals = read("../src/app/dashboard/approvals/page.tsx");
  const authService = read("../../obaol-automate-backend/src/services/authService.ts");
  const companyModel = read("../../obaol-automate-backend/src/database/models/associateCompany.ts");

  for (const token of [
    "companyGstin",
    "companyIecCode",
    "companyCin",
    "These details will be used to verify your company.",
    "GSTIN Number (Optional)",
    "IEC Code (Optional)",
    "CIN (Optional)",
    "maxLength={15}",
    "maxLength={10}",
    "maxLength={21}",
    "Verify GSTIN",
    "Use verified details",
    "gstVerificationProof",
    "isReadOnly={isGstinApplied}",
  ]) assert.equal(form.includes(token), true, `missing ${token}`);

  for (const token of ["iecCode", "cin"]) {
    assert.equal(authService.includes(token), true, `auth payload missing ${token}`);
    assert.equal(companyModel.includes(token), true, `company model missing ${token}`);
    assert.equal(approvals.includes(`row.${token}`), true, `approval UI missing ${token}`);
  }
});
