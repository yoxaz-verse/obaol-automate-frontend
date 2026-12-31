import { expect, test } from "@playwright/test";

test.describe.configure({ timeout: 240_000 });

const password = "FlowTest!234";
const accounts = [
  { role: "Associate", path: "/auth/associate", email: "both@e2e.obaol.test" },
  { role: "Operator", path: "/auth/operator", email: "operator@e2e.obaol.test" },
  { role: "Admin", path: "/auth/admin", email: "admin@e2e.obaol.test" },
];

const login = async (page, account) => {
  await page.goto(account.path);
  await page.getByLabel("Email Address").fill(account.email);
  const passwordInput = page.locator('input[type="password"]');
  if (await passwordInput.count() === 0) {
    await page.getByTestId("auth-submit").click();
    await expect(passwordInput).toBeVisible();
  }
  await passwordInput.fill(password);
  await page.getByRole("button", { name: /^Sign in( with password)?$/i }).click();
  await expect(page).toHaveURL(/\/dashboard(?:[/?]|$)/, { timeout: 15_000 });
};

const openNavigation = async (page) => {
  const width = page.viewportSize()?.width || 0;
  if (width < 1280) {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    return page.getByRole("dialog", { name: "Navigation menu" });
  }
  return page.locator("[data-sidebar]");
};

const collectRoutes = async (navigation) => {
  const links = navigation.locator('[data-navigation-target^="/dashboard"]:not([disabled])');
  const readRoutes = () => links.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute("data-navigation-target")).filter(Boolean)
  );
  const routes = new Set(await readRoutes());
  const groups = navigation.locator("button[aria-expanded]");
  for (const group of await groups.all()) {
    if (await group.getAttribute("aria-expanded") === "false") await group.click();
    for (const route of await readRoutes()) routes.add(route);
  }
  return [...routes];
};

const inspectLayout = () => {
  const root = document.documentElement;
  const region = document.querySelector("[data-dashboard-navigation-region]");
  const clippedControls = region ? Array.from(region.querySelectorAll("button, a[href], input, select, textarea"))
    .filter((element) => {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") return false;
      const rect = element.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return false;
      if (element.closest('[class*="overflow-x-auto"]')) return false;
      return rect.left < -1 || rect.right > root.clientWidth + 1;
    })
    .slice(0, 5)
    .map((element) => element.getAttribute("aria-label") || element.textContent?.trim().slice(0, 80) || element.tagName) : [];
  return {
    documentOverflow: root.scrollWidth > root.clientWidth + 1,
    clippedControls,
  };
};

for (const account of accounts) {
  test(`${account.role} accessible routes remain usable on tablet`, async ({ page }) => {
    await login(page, account);
    const navigation = await openNavigation(page);
    await expect(navigation).toBeVisible();
    const routes = await collectRoutes(navigation);
    expect(routes.length).toBeGreaterThan(0);

    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("[data-dashboard-navigation-region]")).toBeVisible();
      await expect.poll(() => page.evaluate(inspectLayout), { message: `${account.role}: ${route}` }).toEqual({
        documentOverflow: false,
        clippedControls: [],
      });
    }
  });
}
