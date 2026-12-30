import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/\/verify-token(?:\?.*)?$/, (route) => route.fulfill({
    status: 401,
    contentType: "application/json",
    body: JSON.stringify({ success: false }),
  }));
  await page.route("https://accounts.google.com/gsi/client", (route) => route.abort());
  await page.route(/\/auth\/identify$/, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ success: true, next: "SIGN_IN" }),
  }));
});

test("unified sign-in is responsive, accessible, and preserves email", async ({ page }) => {
  await page.goto("/auth?prefill=layout%40example.com", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("unified-auth")).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveValue("layout@example.com");
  await expect(page.getByRole("heading", { name: "Sign in or create your OBAOL account" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByTestId("auth-submit")).toBeEnabled();
  await page.getByLabel("Email address").press("Enter");
  await expect(page.locator("input[autocomplete='current-password']")).toBeFocused();
  await expect(page.getByRole("button", { name: "Email code" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
  await expect(page.getByText(/protected with encrypted credentials/i)).toBeVisible();
});

test("mobile auth is a single focused surface without public-site navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/auth?prefill=mobile%40example.com", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { name: "Sign in or create your OBAOL account" })).toBeVisible();
  await expect(page.getByText("Go-To Agro Trade Platform")).toHaveCount(0);
  await expect(page.getByTestId("auth-public-navigation")).toBeHidden();
  await expect(page.getByRole("link", { name: "Explore OBAOL" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Explore account types" })).toBeHidden();

  const surface = await page.getByTestId("auth-card").evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      borderWidth: style.borderTopWidth,
      borderRadius: style.borderTopLeftRadius,
      backgroundColor: style.backgroundColor,
    };
  });
  expect(surface).toEqual({ borderWidth: "0px", borderRadius: "0px", backgroundColor: "rgba(0, 0, 0, 0)" });

  const googleHost = page.getByTestId("google-auth-button");
  if (await googleHost.count()) {
    const googleSurface = await googleHost.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        overflow: style.overflow,
        borderRadius: style.borderTopLeftRadius,
        width: node.getBoundingClientRect().width,
      };
    });
    expect(googleSurface.overflow).toBe("hidden");
    expect(googleSurface.borderRadius).not.toBe("0px");
    expect(googleSurface.width).toBeLessThanOrEqual(340);
  }

  for (const control of [page.getByTestId("auth-submit")]) {
    const box = await control.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  }

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("desktop auth retains branding, card, and public navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/auth", { waitUntil: "domcontentloaded" });

  await page.getByTestId("auth-brand").click();
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByTestId("auth-brand").getByRole("link")).toHaveCount(0);
  await expect(page.getByText("FROM DISCOVERY TO EXECUTION")).toBeVisible();
  await expect(page.getByText("Discover commodities, connect with verified trade partners, and manage orders, documents, and execution in one workspace.")).toBeVisible();
  await expect(page.getByText("Discover verified opportunities")).toBeVisible();
  await expect(page.getByText("Coordinate documents and orders")).toBeVisible();
  await expect(page.getByText("Track execution in one workspace")).toBeVisible();
  await expect(page.getByTestId("auth-public-navigation")).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore OBAOL" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore account types" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore OBAOL" })).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("link", { name: "Explore account types" })).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("link", { name: "Explore OBAOL" })).toHaveAttribute("rel", "noopener noreferrer");

  const surface = await page.getByTestId("auth-card").evaluate((node) => {
    const style = getComputedStyle(node);
    return { borderWidth: style.borderTopWidth, borderRadius: style.borderTopLeftRadius };
  });
  expect(surface.borderWidth).not.toBe("0px");
  expect(surface.borderRadius).not.toBe("0px");
});

test("browser auth public links open a new page and preserve the auth form", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/auth", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Email address").fill("member@example.com");
  const authUrl = page.url();

  const homePopupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Explore OBAOL" }).click();
  const homePopup = await homePopupPromise;
  await homePopup.waitForLoadState("domcontentloaded");
  expect(new URL(homePopup.url()).pathname).toBe("/");
  await homePopup.close();

  const rolesPopupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Explore account types" }).click();
  const rolesPopup = await rolesPopupPromise;
  await rolesPopup.waitForLoadState("domcontentloaded");
  expect(new URL(rolesPopup.url()).pathname).toBe("/roles");
  await rolesPopup.close();

  expect(page.url()).toBe(authUrl);
  await expect(page.getByLabel("Email address")).toHaveValue("member@example.com");
});

