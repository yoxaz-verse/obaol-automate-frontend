import { test, expect } from "@playwright/test";

for (const theme of ["light", "dark"]) {
  for (const width of [375, 768, 1024, 1440]) {
    test(`public preview is readable at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const stageBand = page.locator('[data-execution-stage-band="true"]');
      const stageGrid = stageBand.locator('[data-execution-stage-grid="true"]');
      if (width < 768) {
        await expect(stageBand).toBeHidden();
      } else {
        await stageBand.scrollIntoViewIfNeeded();
        await expect(stageGrid.locator('[data-execution-stage-group]')).toHaveCount(4);
        await expect(stageGrid.locator('[data-execution-stage="discovery"]')).toBeVisible();
        const stageColumns = await stageGrid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
        expect(stageColumns).toBe(width >= 1280 ? 4 : 2);
        const stageBox = await stageGrid.boundingBox();
        expect(stageBox.x).toBeGreaterThanOrEqual(0);
        expect(stageBox.x + stageBox.width).toBeLessThanOrEqual(width + 1);
      }

      await page.locator("#connected-execution-network").scrollIntoViewIfNeeded();
      const showcase = page.locator('[data-service-showcase="true"]');
      const mobileNetwork = page.locator('[data-service-mobile-network="true"]');
      const tabletNetwork = page.locator('[data-service-tablet-network="true"]');
      const desktopStory = page.locator('[data-service-desktop-story="true"]');
      await showcase.scrollIntoViewIfNeeded();
      await expect(showcase.getByRole("heading", { name: "Different specialists. One connected trade." })).toBeVisible();
      if (width < 768) {
        await expect(mobileNetwork).toBeVisible();
        await expect(tabletNetwork).toBeVisible();
        await expect(desktopStory).toBeHidden();
        await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toBeVisible();
        await expect(mobileNetwork.locator('[data-active-step-summary="true"]')).toBeVisible();
        await expect(mobileNetwork.locator('[data-service-piece]')).toHaveCount(9);
      } else if (width < 1024) {
        await expect(mobileNetwork).toBeVisible();
        await expect(tabletNetwork).toBeVisible();
        await expect(desktopStory).toBeHidden();
        await expect(tabletNetwork.locator('[data-india-network-map="true"]')).toBeVisible();
        await expect(tabletNetwork.locator('[data-active-step-summary="true"]')).toBeVisible();
      } else {
        await expect(mobileNetwork).toBeHidden();
        await expect(tabletNetwork).toBeHidden();
        await expect(desktopStory).toBeVisible();
        await expect(desktopStory.locator('[data-service-chapter]')).toHaveCount(9);
        await expect(desktopStory.locator('[data-india-network-map="true"]')).toBeVisible();
        await expect(desktopStory.locator('[data-active-step-summary="true"]')).toBeVisible();
        await expect(desktopStory.locator('[data-india-dot-matrix="true"]')).toBeVisible();
        await expect(desktopStory.locator('[data-network-controls="true"]')).toHaveCount(0);
      }
      // The execution workspace is code-split. Scroll its stable server-rendered
      // boundary before asserting the interactive client content.
      await page.locator("#execution-workspace").scrollIntoViewIfNeeded();
      const preview = page.locator('[data-hero-panel="unified-system"]');
      await preview.scrollIntoViewIfNeeded();
      await expect(preview.getByRole("heading", { name: "Live connected workspace" })).toBeVisible();
      await expect(preview.locator("li")).toHaveCount(9);
      await expect(preview.locator('[aria-current="step"]')).toContainText("Inland Transport");
      await expect(preview.locator('img[alt="OBAOL panel tracking a Black Pepper export order"]')).toHaveCount(1);
      const previewBox = await preview.boundingBox();
      expect(previewBox.x).toBeGreaterThanOrEqual(0);
      expect(previewBox.x + previewBox.width).toBeLessThanOrEqual(width + 1);
      await expect(page.locator('[data-perspective-card="true"]')).toHaveCount(3);
      const executionMap = page.locator('[data-hero-panel="execution-map"]');
      const bulkArtwork = executionMap.locator('[data-hero-bulk-artwork="true"]');
      await expect(bulkArtwork).toBeVisible();
      await expect(bulkArtwork.locator('[data-hero-phase-region]')).toHaveCount(4);
      await expect(bulkArtwork.locator('[data-hero-phase-highlight]')).toHaveCount(4);
      await expect(bulkArtwork.locator('[data-hero-phase-divider="true"]')).toHaveCount(3);
      await expect(bulkArtwork.locator('[data-hero-phase-outcome-overlay="true"]')).toHaveCount(0);
      await expect(executionMap).toHaveAttribute("data-active-phase", "none");
      const phaseRail = page.locator('[data-execution-route="phase-rail"]');
      await expect(phaseRail.locator('[data-execution-phase]')).toHaveCount(4);
      expect(await phaseRail.locator('[data-execution-phase]').allTextContents()).toEqual(["Plan", "Verify", "Move", "Receive & Approve"]);
      const responsibilityNodes = phaseRail.locator('[data-execution-responsibility]');
      await expect(responsibilityNodes).toHaveCount(12);
      expect((await responsibilityNodes.allTextContents()).every((label) => label.trim() === "")).toBe(true);
      await expect(phaseRail.locator('[data-execution-layout="single-rail"]')).toHaveCount(1);
      await expect(phaseRail.locator('[data-execution-responsibility-grid="true"]')).toHaveCount(0);
      expect(await phaseRail.locator('[data-execution-layout="single-rail"] > div').evaluate((rail) => Array.from(rail.children)
        .filter((node) => node instanceof HTMLButtonElement)
        .map((node) => node.dataset.executionPhase ? `phase:${node.dataset.executionPhase}` : `responsibility:${node.dataset.executionResponsibility}`))).toEqual([
        "phase:plan", "responsibility:buyer-requirement", "responsibility:supplier-sourcing", "responsibility:sampling",
        "phase:verify", "responsibility:documentation", "responsibility:warehouse-inspection", "responsibility:quality-coa",
        "phase:move", "responsibility:payment-readiness", "responsibility:packaging-fumigation", "responsibility:inland-transport",
        "responsibility:cha-customs", "responsibility:freight-forwarding", "responsibility:buyer-receipt", "phase:receive-and-approve",
      ]);
      const tradeDetail = executionMap.locator('[data-hero-trade-detail="true"]');
      await expect(tradeDetail).toBeVisible();
      await expect(tradeDetail).toHaveAttribute("data-detail-visible", "false");
      await expect(tradeDetail).toHaveAttribute("aria-hidden", "true");
      await expect(tradeDetail).toHaveCSS("opacity", "0");
      await expect(page.locator('[data-home-parallax-accents]')).toHaveCount(0);
      await expect(page.locator('[data-parallax-accent]')).toHaveCount(0);
      const artworkBox = await bulkArtwork.boundingBox();
      const railBox = await phaseRail.boundingBox();
      expect(artworkBox.x).toBeGreaterThanOrEqual(0);
      if (width < 1280) expect(artworkBox.x + artworkBox.width).toBeLessThanOrEqual(width + 1);
      else expect(artworkBox.x + artworkBox.width).toBeGreaterThanOrEqual(width - 24);
      expect(railBox.y).toBeGreaterThanOrEqual(artworkBox.y + artworkBox.height - 1);
      expect(railBox.x).toBeGreaterThanOrEqual(0);
      expect(railBox.x + railBox.width).toBeLessThanOrEqual(width + 1);
      if (width >= 1024) {
        const mapBeforeHover = await executionMap.boundingBox();
        const artworkBeforeHover = await bulkArtwork.boundingBox();
        const railBeforeHover = await phaseRail.boundingBox();
        const detailBeforeHover = await tradeDetail.boundingBox();
        const hitTargets = phaseRail.locator('[data-node-hit-target]');
        await expect(hitTargets).toHaveCount(16);
        const targetBoxes = await hitTargets.evaluateAll((nodes) => nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          const centerTarget = document.elementFromPoint(rect.left + rect.width / 2, rect.top + 7)?.closest("button");
          return { width: rect.width, height: rect.height, ownsCenter: centerTarget === node };
        }));
        expect(targetBoxes.every(({ width: targetWidth, height: targetHeight, ownsCenter }) => targetWidth >= 40 && targetHeight >= 40 && ownsCenter)).toBe(true);

        const finalMilestone = phaseRail.locator('[data-execution-phase="receive-and-approve"]');
        const finalMilestoneBox = await finalMilestone.boundingBox();
        for (const responsibilityId of ["cha-customs", "freight-forwarding", "buyer-receipt"]) {
          const responsibilityNode = phaseRail.locator(`[data-execution-responsibility="${responsibilityId}"]`);
          const responsibilityBox = await responsibilityNode.boundingBox();
          expect(responsibilityBox.x + responsibilityBox.width <= finalMilestoneBox.x || finalMilestoneBox.x + finalMilestoneBox.width <= responsibilityBox.x).toBe(true);
          await responsibilityNode.hover();
          await expect(tradeDetail).toHaveAttribute("data-detail-kind", "responsibility");
        }
        await expect(tradeDetail).toContainText("Buyer Receipt & Acceptance");
        await page.mouse.move(0, 0);
        await expect(tradeDetail).toHaveCSS("opacity", "0");

        await bulkArtwork.locator('[data-hero-phase-region="receive-and-approve"]').hover();
        await expect(executionMap).toHaveAttribute("data-active-phase", "receive-and-approve");
        await expect(tradeDetail).toHaveAttribute("data-detail-visible", "true");
        await expect(tradeDetail).toHaveAttribute("aria-hidden", "false");
        await expect(tradeDetail).toHaveCSS("opacity", "1");
        await expect(tradeDetail).toHaveAttribute("data-detail-kind", "phase");
        await expect(tradeDetail).toContainText("Receive & Approve");
        const mapDuringHover = await executionMap.boundingBox();
        const artworkDuringHover = await bulkArtwork.boundingBox();
        const railDuringHover = await phaseRail.boundingBox();
        const detailDuringHover = await tradeDetail.boundingBox();
        expect(mapDuringHover).toEqual(mapBeforeHover);
        expect(artworkDuringHover).toEqual(artworkBeforeHover);
        expect(railDuringHover).toEqual(railBeforeHover);
        expect(detailDuringHover).toEqual(detailBeforeHover);
        expect(detailDuringHover.y).toBeGreaterThanOrEqual(railDuringHover.y + railDuringHover.height - 1);
        await page.mouse.move(0, 0);
        await expect(executionMap).toHaveAttribute("data-active-phase", "none");
        await expect(tradeDetail).toHaveCSS("opacity", "0");
        expect(await phaseRail.boundingBox()).toEqual(railBeforeHover);

        const customsNode = phaseRail.locator('[data-execution-responsibility="cha-customs"]');
        const customsBoxBefore = await customsNode.boundingBox();
        await customsNode.click();
        await expect(customsNode).toHaveAttribute("aria-pressed", "true");
        await expect(executionMap).toHaveAttribute("data-active-phase", "move");
        await expect(tradeDetail).toHaveAttribute("data-detail-kind", "responsibility");
        await expect(tradeDetail).toHaveCSS("opacity", "1");
        await expect(tradeDetail).toContainText("CHA & Customs");
        await expect(tradeDetail).toContainText("Licensed Customs House Agent or customs broker");
        expect(await customsNode.boundingBox()).toEqual(customsBoxBefore);
        expect(await bulkArtwork.boundingBox()).toEqual(artworkBeforeHover);
        expect(await phaseRail.boundingBox()).toEqual(railBeforeHover);
        expect(await tradeDetail.boundingBox()).toEqual(detailBeforeHover);
        await page.mouse.move(0, 0);
        await expect(tradeDetail).toHaveCSS("opacity", "1");
        await customsNode.click();
        await expect(customsNode).toHaveAttribute("aria-pressed", "false");
        await page.mouse.move(0, 0);
        await expect(tradeDetail).toHaveCSS("opacity", "0");
        expect(await tradeDetail.boundingBox()).toEqual(detailBeforeHover);
      }
      const hierarchyIsCorrect = await page.evaluate(() => {
        const workspace = document.querySelector("#capability-explorer");
        const stages = document.querySelector('[data-execution-stage-band="true"]');
        return Boolean(workspace && stages && (workspace.compareDocumentPosition(stages) & Node.DOCUMENT_POSITION_FOLLOWING));
      });
      expect(hierarchyIsCorrect).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/public-home-${width}-${theme}.png`, fullPage: false });
    });
  }
}

