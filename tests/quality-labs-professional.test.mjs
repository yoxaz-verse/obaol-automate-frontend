import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { whatsappHref } from "../src/types/labProfile.ts";

const directoryPath = new URL("../src/components/partners/LabDirectory.tsx", import.meta.url);
const controlsPath = new URL("../src/components/partners/DirectoryControls.tsx", import.meta.url);
const wizardPath = new URL("../src/app/dashboard/quality-labs/location/page.tsx", import.meta.url);
const searchablePath = new URL("../src/components/ui/SearchableSelect.tsx", import.meta.url);
const mapPath = new URL("../src/components/Labs/QualityLabsMap.tsx", import.meta.url);
const myLabsPath = new URL("../src/app/dashboard/quality-labs/my/page.tsx", import.meta.url);
const contactPath = new URL("../src/utils/labContact.ts", import.meta.url);
const detailPath = new URL("../src/app/dashboard/quality-labs/[id]/page.tsx", import.meta.url);
const approvalPath = new URL("../src/components/dashboard/Approvals/LabApprovalQueues.tsx", import.meta.url);
const locationPickerPath = new URL("../src/components/Warehouse/WarehouseLocationPicker.tsx", import.meta.url);

test("lab directory toggles between map and card views with distinct empty states", async () => {
  const source = await readFile(directoryPath, "utf8");
  assert.match(source, /payload\.markers/);
  const controls = await readFile(controlsPath, "utf8");
  assert.match(source, /useState<DirectoryView>\("map"\)/);
  assert.match(controls, /label: "Map view"/);
  assert.match(controls, /label: "Card view"/);
  assert.match(controls, /aria-pressed=\{view === value\}/);
  assert.match(source, /viewMode === "map" \? <>/);
  assert.match(source, /<QualityLabsMap/);
  assert.match(source, /labs\.map/);
  assert.match(controls, /view === value \? "primary" : "default"/);
  assert.match(source, /No labs match these filters/);
  assert.match(source, /No published labs are available yet/);
  assert.match(source, /Map location not supplied/);
});

test("lab filters are compact, accessible, and collapse after applying", async () => {
  const source = await readFile(directoryPath, "utf8");
  const controls = await readFile(controlsPath, "utf8");
  assert.match(source, /<DirectoryFilters/);
  assert.match(source, /updateResults\(filters, 1\)/);
  assert.match(controls, /aria-expanded=\{open\}/);
  assert.match(controls, /aria-controls=\{id\}/);
  assert.match(controls, /open \? "Close filters" : "Open filters"/);
  assert.match(controls, /\{count\} active/);
  assert.match(controls, /await onApply\(\) !== false\) setOpen\(false\)/);
});

test("lab controls are searchable, multi-selectable and accessible", async () => {
  const source = await readFile(searchablePath, "utf8");
  assert.match(source, /Search options/);
  assert.match(source, /Select all/);
  assert.match(source, /role="listbox"/);
  assert.match(source, /aria-multiselectable/);
  assert.match(source, /aria-label=\{label\}/);
  assert.match(source, /getBoundingClientRect\(\)\.width/);
  assert.match(source, /width: menuWidth/);
  const selectedChips = source.indexOf("{multiple && selected.length ? (");
  const selectTrigger = source.indexOf("<Popover");
  assert.notEqual(selectedChips, -1);
  assert.notEqual(selectTrigger, -1);
  assert.equal(selectedChips < selectTrigger, true, "selected chips should render above the select field");
});

