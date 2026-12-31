import { expect, test } from "@playwright/test";

const loginAsAdmin = async (page) => {
  await page.goto("/auth/admin");
  await page.getByLabel("Email Address").fill("admin@e2e.obaol.test");
  const passwordInput = page.locator('input[type="password"]');
  if (await passwordInput.count() === 0) {
    await page.getByTestId("auth-submit").click();
    await expect(passwordInput).toBeVisible();
  }
  await passwordInput.fill("FlowTest!234");
  await page.getByRole("button", { name: /^Sign in( with password)?$/i }).click();
  await expect(page).toHaveURL(/\/dashboard(?:[/?]|$)/, { timeout: 15_000 });
  await expect(page.locator("[data-dashboard-shell]")).toBeVisible();
};

const expectNoDocumentOverflow = async (page) => {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
  )).toBeTruthy();
};

test("dashboard remains usable throughout tablet mode", async ({ page }) => {
  await loginAsAdmin(page);

  const sidebar = page.locator("[data-sidebar]");
  const bottomNav = page.getByRole("navigation", { name: "Primary workspace navigation" });
  const menu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(sidebar).toBeHidden();
  await expect(bottomNav).toBeVisible();
  await expect(menu).toBeVisible();
  await menu.click();
  const drawer = page.getByRole("dialog", { name: "Navigation menu" });
  await drawer.getByRole("button", { name: "Governance", exact: true }).click();
  await expect(drawer.getByRole("button", { name: "Approvals", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close Menu" }).click();
  await bottomNav.getByRole("button", { name: "More workspace navigation" }).click();
  await expect(drawer).toBeVisible();
  await page.getByRole("button", { name: "Close Menu" }).click();
  await expect(page.getByRole("button", { name: "Open profile menu" })).toBeVisible();
  await expectNoDocumentOverflow(page);

  await page.goto("/dashboard/approvals?workflow=services");
  await expect(page.getByRole("heading", { name: "Service Profiles", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Approval workflows" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Service approval categories" })).toBeVisible();
  await expectNoDocumentOverflow(page);

  const navigationWidths = await page.evaluate(() => Array.from(document.querySelectorAll('nav[aria-label="Approval workflows"], nav[aria-label="Service approval categories"]')).map((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  })));
  expect(navigationWidths.every(({ clientWidth, scrollWidth }) => scrollWidth <= clientWidth + 1)).toBeTruthy();

  await bottomNav.locator('[data-navigation-target="/dashboard/enquiries"]').click();
  await expect(page).toHaveURL(/\/dashboard\/enquiries$/);
  await expect(page.getByRole("heading", { name: "Enquiries", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Browse trade listings" })).toHaveCount(0);
  await expect(bottomNav.locator('[data-navigation-target="/dashboard/enquiries"]')).toHaveAttribute("aria-current", "page");
  const scroll = page.locator("[data-dashboard-scroll]");
  await expect.poll(async () => {
    const padding = await scroll.evaluate((element) => parseFloat(getComputedStyle(element).paddingBottom));
    const bar = await bottomNav.boundingBox();
    return padding >= (bar?.height ?? Infinity);
  }).toBeTruthy();
  await expectNoDocumentOverflow(page);
});

test("workspace navigation switches at the desktop breakpoint", async ({ page }) => {
  await loginAsAdmin(page);

  const sidebar = page.locator("[data-sidebar]");
  const main = page.locator("[data-dashboard-main]");
  const bottomNav = page.getByRole("navigation", { name: "Primary workspace navigation" });
  const menu = page.getByRole("button", { name: "Open navigation menu" });

  for (const width of [390, 1279]) {
    await page.setViewportSize({ width, height: 820 });
    await expect(sidebar).toBeHidden();
    await expect(main).toHaveCSS("margin-left", "0px");
    await expect(menu).toBeVisible();
    await expect(bottomNav).toBeVisible();
    await expectNoDocumentOverflow(page);
  }

  await page.setViewportSize({ width: 1280, height: 820 });
  await expect(bottomNav).toBeHidden();
  await expect(menu).toBeHidden();
  await expect(sidebar).toBeVisible();
  await sidebar.getByRole("button", { name: "Collapse navigation" }).click();
  await expect(main).toHaveCSS("margin-left", "84px");
  await sidebar.getByRole("button", { name: "Expand navigation" }).click();
  await expect(main).toHaveCSS("margin-left", "280px");
});
