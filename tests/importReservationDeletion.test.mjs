import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("import reservation deletion is visible only to super admins and requires email OTP", () => {
  const source = readFileSync("src/app/dashboard/imports/page.tsx", "utf8");

  assert.match(source, /roleLower === "admin" && user\?\.isSuperAdmin/);
  assert.match(source, /action: "IMPORT_RESERVATION_DELETE"/);
  assert.match(source, /authorization-intents\/\$\{id\}\/otp/);
  assert.match(source, /authorization-intents\/\$\{payload\.authorizationIntentId\}\/otp\/verify/);
  assert.match(source, /Email verification code/);
  assert.match(source, /Verify and delete/);
  assert.match(source, /deleteDataBody\(apiRoutes\.importReservations\.delete/);
});