test("wizard uses searchable fields and direct taxonomy creation", async () => {
  const [source, locationPicker] = await Promise.all([readFile(wizardPath, "utf8"), readFile(locationPickerPath, "utf8")]);
  assert.doesNotMatch(source, /SearchableSelect label="Physical country"/);
  assert.doesNotMatch(source, /<Input label="State \/ region"/);
  assert.doesNotMatch(source, /<Input label="City \/ district"/);
  assert.doesNotMatch(source, /<Input label="Street address"/);
  assert.match(source, /SearchableSelect label="Target countries"/);
  assert.match(source, /Add \{requestModal\.kind\.toLowerCase\(\)\}/);
  assert.match(source, /Add and select/);
  assert.match(source, /Country product coverage/);
  assert.doesNotMatch(source, /Request missing option/);
  assert.doesNotMatch(source, /window\.prompt/);
  assert.match(source, /sticky bottom-3/);
  assert.match(source, /WhatsApp number is the same as primary phone/);
  assert.match(source, /Skip optional step/);
  assert.match(source, /autoFocus/);
  assert.match(source, /Manage products/);
  assert.match(source, /Copy setup/);
  assert.match(source, /Products to remove/);
  assert.match(source, /Existing products in those countries will be kept/);
  assert.match(source, /No country coverage added yet/);
  assert.match(source, /No matching country coverage/);
  assert.doesNotMatch(source, /Manage assignments/);
  assert.doesNotMatch(source, /Countries to manage/);
  assert.doesNotMatch(source, /Configured source country/);
  assert.doesNotMatch(source, /<Accordion/);
  assert.match(source, /Exact laboratory location/);
  assert.match(source, /aria-label="Search address or place"/);
  assert.match(source, /onSubmit=.*searchAddressOnMap/);
  assert.match(source, /Enter an address or place to search the map/);
  assert.match(source, /markerVariant="lab"/);
  assert.match(source, /Use current location/);
  assert.match(source, /locationConfirmed/);
  assert.match(source, /physicalCountryId: matchedCountry\._id, state: details\.state, city: details\.city, address: details\.label/);
  assert.doesNotMatch(source, /current\.state \|\| details\.state/);
  assert.match(source, /country-unavailable/);
  assert.match(source, /We could not resolve this point to a supported country and address/);
  assert.match(source, /Select the laboratory’s exact location on the map before continuing/);
  assert.match(source, /location: locationConfirmed \? profile\.location : undefined/);
  assert.match(locationPicker, /markerVariant\?: "warehouse" \| "lab"/);
  assert.match(locationPicker, /markerVariant = "warehouse"/);
  assert.match(locationPicker, /LuFlaskConical/);
  assert.match(locationPicker, /lab-location-pin__shape/);
});

