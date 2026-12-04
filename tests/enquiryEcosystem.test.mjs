import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("enquiries provides one lifecycle workspace and guided posting entry", async () => {
  const source = await read("src/app/dashboard/enquiries/page.tsx");
  for (const label of ["My requirements", "Opportunities", "Bids & quotes", "Awarded work", "Post requirement"]) {
    assert.match(source, new RegExp(label));
  }
  assert.match(source, /\/dashboard\/requirements\/new/);
});

test("opportunity discovery supports matched-first and browse-all modes", async () => {
  const source = await read("src/app/dashboard/requirements/opportunities/page.tsx");
  assert.match(source, /Matched for me/);
  assert.match(source, /Browse all/);
  assert.match(source, /discover: "all"/);
  assert.match(source, /View only/);
  assert.match(source, /item\.status === "OPEN" && eligible/);
});

test("service company panels enter the shared enquiry workspace", async () => {
  const source = await read("src/components/dashboard/CompanyFunctionPanel.tsx");
  for (const slug of ["packaging", "testing", "warehouse-storage", "freight-forwarding", "inland-logistics"]) {
    assert.match(source, new RegExp(`"${slug}"`));
  }
  assert.match(source, /label: "Enquiries", href: "\/dashboard\/enquiries"/);
});