test("mobile service selector switches interactive India map, illustrations, and Prev/Next across every service", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const nativeMatchMedia = window.matchMedia.bind(window);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query) => {
        if (query.includes("hover: none") || query.includes("pointer: coarse") || query.includes("update: slow")) {
          return {
            matches: false,
            media: query,
            onchange: null,
            addEventListener() {},
            removeEventListener() {},
            addListener() {},
            removeListener() {},
            dispatchEvent() { return true; },
          };
        }
        return nativeMatchMedia(query);
      },
    });
  });
  await page.goto("/");

  await page.evaluate(() => document.getElementById("connected-execution-network")?.scrollIntoView());
  const mobileNetwork = page.locator('[data-service-mobile-network="true"]');
  await expect(mobileNetwork).toBeVisible();
  await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toBeVisible();
  await expect(mobileNetwork.locator('[data-service-illustration="true"]')).toBeVisible();
  await expect(mobileNetwork.locator('[data-service-piece]')).toHaveCount(9);

  const services = [
    ["discovery", "Discovery"], ["sourcing", "Sourcing"], ["documentation", "Documentation & Planning"],
    ["procurement", "Procurement"], ["quality", "Quality Testing"], ["packaging", "Packaging"],
    ["logistics", "Logistics"], ["warehouse", "Warehouse"], ["freight", "Freight Forwarding"],
  ];

  for (const [id, title] of services) {
    const piece = mobileNetwork.locator(`[data-service-piece="${id}"]`);
    await piece.click();
    await expect(piece).toHaveAttribute("aria-selected", "true");
    await expect(piece).toHaveAttribute("data-service-selected", "true");
    await expect(mobileNetwork.locator('#service-mobile-details').getByRole("heading", { name: title })).toBeVisible();
    await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-active-service", id);
    await expect(mobileNetwork.locator('[data-service-illustration="true"]')).toHaveAttribute("data-illustration-service", id);
  }

  // Test Prev / Next buttons + world zoom transition
  await mobileNetwork.getByRole("button", { name: "Previous service" }).click();
  await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-active-service", "warehouse");
  await mobileNetwork.getByRole("button", { name: "Next service" }).click();
  await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-active-service", "freight");
  await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-map-view-mode", "world");

  const sourcing = mobileNetwork.locator('[data-service-piece="sourcing"]');
  await sourcing.focus();
  await page.keyboard.press("Enter");
  await expect(sourcing).toHaveAttribute("aria-selected", "true");
  await expect(mobileNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-map-view-mode", "regional");
  await expect(mobileNetwork.locator('[aria-live="polite"]')).toContainText("Selected service: Sourcing");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("tablet service view prioritizes map, illustration, and service selector", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.getElementById("connected-execution-network")?.scrollIntoView());
  const tabletNetwork = page.locator('[data-service-tablet-network="true"]');
  await expect(tabletNetwork).toBeVisible();
  await expect(tabletNetwork.locator('[data-india-network-map="true"]')).toBeVisible();
  await expect(tabletNetwork.locator('[data-service-illustration="true"]')).toBeVisible();
  await tabletNetwork.getByRole("tab", { name: /^09 Freight Forwarding/ }).click();
  await expect(tabletNetwork.locator('[data-india-network-map="true"]')).toHaveAttribute("data-map-view-mode", "world");
  await expect(tabletNetwork.locator('[data-service-illustration="true"]')).toHaveAttribute("data-illustration-service", "freight");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("desktop hero spotlights and persists each bulk execution phase", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const nativeMatchMedia = window.matchMedia.bind(window);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query) => {
        if (query.includes("hover: none") || query.includes("pointer: coarse") || query.includes("update: slow")) {
          return { matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return true; } };
        }
        return nativeMatchMedia(query);
      },
    });
  });
  await page.goto("/");

  const scene = page.locator('[data-hero-panel="execution-map"]');
  const hero = page.locator('[data-natural-scroll-hero="true"]');
  const centeredLayout = hero.locator('[data-hero-centered-layout="true"]');
  await expect(hero.locator('[data-home-parallax-accents]')).toHaveCount(0);
  const heroBox = await hero.boundingBox();
  const layoutBox = await centeredLayout.boundingBox();
  const artwork = scene.locator('[data-hero-bulk-artwork="true"]');
  const artworkBox = await artwork.boundingBox();
  const phaseRailBox = await scene.locator('[data-execution-route="phase-rail"]').boundingBox();
  expect(heroBox.height).toBeGreaterThanOrEqual(700);
  expect(Math.abs((layoutBox.y + layoutBox.height / 2) - (heroBox.y + heroBox.height / 2))).toBeLessThan(45);
  expect(artworkBox.width).toBeGreaterThan(layoutBox.width * 0.55);
  expect(artworkBox.x + artworkBox.width).toBeGreaterThanOrEqual(1416);
  expect(phaseRailBox.y).toBeGreaterThanOrEqual(artworkBox.y + artworkBox.height - 1);

  const planRegion = artwork.locator('[data-hero-phase-region="plan"]');
  const verifyRegion = artwork.locator('[data-hero-phase-region="verify"]');
  const planHighlight = artwork.locator('[data-hero-phase-highlight="plan"]');
  const verifyRail = scene.locator('[data-execution-phase="verify"]');

  await planRegion.hover();
  await expect(scene).toHaveAttribute("data-active-phase", "plan");
  await expect(planHighlight).toHaveCSS("opacity", "1");
  await planRegion.click();
  await expect(planRegion).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0);
  await expect(scene).toHaveAttribute("data-active-phase", "plan");

  await verifyRegion.hover();
  await expect(scene).toHaveAttribute("data-active-phase", "verify");
  await page.mouse.move(0, 0);
  await expect(scene).toHaveAttribute("data-active-phase", "plan");

  await verifyRail.focus();
  await expect(scene).toHaveAttribute("data-active-phase", "verify");
  await page.keyboard.press("Enter");
  await expect(verifyRail).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Tab");
  await expect(scene).toHaveAttribute("data-active-phase", "verify");
});