test("desktop auth public links open externally without leaving the app", async ({ page }) => {
  await page.addInitScript(() => {
    window.__desktopPublicPages = [];
    window.obaolDesktop = {
      isDesktop: true,
      platform: "darwin",
      version: "test",
      focusWindow() {},
      openPublicPage(pageName) { window.__desktopPublicPages.push(pageName); },
    };
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/auth", { waitUntil: "domcontentloaded" });
  const authUrl = page.url();

  await expect(page.getByRole("heading", { name: "Sign in or create your OBAOL Desktop account" })).toBeVisible();
  await expect(page.getByTestId("auth-submit")).toHaveText("Continue with email");
  await page.getByRole("link", { name: "Explore OBAOL" }).click();
  await page.getByRole("link", { name: "Explore account types" }).click();

  expect(page.url()).toBe(authUrl);
  expect(await page.evaluate(() => window.__desktopPublicPages)).toEqual(["home", "account-types"]);
});

test("auth public links fall back safely when an older desktop bridge is present", async ({ page }) => {
  await page.addInitScript(() => {
    window.obaolDesktop = {
      isDesktop: true,
      platform: "darwin",
      version: "0.1.1",
      focusWindow() {},
    };
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/auth", { waitUntil: "domcontentloaded" });
  const authUrl = page.url();

  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Explore OBAOL" }).click();
  const popup = await popupPromise;
  await popup.close();

  expect(page.url()).toBe(authUrl);
});

test("forgot-password entry preserves email and requires a public account type", async ({ page }) => {
  await page.goto("/auth");
  await page.getByLabel("Email address").fill("member+reset@example.com");
  await page.getByTestId("auth-submit").click();
  await page.getByRole("link", { name: "Forgot password?" }).click();

  await expect(page).toHaveURL(/\/auth\/forgot-password\?prefill=member%2Breset%40example(?:\.|%2E)com/);
  await expect(page.getByLabel("Email Address")).toHaveValue("member+reset@example.com");
  await expect(page.getByRole("radio", { name: "Associate" })).not.toBeChecked();
  await expect(page.getByRole("radio", { name: "Operator" })).not.toBeChecked();
  await expect(page.getByRole("button", { name: "Send OTP" })).toBeDisabled();
});

test("forgot-password sends the selected public role", async ({ page }) => {
  await page.route(/\/auth\/forgot-password$/, async (route) => {
    expect(route.request().postDataJSON()).toEqual({ email: "operator@example.com", role: "Operator" });
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
  });

  await page.goto("/auth/forgot-password?prefill=operator%40example.com");
  await page.getByText("Operator", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Operator" })).toBeChecked();
  await page.getByRole("button", { name: "Send OTP" }).click();
  await expect(page.getByText("operator@example.com")).toBeVisible();
});

test("explicit password-reset roles remain locked to legacy account flows", async ({ page }) => {
  await page.goto("/auth/forgot-password?role=CustomerSupport&prefill=support%40example.com");
  await expect(page.getByText("CustomerSupport Account")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Associate" })).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "Operator" })).toHaveCount(0);
  await page.getByRole("button", { name: "Back to sign in" }).click();
  await expect(page).toHaveURL(/\/auth\/customer-support$/);
});

test("legacy public auth URLs redirect into the unified flow with safe context", async ({ page }) => {
  await page.goto("/auth/operator/register?prefill=operator%40example.com&intent=SERVICE");
  await expect(page).toHaveURL(/\/auth\?.*mode=signup.*role=operator.*prefill=operator(?:%40|@)example(?:\.|%2E)com.*intent=SERVICE/);
  await expect(page.getByLabel("Email address")).toHaveValue("operator@example.com");
  await page.goto("/auth/associate?prefill=associate%40example.com&reason=account-exists");
  await expect(page).toHaveURL(/\/auth\?mode=signin.*prefill=associate/);
  await expect(page.getByText(/account already exists/i)).toHaveCount(0);
});

test("OTP sign-in uses a neutral response and reveals no account role", async ({ page }) => {
  await page.route(/\/verification\/send-otp-existing$/, async (route) => {
    expect(route.request().postDataJSON()).toEqual({ method: "email", email: "private@example.com" });
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, message: "If this email is eligible, a verification code has been sent." }) });
  });
  await page.goto("/auth");
  await page.getByLabel("Email address").fill("private@example.com");
  await page.getByTestId("auth-submit").click();
  await page.getByRole("button", { name: "Email code" }).click();
  await expect(page.getByLabel("Six-digit email code")).toBeVisible();
  await expect(page.getByText("If this email is eligible, a verification code has been sent.")).toBeVisible();
});

test("successful OTP sign-in replaces the form and offers recovery when navigation stalls", async ({ page }) => {
  await page.clock.install();
  let verificationRequests = 0;
  await page.route(/\/verification\/send-otp-existing$/, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ success: true }),
  }));
  await page.route(/\/verification\/verify-otp-existing$/, (route) => {
    verificationRequests += 1;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, next: "#workspace" }),
    });
  });
  await page.route(/\/verify-token(?:\?.*)?$/, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      success: true,
      user: { id: "user-1", email: "member@example.com", role: "associate", onboardingComplete: true, registrationStatus: "APPROVED", verified: { email: true } },
    }),
  }));

  await page.goto("/auth");
  await page.getByLabel("Email address").fill("member@example.com");
  await page.getByTestId("auth-submit").click();
  await page.getByRole("button", { name: "Email code" }).click();
  await page.getByLabel("Six-digit email code").fill("671906");
  await page.getByRole("button", { name: "Verify and continue" }).click();

  const transition = page.getByTestId("post-auth-transition");
  await expect(transition).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sign-in successful" })).toBeFocused();
  await expect(page.getByText("Opening your workspace…")).toBeVisible();
  await expect(page.getByLabel("Six-digit email code")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Verify and continue" })).toHaveCount(0);
  expect(verificationRequests).toBe(1);

  await page.clock.fastForward(10_000);
  await expect(page.getByRole("heading", { name: "This is taking longer than expected" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open workspace again" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reload page" })).toBeVisible();
  expect(verificationRequests).toBe(1);
});

