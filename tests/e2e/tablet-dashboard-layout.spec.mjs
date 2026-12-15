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
  await page.getByRole("button", { name: /^Sign in with password$/i }).click();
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
  const width = page.viewportSize()?.width || 0;
  if (width < 1024) {
    await expect(sidebar).toBeHidden();
    const menu = page.getByRole("button", { name: "Open workspace navigation" });
    await expect(menu).toBeVisible();
    await menu.click();
    const drawer = page.getByRole("dialog", { name: "Workspace navigation" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("button", { name: "Approvals", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Close Menu" }).click();
  } else {
    await expect(sidebar).toHaveAttribute("data-tablet-sidebar", "labeled");
    await expect(sidebar).toHaveCSS("width", "240px");
    await expect(page.locator("[data-dashboard-main]")).toHaveAttribute("data-navigation-mode", "tablet-labeled");
    await expect(sidebar.getByRole("button", { name: "Approvals", exact: true })).toBeVisible();
    await expect(sidebar.getByText("Approvals", { exact: true })).toBeVisible();
  }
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
});