test("centered desktop hero remains contained on a short laptop viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 650 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const hero = page.locator('[data-natural-scroll-hero="true"]');
  const layout = hero.locator('[data-hero-centered-layout="true"]');
  const scene = hero.locator('[data-hero-panel="execution-map"]');
  await expect(layout).toBeVisible();
  await expect(scene).toHaveAttribute("data-active-phase", "none");
  await expect(hero.locator('[data-home-parallax-accents]')).toHaveCount(0);
  await expect(hero.getByRole("link", { name: /Open Workspace|Join the Open Platform/ })).toBeVisible();
  const paragraphBox = await hero.getByText("Buyers, bulk suppliers, and independent execution partners coordinate domestic and international commodity trade through shared technology, clear handoffs, and visible progress.").boundingBox();
  const ctaBox = await hero.getByRole("link", { name: /Open Workspace|Join the Open Platform/ }).boundingBox();
  const heroBox = await hero.boundingBox();
  const sceneBox = await scene.boundingBox();
  expect(sceneBox.y).toBeGreaterThanOrEqual(heroBox.y);
  expect(sceneBox.y + sceneBox.height).toBeLessThanOrEqual(heroBox.y + heroBox.height + 1);
  expect(ctaBox.y - (paragraphBox.y + paragraphBox.height)).toBeGreaterThanOrEqual(32);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("desktop service story changes only through visitor controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const nativeMatchMedia = window.matchMedia.bind(window);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query) => {
        if (query.includes("hover: none") || query.includes("pointer: coarse") || query.includes("update: slow")) {
          return { matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return true; } };
        }
        return nativeMatchMedia(query);
      },
    });
  });
  await page.goto("/");

  await page.locator("#connected-execution-network").scrollIntoViewIfNeeded();
  const story = page.locator('[data-service-desktop-story="true"]');
  await expect(story).toBeVisible();
  const activePanel = story.locator('[data-active-service]');
  await expect(activePanel).toHaveAttribute("data-active-service", "discovery");

  for (const id of ["quality", "freight", "sourcing", "documentation", "discovery"]) {
    await story.locator(`[data-service-chapter="${id}"]`).click();
    await expect(activePanel).toHaveAttribute("data-active-service", id);
    await expect(story.locator('[data-active-step-summary="true"]')).toContainText(id === "documentation" ? "Documentation & Planning" : new RegExp(id, "i"));
  }
  await story.locator('[data-service-chapter="freight"]').click();
  await expect(activePanel).toHaveAttribute("data-map-view-mode", "world");
  await expect(story.locator('[data-service-illustration="true"]')).toHaveAttribute("data-illustration-service", "freight");
  await story.locator('[data-service-chapter="sourcing"]').click();
  await expect(activePanel).toHaveAttribute("data-map-view-mode", "regional");
  await expect(story.locator('[data-service-illustration="true"]')).toHaveAttribute("data-illustration-service", "sourcing");
  await expect(activePanel.locator('[data-india-dot-matrix="true"]')).toBeVisible();
  await expect(activePanel.locator('[data-network-controls="true"]')).toBeVisible();
  await activePanel.locator('[data-network-controls="true"]').getByRole("button", { name: "Next service" }).click();
  await expect(activePanel).toHaveAttribute("data-active-service", "documentation");
  expect(await activePanel.locator('[data-map-label-visible="true"]').count()).toBeLessThanOrEqual(4);
  const mapBox = await activePanel.boundingBox();
  expect(mapBox.x).toBeGreaterThanOrEqual(0);
  expect(mapBox.x + mapBox.width).toBeLessThanOrEqual(1441);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("public navigation supports hover More dropdown, keyboard dismissal, and isolated styling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const moreButton = page.getByRole("button", { name: /^More/ });
  const directory = page.getByRole("navigation", { name: "All public pages" });
  await moreButton.hover();
  await expect(directory).toBeVisible();
  await directory.hover();
  await expect(directory).toBeVisible();
  await page.mouse.move(10, 600);
  await expect(directory).toHaveCount(0);

  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu", exact: true });
  await menu.click();
  await expect(page.getByRole("navigation", { name: "All public pages" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(page.getByRole("navigation", { name: "All public pages" })).toHaveCount(0);
  await page.goto("/auth");
  await expect(page.locator(".obaol-public")).toHaveCount(0);
});

for (const width of [390, 1279, 1280, 1440]) {
  test(`visitors can find their role and reach registration at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const expectRoute = expect.configure({ timeout: 15_000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (width < 1280) {
      await page.getByRole("button", { name: "Open menu", exact: true }).press("Enter");
      await page.getByRole("link", { name: "Roles overview", exact: true }).press("Enter");
    } else {
      await page.getByRole("navigation", { name: "Primary navigation" })
        .getByRole("link", { name: "Roles", exact: true }).press("Enter");
    }

    await expectRoute(page).toHaveURL(/\/roles$/);
    await page.getByRole("link", { name: "Explore Associate Roles" }).press("Enter");
    await expectRoute(page).toHaveURL(/\/roles\/associate$/);
    await page.getByRole("link", { name: "Register your company" }).press("Enter");
    await expectRoute(page).toHaveURL(/\/auth\?mode=signup$/);

    await page.goto("/roles");
    await page.getByRole("link", { name: "Explore the Operator Role" }).press("Enter");
    await expectRoute(page).toHaveURL(/\/roles\/operator$/);
    await page.getByRole("link", { name: "Register as an Operator" }).press("Enter");
    await expectRoute(page).toHaveURL(/\/auth\?mode=signup&role=operator$/);
  });
}

for (const route of ["/about", "/roles", "/procurement", "/methods", "/privacy-policy"]) {
  test(`shared public styles on ${route}`, async ({ page }) => {
    for (const width of [375, 768, 1440]) {
      for (const theme of ["light", "dark"]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(route);
        await page.evaluate((value) => { document.documentElement.classList.remove("light", "dark"); document.documentElement.classList.add(value); }, theme);
        await expect(page.locator(".obaol-public")).toBeVisible();
        await expect(page.locator("header").first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
  });
}

for (const route of ["/roles", "/roles/operator", "/roles/associate", "/roles/associate/traders"]) {
  test(`role layout uses the shared compact scale on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(route);

      const heading = page.locator("main h1, .public-content-wrapper h1").first();
      await expect(heading).toBeVisible();
      const geometry = await heading.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
          left: rect.left,
          right: rect.right,
        };
      });

      expect(geometry.fontSize).toBeLessThanOrEqual(width < 640 ? 40 : 56);
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(width + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      const contentContainer = page.locator(".public-layout-container").first();
      if (await contentContainer.count()) {
        const containerWidth = await contentContainer.evaluate((element) => element.getBoundingClientRect().width);
        expect(containerWidth).toBeLessThanOrEqual(1296);
      }
    }
  });
}

