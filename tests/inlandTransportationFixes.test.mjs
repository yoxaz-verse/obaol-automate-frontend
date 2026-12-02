import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("truck directory renders published trucks without requiring a map marker", () => {
  const source = read("../src/app/dashboard/inland-transportation/directory/page.tsx");
  assert.match(source, /markers\.length \?[^:]+TruckMap/s);
  assert.match(source, /Approximate location is temporarily unavailable/);
  assert.match(source, /shown as cards/);
  assert.match(source, /No published trucks available/);
  assert.match(source, /Clear filters/);
});

test("trip ETA uses a non-overlapping outside label", () => {
  const source = read("../src/app/dashboard/inland-transportation/trips/[id]/page.tsx");
  assert.match(source, /label="Estimated arrival" labelPlacement="outside"/);
  assert.match(source, /inputWrapper:"min-h-12"/);
  assert.match(source, /label:"relative static translate-y-0"/);
});

test("transport opportunities expose authorized management controls", () => {
  const source = read("../src/app/dashboard/inland-transportation/opportunities/page.tsx");
  for (const control of ["Refresh", "View details", "Submit bid", "Revise bid", "Update sealed bid"]) assert.match(source, new RegExp(control));
  assert.match(source, /Bidding controls are closed/);
  assert.match(source, /permissions\?\.canBid === true/);
  assert.match(source, /Commercial details restricted/);
  assert.match(source, /Bidding has not opened/);
});