test("failed post-auth session refresh restores the OTP form with an actionable error", async ({ page }) => {
  await page.route(/\/verification\/send-otp-existing$/, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ success: true }),
  }));
  await page.route(/\/verification\/verify-otp-existing$/, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ success: true, next: "/dashboard" }),
  }));

  await page.goto("/auth");
  await page.getByLabel("Email address").fill("member@example.com");
  await page.getByTestId("auth-submit").click();
  await page.getByRole("button", { name: "Email code" }).click();
  await page.getByLabel("Six-digit email code").fill("671906");
  await page.getByRole("button", { name: "Verify and continue" }).click();

  await expect(page.getByTestId("post-auth-transition")).toHaveCount(0);
  await expect(page.getByLabel("Six-digit email code")).toBeVisible();
  await expect(page.getByText("Your browser blocked the secure session cookie. Allow cookies for OBAOL and try again.")).toBeVisible();
});

test("signup chooses an account type and cannot continue before OTP verification", async ({ page }) => {
  await page.route(/\/auth\/identify$/, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, next: "SELECT_ROLE" }) }));
  await page.route(/\/auth\/onboarding\/start$/, async (route) => {
    expect(route.request().postDataJSON()).toEqual({ email: "new.operator@example.com", role: "Operator" });
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, message: "If this email is eligible, a verification code has been sent." }) });
  });
  await page.goto("/auth?mode=signup&role=operator&intent=SERVICE");
  await page.getByLabel("Email address").fill("new.operator@example.com");
  await page.getByTestId("auth-submit").click();
  await page.getByText("Operator", { exact: true }).click();
  await page.getByRole("button", { name: "Continue to verification" }).click();
  await expect(page.getByLabel("Six-digit email code")).toBeVisible();
  await expect(page.getByRole("button", { name: "Verify and continue" })).toBeDisabled();
});

test("existing email proceeds directly to sign-in methods", async ({ page }) => {
  await page.goto("/auth?mode=signup&role=associate");
  await page.getByLabel("Email address").fill("existing@example.com");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByText("existing@example.com")).toBeVisible();
  await expect(page.locator("input[autocomplete='current-password']")).toBeVisible();
  await expect(page.getByLabel("Six-digit email code")).toHaveCount(0);
});

test("password sign-in uses the unified role-free endpoint", async ({ page }) => {
  await page.route(/\/auth\/unified\/password$/, async (route) => {
    const body = route.request().postDataJSON();
    expect(body).toMatchObject({ email: "member@example.com", password: "Passw0rd!", rememberMe: true });
    expect(body).not.toHaveProperty("role");
    await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ success: false, code: "INVALID_CREDENTIALS", message: "Invalid email or password." }) });
  });
  await page.goto("/auth");
  await page.getByLabel("Email address").fill("member@example.com");
  await page.getByTestId("auth-submit").click();
  await page.locator("input[autocomplete='current-password']").fill("Passw0rd!");
  await page.getByLabel(/Keep me signed in/).check();
  await page.getByRole("button", { name: "Sign in with password" }).click();
  await expect(page.getByText("The email or password is incorrect.", { exact: true })).toBeVisible();
});

test("unsupported browsers omit the passkey control", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(globalThis, "PublicKeyCredential", { configurable: true, value: undefined }));
  await page.goto("/auth");
  await page.getByLabel("Email address").fill("password@example.com");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("passkey-signin")).toHaveCount(0);
});

