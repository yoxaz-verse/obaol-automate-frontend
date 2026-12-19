import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("associate WhatsApp integration is dormant by default", () => {
  const flags = read("src/config/featureFlags.ts");
  const banner = read("src/components/dashboard/AccountVerificationBanner.tsx");
  const access = read("src/utils/dashboardAccess.ts");
  assert.match(flags, /NEXT_PUBLIC_ASSOCIATE_WHATSAPP_ENABLED/);
  assert.match(flags, /NEXT_PUBLIC_WHATSAPP_OTP_ENABLED/);
  assert.match(banner, /!featureFlags\.whatsappOtpVerification/);
  assert.match(access, /settings\/whatsapp[\s\S]*roles: featureFlags\.associateWhatsappIntegration \? \["admin", "associate"\] : \["admin"\]/);
});

test("sign-in remains email-first while profile verification offers flagged WhatsApp OTP", () => {
  const auth = read("src/components/Auth/UnifiedAuthFlow.tsx");
  const profile = read("src/app/dashboard/profile/page.tsx");
  assert.doesNotMatch(auth, /WhatsApp mobile number/);
  assert.match(auth, /type="email"/);
  assert.match(auth, /\/auth\/identify/);
  assert.match(auth, /A verification code has been sent to your email/);
  assert.doesNotMatch(auth, /sendLoginOtp\("whatsapp"\)/);
  assert.match(profile, /featureFlags\.whatsappOtpVerification/);
  assert.match(profile, /\["associate", "operator", "team"\]\.includes\(role\)/);
  assert.match(profile, /Use Email OTP/);
  assert.match(profile, /\/verification\/status/);
  assert.match(profile, /\^\\\+\[1-9\]\\d\{7,14\}\$/);
});

test("authentication hints do not suggest phone numbers", () => {
  const auth = read("src/components/Auth/UnifiedAuthFlow.tsx");
  assert.match(auth, /placeholder="name@example\.com"/);
  assert.doesNotMatch(auth, /placeholder="Include country code"/);
  assert.doesNotMatch(auth, /\+919876543210/);
});

test("integration-dependent referral and document controls honor the flag", () => {
  const referrals = read("src/app/dashboard/referrals/page.tsx");
  const documents = read("src/app/dashboard/documentation/[id]/page.tsx");
  assert.match(referrals, /enabled: featureFlags\.associateWhatsappIntegration/);
  assert.match(documents, /canOwn && featureFlags\.associateWhatsappIntegration/);
  assert.match(documents, /featureFlags\.associateWhatsappIntegration && <WhatsappDocumentDialog/);
});