test("lab location surfaces prefer the map-resolved label while retaining legacy fallbacks", async () => {
  const [directory, myLabs, detail] = await Promise.all([readFile(directoryPath, "utf8"), readFile(myLabsPath, "utf8"), readFile(detailPath, "utf8")]);
  assert.match(directory, /profile\.location\?\.label \|\|/);
  assert.match(myLabs, /profile\.location\?\.label \|\|/);
  assert.match(detail, /profile\.location\?\.label \|\|/);
  assert.match(directory, /searchable\("Physical country"/);
  assert.match(directory, /label="State \/ region"/);
  assert.match(directory, /label="City \/ district"/);
});

test("admin selects a company before viewing or changing its shared lab panel", async () => {
  const source = await readFile(wizardPath, "utf8");
  assert.match(source, /SearchableSelect label="Associate company to manage"/);
  assert.match(source, /Select an associate company/);
  assert.match(source, /draftQuery\.data\?\.draft \|\| draftQuery\.data\?\.published/);
  assert.match(source, /resetWizard\(\); setCompanyId/);
  assert.match(source, /Select an associate company before saving/);
  assert.match(source, /Select an associate company before submitting/);
  assert.match(source, /isDisabled=\{isAdmin && !companyId\}/);
  assert.match(source, /Loading the lab profile/);
  assert.match(source, /Unable to load the lab profile/);
});

test("new lab submission preserves a created draft for safe retry", async () => {
  const source = await readFile(wizardPath, "utf8");
  assert.match(source, /createdLabRef/);
  assert.match(source, /rememberCreatedLab\(row\)/);
  assert.match(source, /router\.replace\(`\/dashboard\/quality-labs\/my\/\$\{created\.id\}/);
  assert.match(source, /if \(!createdNow\).*mineDraft\(targetId\)/s);
  assert.match(source, /Your lab draft was saved, but it could not be submitted\. Please retry\./);
});

test("lab contacts expose safe explicit WhatsApp actions", async () => {
  const [directory, map] = await Promise.all([readFile(directoryPath, "utf8"), readFile(mapPath, "utf8")]);
  assert.equal(whatsappHref("+91 98765-43210"), "https://wa.me/919876543210");
  assert.equal(whatsappHref("not-a-number"), undefined);
  assert.equal(whatsappHref("123"), undefined);
  assert.match(directory, />Call<\/Button>.*>WhatsApp<\/Button>.*>Email<\/Button>/s);
  assert.match(map, /aria-label="Call lab"/);
  assert.match(map, /aria-label="Chat on WhatsApp"/);
  assert.match(map, /aria-label="Email lab"/);
});

test("lab map fits all markers when no search point is active", async () => {
  const source = await readFile(mapPath, "utf8");
  assert.match(source, /function FitLabBounds/);
  assert.match(source, /map\.fitBounds/);
  assert.match(source, /Requires mapping/);
});

test("public lab descriptions remain visible across creation, search, map, and details", async () => {
  const [directory, wizard, map, detail] = await Promise.all([
    readFile(directoryPath, "utf8"),
    readFile(wizardPath, "utf8"),
    readFile(mapPath, "utf8"),
    readFile(detailPath, "utf8"),
  ]);
  assert.match(wizard, /label="Public description"/);
  assert.match(wizard, /minRows=\{5\}/);
  assert.match(wizard, /Paragraphs and line breaks will be preserved/);
  assert.match(directory, /Search names, descriptions, cities, or addresses/);
  assert.match(directory, /expandedDescriptions/);
  assert.match(directory, /aria-expanded=\{descriptionExpanded\}/);
  assert.match(directory, /Show less/);
  assert.match(directory, /Show more/);
  assert.match(directory, /whitespace-pre-wrap break-words/);
  assert.match(map, /summary\?: string/);
  assert.match(map, /lab\.summary \|\| "No public description provided\."/);
  assert.match(map, /max-h-28 overflow-y-auto whitespace-pre-wrap/);
  assert.match(map, /View full profile/);
  assert.match(detail, /About this laboratory/);
  assert.match(detail, /whitespace-pre-wrap break-words/);
  assert.match(detail, /profile\.summary \|\| "No public description provided\."/);
});

test("My Lab lists multiple profiles and only exposes aggregate contact counts", async () => {
  const source = await readFile(myLabsPath, "utf8");
  assert.match(source, /apiRoutes\.labProfiles\.mine/);
  assert.match(source, /addLabUrl = `\/dashboard\/quality-labs\/location/);
  assert.match(source, />Add Lab<\/AppButton>/);
  assert.match(source, /mineArchive/);
  assert.match(source, /mineRestore/);
  assert.match(source, /rows\.map/);
  assert.match(source, /metrics\.PHONE/);
  assert.match(source, /metrics\.WHATSAPP/);
  assert.match(source, /metrics\.EMAIL/);
  assert.doesNotMatch(source, /viewerEmail|viewerPhone|viewerName/);
});

test("lab review tracking exposes milestones, delay help, and configurable admin SLA", async () => {
  const [mine, approvals] = await Promise.all([readFile(myLabsPath, "utf8"), readFile(approvalPath, "utf8")]);
  assert.match(mine, /Review status and timeline/);
  assert.match(mine, /businessDaysPending/);
  assert.match(mine, /reviewTargetAt/);
  assert.match(mine, /isReviewOverdue/);
  assert.match(mine, /\/dashboard\/customer-support/);
  assert.match(mine, /Changes requested/);
  assert.match(approvals, /Review target \(business days\)/);
  assert.match(approvals, /apiRoutes\.labProfiles\.reviewConfig/);
  assert.match(approvals, /Overdue lab reviews/);
});

test("all public lab contact surfaces record a non-blocking aggregate event", async () => {
  const [directory, map, contact] = await Promise.all([readFile(directoryPath, "utf8"), readFile(mapPath, "utf8"), readFile(contactPath, "utf8")]);
  assert.match(directory, /trackLabContact\(lab\._id, "PHONE"\)/);
  assert.match(directory, /trackLabContact\(lab\._id, "WHATSAPP"\)/);
  assert.match(directory, /trackLabContact\(lab\._id, "EMAIL"\)/);
  assert.match(map, /trackLabContact\(lab\._id, "PHONE"\)/);
  assert.match(contact, /\.catch\(\(\) => undefined\)/);
});

test("published lab profiles hand off to the existing testing enquiry workflow", async () => {
  const source = await readFile(detailPath, "utf8");
  assert.match(source, /Start testing enquiry/);
  assert.match(source, /serviceType=QUALITY_TESTING/);
  assert.match(source, /providerCompanyId=/);
  assert.match(source, /labProfileId=/);
});

test("lab publication failures remain visible on the affected approval card", async () => {
  const source = await readFile(approvalPath, "utf8");
  assert.match(source, /reviewErrors/);
  assert.match(source, /role="alert"/);
  assert.match(source, /Unable to complete this review/);
  assert.match(source, /Profile published\./);
  assert.match(source, /Profile rejected\./);
  assert.match(source, /review\.variables\?\.id === lab\._id/);
});