test("reduced-motion users get a static auth presentation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/auth", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("auth-card")).toBeVisible();
  await expect(page.locator("[data-testid='auth-layout'] .h-1.w-1")).toHaveCount(0);
});

test("email-first stage changes keep the card anchored", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route(/\/auth\/identify$/, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, next: "SELECT_ROLE" }) }));
  await page.goto("/auth?mode=signin&prefill=layout%40example.com&intent=SERVICE", { waitUntil: "domcontentloaded" });

  const card = page.getByTestId("auth-card");
  const emailBox = await card.boundingBox();
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("heading", { name: "Choose your account type" })).toBeVisible();
  const roleBox = await card.boundingBox();
  expect(roleBox).not.toBeNull();
  expect(Math.abs(roleBox.x - emailBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(roleBox.width - emailBox.width)).toBeLessThanOrEqual(2);
  await page.getByRole("button", { name: "Change email" }).click();
  await expect(page.getByRole("heading", { name: "Sign in or create your OBAOL account" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("typing and feedback updates do not move the auth controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route(/\/auth\/identify$/, (route) => route.fulfill({
    status: 500,
    contentType: "application/json",
    body: JSON.stringify({ success: false, message: "Please try again." }),
  }));
  await page.goto("/auth?mode=signup", { waitUntil: "domcontentloaded" });

  const card = page.getByTestId("auth-card");
  const email = page.getByLabel("Email address");
  const initialCard = await card.boundingBox();
  const initialEmail = await email.boundingBox();
  await expect(page.getByTestId("auth-status-region")).toHaveCount(0);

  await email.fill("stable@example.com");
  await expect(email).toBeFocused();
  expect(await card.boundingBox()).toEqual(initialCard);
  expect(await email.boundingBox()).toEqual(initialEmail);

  await page.getByTestId("auth-submit").click();
  const statusRegion = page.getByTestId("auth-status-region");
  await expect(statusRegion).toContainText("Please try again.");

  await email.pressSequentially("x");
  await expect(email).toBeFocused();
  await expect(statusRegion).toHaveCount(0);
  expect(await card.boundingBox()).toEqual(initialCard);
  expect(await email.boundingBox()).toEqual(initialEmail);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the mobile shell starts Google only after tapping its native button", async ({ browser }, testInfo) => {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    userAgent: "Mozilla/5.0 OBAOL-Mobile/1.0",
    viewport: { width: 820, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.route(/\/verify-token(?:\?.*)?$/, (route) => route.fulfill({ status: 401, json: { success: false } }));
    let webGoogleRequests = 0;
    await page.route("https://accounts.google.com/gsi/client", (route) => {
      webGoogleRequests += 1;
      return route.abort();
    });
    await page.goto("/auth");
    const google = page.getByRole("button", { name: "Continue with Google" });
    await expect(google).toBeVisible();
    await expect(page.getByRole("img", { name: "OBAOL", exact: true }).filter({ visible: true })).toBeVisible();
    expect(webGoogleRequests).toBe(0);
    await expect(page.getByLabel("Email address")).not.toBeFocused();
    const card = await page.getByTestId("auth-card").boundingBox();
    expect(Math.abs(card.y + card.height / 2 - 422)).toBeLessThan(12);

    const googleBox = await google.boundingBox();
    expect(Math.abs(googleBox.x + googleBox.width / 2 - (card.x + card.width / 2))).toBeLessThan(1);

    // The WebView bridge can appear after the page has rendered.
    await page.evaluate(() => {
      window.nativeAuthCalls = [];
      window.flutter_inappwebview = {
        callHandler(name, payload) {
          window.nativeAuthCalls.push({ name, payload });
          return Promise.resolve({ ok: false, error: "Sign-in was cancelled." });
        },
      };
    });
    await page.getByLabel("Email address").fill("mobile@example.com");
    await expect(page.getByTestId("auth-form").getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
    await google.click();
    await expect(page.getByTestId("auth-status-region")).toHaveText("Sign-in was cancelled.");
    expect(await page.evaluate(() => window.nativeAuthCalls)).toEqual([
      { name: "obaolAuth", payload: { provider: "google", role: "Associate", intent: "login", rememberMe: true } },
    ]);
    await expect(page).toHaveURL(/\/auth$/);
    expect(webGoogleRequests).toBe(0);

    await page.setViewportSize({ width: 390, height: 320 });
    const email = page.getByLabel("Email address");
    await email.focus();
    await expect(email).toBeInViewport();
  } finally {
    await context.close();
  }
});