test("associate directory exposes participation paths, grouped roles, and role guidance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/roles/associate");

  const directory = page.getByRole("navigation", { name: "Business categories" });
  await page.getByRole("link", { name: "Find your company's role" }).press("Enter");
  await expect(page).toHaveURL(/#directory$/);
  await expect(directory.getByRole("link")).toHaveCount(4);
  await directory.getByRole("link", { name: "Supply & Procurement" }).press("Enter");
  await expect(page).toHaveURL(/#group-supply-procurement$/);
  const target = page.getByRole("heading", { name: "Supply & Procurement", exact: true });
  await expect.poll(async () => {
    const heading = await target.boundingBox();
    const header = await page.locator(".public-site-header").boundingBox();
    return Boolean(heading && header && heading.y >= header.y + header.height);
  }).toBe(true);
  expect(await page.locator("#directory").evaluate((directory) =>
    Boolean(directory.compareDocumentPosition(document.getElementById("associate-referrals"))
      & Node.DOCUMENT_POSITION_FOLLOWING)
  )).toBe(true);
  await expect(page.locator("[data-associate-group]")) .toHaveCount(4);
  await expect(page.locator('a[href^="/roles/associate/"]')).toHaveCount(15);
  await expect(page.getByTestId("associate-role-card")).toHaveCount(15);
  for (const card of await page.getByTestId("associate-role-card").all()) {
    await expect(card.getByTestId("associate-card-features").locator("li")).toHaveCount(2);
  }
  await expect(page.getByTestId("associate-role-card").first().getByText("Available now", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "You represent a registered company" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "You are joining as an individual" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Register an Associate company/ })).toHaveAttribute("href", "/auth/register");

  await page.goto("/roles/associate/traders");
  await expect(page.getByRole("heading", { name: "Is this your business?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What your company is responsible for" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "How the workflow starts on OBAOL" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "What to prepare for registration" })).toHaveCount(0);
  const capabilityTable = page.getByRole("table", { name: "Features for Traders" });
  for (const name of ["Problem", "Solution", "Status"]) {
    await expect(capabilityTable.getByRole("columnheader", { name })).toHaveCount(1);
  }
  await expect(capabilityTable.getByText("Live capability", { exact: true })).toHaveCount(3);
  await expect(capabilityTable.getByText("Planned", { exact: true })).toBeVisible();
  await expect(capabilityTable.getByText("Open to collaboration", { exact: true })).toBeVisible();
  await expect(capabilityTable.getByText("Share your workflow needs", { exact: true })).toBeVisible();
  const capabilityBox = await page.getByRole("heading", { name: "Features for Traders" }).boundingBox();
  const qualificationBox = await page.getByRole("heading", { name: "Is this your business?" }).boundingBox();
  expect(capabilityBox.y).toBeLessThan(qualificationBox.y);
  await expect(page.getByRole("link", { name: /Register and discuss collaboration/ })).toHaveAttribute("href", /intent=BOTH/);
  await expect(page.getByRole("link", { name: "Register as an Associate" })).toHaveAttribute("href", /intent=BOTH.*prefill=Traders/);
  await expect(page.getByRole("link", { name: /Register your trading company/ }).first()).toHaveAttribute("href", /intent=BOTH/);
});

