import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const guidePath = new URL("../src/app/dashboard/documentation/guides/whatsapp/page.tsx", import.meta.url);
const settingsPath = new URL("../src/app/dashboard/settings/whatsapp/page.tsx", import.meta.url);
const documentationPath = new URL("../src/app/dashboard/documentation/page.tsx", import.meta.url);
const accessPath = new URL("../src/utils/dashboardAccess.ts", import.meta.url);

test("WhatsApp administrator guide is discoverable from settings and Documentation", async () => {
  const [settings, documentation] = await Promise.all([
    readFile(settingsPath, "utf8"),
    readFile(documentationPath, "utf8"),
  ]);

  assert.match(settings, /href="\/dashboard\/documentation\/guides\/whatsapp"/);
  assert.match(settings, /WhatsApp setup guide/);
  assert.match(documentation, /href="\/dashboard\/documentation\/guides\/whatsapp"/);
  assert.match(documentation, /Administrator guides/);
});

test("WhatsApp administrator guide has an admin-only access policy", async () => {
  const access = await readFile(accessPath, "utf8");
  assert.match(access, /path: "\/dashboard\/documentation\/guides\/whatsapp"[^\n]+roles: \["admin"\]/);
});

test("WhatsApp administrator guide covers the complete operating workflow", async () => {
  const guide = await readFile(guidePath, "utf8");
  for (const phrase of [
    "Before you connect",
    "Connect the company sender",
    "Test",
    "Reconnect",
    "Disconnect",
    "Recipient consent",
    "Approved templates",
    "Delivery monitoring",
    "Troubleshooting",
    "When to escalate",
  ]) assert.match(guide, new RegExp(phrase));

  assert.match(guide, /It does not send a sample WhatsApp message/);
  assert.match(guide, /Existing delivery history remains available/);
  assert.match(guide, /Never send tokens or secrets/);
});