test("About marketing sections use one responsive content container", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/about");

    await expect(page.locator(".public-reading-page")).toHaveCount(0);

    const aboutSection = page.locator("#about");
    const sectionBox = await aboutSection.boundingBox();
    expect(sectionBox.x).toBeLessThanOrEqual(1);
    expect(sectionBox.width).toBeGreaterThanOrEqual(width - 1);

    const headingBox = await page.getByRole("heading", { name: "One Operating Context for Physical Trade" }).boundingBox();
    const imageBox = await page.getByRole("img", { name: "Jacob Alwin, Entrepreneur" }).boundingBox();

    await expect(page.getByRole("heading", { name: "Built to Make Bulk Trade Execution More Accountable" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Platform Roles" })).toHaveAttribute("href", "/roles");

    if (width >= 768) {
      expect(imageBox.x).toBeGreaterThan(headingBox.x + headingBox.width);
    } else {
      expect(imageBox.y).toBeGreaterThan(headingBox.y + headingBox.height);
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("theme toggle remains interactive", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const initial = await page.locator("html").getAttribute("class");
  await page.getByRole("button", { name: "Toggle theme" }).filter({ visible: true }).click();
  await expect(page.locator("html")).not.toHaveAttribute("class", initial);
});

test("retired public sections redirect home, including detail URLs", async ({ page }) => {
  for (const route of ["/trade-directory", "/trade-directory/example", "/product", "/product/example", "/companies", "/companies/example", "/obaol", "/obaol/example/product"]) {
    await page.goto(route);
    await expect(page).toHaveURL("/");
  }
});

test("Methods heading remains below the public header", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/methods");
    const headerBottom = await page.locator(".public-header-shell").evaluate(el => el.getBoundingClientRect().bottom);
    const headingTop = await page.getByRole("heading", { name: "Relationship Methods" }).evaluate(el => el.getBoundingClientRect().top);
    expect(headingTop).toBeGreaterThan(headerBottom);
  }
});

test("homepage and How It Works stay responsive below the shared header", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [375, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");

    const header = page.locator(".public-header-shell");
    const heroTitle = page.getByRole("heading", { name: /The B2B Bulk Trade Execution Platform/ });
    const heroMedia = page.locator(".home-hero figure");
    const headerBottom = await header.evaluate((element) => element.getBoundingClientRect().bottom);
    const titleBox = await heroTitle.boundingBox();
    const mediaBox = await heroMedia.boundingBox();
    expect(titleBox.y).toBeGreaterThan(headerBottom);
    expect(width < 1280 ? mediaBox.y > titleBox.y + titleBox.height : mediaBox.x > titleBox.x + titleBox.width).toBe(true);
    if (width >= 1280) {
      await expect(page.locator("header nav[aria-label='Primary navigation']")).toBeVisible();
    } else {
      await expect(page.locator("header nav[aria-label='Primary navigation']")).toBeHidden();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.getByRole("heading", { name: "Ten execution stages. Four phases you can follow." })).toBeVisible();
    if (width >= 768) {
      await expect(page.getByRole("tablist", { name: "Trade workflow phases" })).toBeVisible();
    } else {
      await expect(page.locator("#execution-lifecycle details")).toHaveCount(4);
    }

    await page.goto("/how-it-works");
    const howTitle = page.getByRole("heading", { name: "Trade execution, explained by process." });
    const howHeaderBottom = await header.evaluate((element) => element.getBoundingClientRect().bottom);
    const howTitleTop = await howTitle.evaluate((element) => element.getBoundingClientRect().top);
    expect(howTitleTop).toBeGreaterThan(howHeaderBottom);
    await expect(page.getByRole("heading", { name: "Six stages from requirement to closure" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Filter noise early. Keep accountability visible." })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("public pages keep compact, uniform vertical spacing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/commission-structure");
    await page.waitForTimeout(700);

    const headerBottom = await page.locator(".public-header-shell").evaluate((element) => element.getBoundingClientRect().bottom);
    const eyebrowTop = await page.getByText("Commission Structure", { exact: true }).evaluate((element) => element.getBoundingClientRect().top);
    const heroBottom = await page.getByText(/Simple, step-by-step explanation/).evaluate((element) => element.getBoundingClientRect().bottom);
    const firstPanelTop = await page.locator(".public-layout-container > div.grid").first().evaluate((element) => element.getBoundingClientRect().top);

    expect(eyebrowTop - headerBottom).toBeGreaterThanOrEqual(16);
    expect(eyebrowTop - headerBottom).toBeLessThanOrEqual(72);
    expect(firstPanelTop - heroBottom).toBeLessThanOrEqual(72);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
