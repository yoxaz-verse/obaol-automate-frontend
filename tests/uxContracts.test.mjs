import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (path) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

test("the root viewport allows browser zoom", () => {
  const layout = read("../src/app/layout.tsx");
  assert.equal(layout.includes("userScalable: false"), false);
  assert.equal(layout.includes("maximumScale: 1"), false);
  assert.equal(layout.includes("Skip to main content"), true);
});

test("mobile app shell primitives are present", () => {
  const layout = read("../src/app/layout.tsx");
  const manifest = read("../src/app/manifest.ts");
  const globals = read("../src/app/globals.css");
  const dashboardLayout = read("../src/app/dashboard/DashboardClientLayout.tsx");
  const bottomNav = read("../src/components/dashboard/BottomNav.tsx");
  const table = read("../src/components/CurdTable/common-table.tsx");

  assert.equal(layout.includes('manifest: "/manifest.webmanifest"'), true);
  assert.equal(layout.includes("appleWebApp"), true);
  assert.equal(manifest.includes('display: "standalone"'), true);
  assert.equal(manifest.includes('start_url: "/dashboard"'), true);
  assert.equal(globals.includes("--mobile-app-bottom-space"), true);
  assert.equal(globals.includes(".touch-target"), true);
  assert.equal(globals.includes("100dvh"), true);
  assert.equal(dashboardLayout.includes("h-[100dvh] max-h-[100dvh]"), true);
  assert.equal(dashboardLayout.includes("var(--mobile-app-bottom-space)"), true);
  assert.equal(bottomNav.includes("var(--safe-bottom)"), true);
  assert.equal(table.includes("sm:hidden"), true);
  assert.equal(table.includes("mobileActionColumns"), true);
});

test("the public entry clearly separates Associate and Operator accounts", () => {
  const entry = read("../src/components/Auth/AuthEntry.tsx");
  const login = read("../src/components/Login/login-component.tsx");
  for (const phrase of [
    "For companies and trade businesses",
    "For OBAOL-approved execution specialists",
    "Choose your account",
    'href: "/auth/register"',
    'href: "/auth/operator/register"',
    'signInHref: "/auth/associate"',
    'signInHref: "/auth/operator"',
    "Register as {option.role}",
    "Sign in as {option.role}",
    "Commodity discovery",
    "Verified partners",
    "Execution workflows",
    "Documents and orders",
  ]) assert.equal(entry.includes(phrase), true);
  for (const phrase of [
    "Registering a company?",
    "For independent people coordinating trades, not company registration.",
    'data-testid="persistent-signup-cta"',
    'data-testid="account-not-found-signup-cta"',
    "Create {roleKey === \"associate\" ? \"Associate\" : \"Operator\"} Account",
  ]) assert.equal(login.includes(phrase), true);
  for (const phrase of ["I want to buy", "I want to sell", "I work in operations", "Internal Ops"]) {
    assert.equal(entry.includes(phrase), false);
    assert.equal(login.includes(phrase), false);
  }
});

test("passkey sign-in is rendered only after WebAuthn support is confirmed", () => {
  const login = read("../src/components/Login/login-component.tsx");
  assert.match(login, /passkeySupport === "supported" && \(\s*<Button[\s\S]*?data-testid="passkey-signin"/);
  assert.doesNotMatch(login, /isDisabled=\{passkeySupport !== "supported"/);
  assert.match(login, /startAuthentication\(\{ optionsJSON: optionsResponse\.data\.options \}\)/);
});

test("subcategory deletion is exposed only to admins", () => {
  const categoryDivision = read("../src/components/dashboard/Catalog/category-division.tsx");
  assert.match(categoryDivision, /String\(user\?\.role \|\| ""\)\.toLowerCase\(\) === "admin" && \([\s\S]*?<UserDeleteModal/);
});

test("sample requests use compact sample cards and restrict owner names to admins", () => {
  const list = read("../src/app/dashboard/sample-requests/page.tsx");
  const detail = read("../src/app/dashboard/sample-requests/[id]/page.tsx");

  assert.match(list, /data-testid="sample-request-badge"[\s\S]*Sample/);
  assert.match(list, /\.\.\.\(isAdmin[\s\S]*label: "Owner"/);
  assert.doesNotMatch(list, /label: "Owner", val: buyerDisplay \|\| "—"/);
  assert.match(detail, /\{isAdmin && \([\s\S]*data-testid="sample-request-owner"/);
  assert.match(detail, /const buyerDisplay = isAdmin \? buyerName : ""/);
});

test("active homepage source does not advertise fabricated runtime telemetry", () => {
  const homepage = read("../src/components/home/HomeContent.tsx") + read("../src/components/home/HeroSectionServer.tsx");
  for (const phrase of ["CORE_LATENCY", "AES-256", "SYS_LINK"]) assert.equal(homepage.includes(phrase), false);
});

test("homepage hero leads with one coordinated platform while preserving registration paths", () => {
  const hero = read("../src/components/home/HeroSectionServer.tsx");
  const heroCta = read("../src/components/home/HeroCTA.tsx");
  const header = read("../src/components/home/header.tsx");
  const homepage = read("../src/app/page.tsx");

  for (const phrase of [
    "One platform. Every trade role.",
    "Buyers, bulk suppliers, and independent execution partners coordinate domestic and international commodity trade through shared technology, clear handoffs, and visible progress.",
  ]) assert.equal(hero.includes(phrase), true);
  for (const phrase of ["Open Agro Execution Platform", "Open registration—", "10 verified stages"]) {
    assert.equal(hero.includes(phrase), false);
  }
  assert.equal(heroCta.includes("Open Workspace"), true);
  assert.equal(heroCta.includes('href="#execution-lifecycle"'), true);
  assert.equal(heroCta.includes('const href = !loading && isAuthenticated ? "/dashboard" : "/auth"'), true);
  assert.equal(header.includes('signedIn ? "Open workspace" : "Join Platform"'), true);
  assert.equal(header.includes('href={signedIn ? "/dashboard" : "/auth"}'), true);
  assert.equal(homepage.includes("B2B Bulk Trade Execution Platform"), true);
  assert.equal(homepage.includes("domestic and international agricultural commodity trade"), true);
});

test("homepage hero uses a semantic execution diagram and a visible ten-stage lifecycle", () => {
  const hero = read("../src/components/home/HeroSectionServer.tsx");
  const explorer = read("../src/components/home/HeroStageExplorer.tsx");
  const asciiScenes = read("../src/components/home/hero-ascii/HeroAsciiScenes.tsx");
  const particleScenes = JSON.parse(read("../public/hero-particles/scenes.json"));
  const publicUi = read("../src/app/public-ui.css");
  const heroCta = read("../src/components/home/HeroCTA.tsx");
  const homeContent = read("../src/components/home/HomeContent.tsx");
  const homepage = read("../src/app/page.tsx");
  const globals = read("../src/app/globals.css");
  const stagesBlock = hero.match(/const HERO_STAGES = \[[\s\S]*?\] as const satisfies readonly HeroStage\[\];/)?.[0] ?? "";
  const imagePaths = [...stagesBlock.matchAll(/src: "(\/images\/[^"]+)"/g)].map((match) => match[1]);
  const stageLabels = [...stagesBlock.matchAll(/label: "([^"]+)"/g)].map((match) => match[1]);
  const stageMessages = [...stagesBlock.matchAll(/message: "([^"]+)"/g)].map((match) => match[1]);
  const stagePhases = [...stagesBlock.matchAll(/phase: "([^"]+)"/g)].map((match) => match[1]);

  assert.deepEqual(stageLabels, [
    "Discovery", "Sampling", "Coordination", "Documentation", "Inspection Visit",
    "Quality Testing", "Packaging", "Procurement", "Transport & Freight", "Buyer Receipt & Approval",
  ]);
  assert.equal(stageMessages.length, 10);
  assert.deepEqual([...new Set(stagePhases)], ["Plan", "Verify", "Move", "Receive & Approve"]);
  assert.equal(imagePaths.length, 10);
  assert.equal(new Set(imagePaths).size, 10);
  assert.equal(imagePaths.filter((path) => path.startsWith("/images/execution-flow/")).length, 9);
  assert.equal(imagePaths.filter((path) => path.startsWith("/images/hero-operations/")).length, 0);
  assert.equal(imagePaths.at(-1), "/images/hero-bulk-execution-v7.webp");
  assert.equal(hero.includes('"use client"'), false);
  assert.equal(homeContent.includes('from "@/components/home/HeroSectionServer"'), true);
  assert.equal(hero.includes('data-hero-centered-layout="true"'), true);
  assert.equal(hero.includes("min-h-[clamp(36rem,calc(100svh-6rem),50rem)]"), false);
  assert.equal(hero.includes("max-w-[90rem]"), true);
  assert.equal(hero.includes("text-brand-abyssal dark:text-brand-palladian"), true);
  assert.equal(hero.includes("text-slate-950 dark:text-white"), false);
  assert.equal(hero.includes("xl:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]"), true);
  assert.equal(hero.includes('<ParallaxTradeAccents placement="hero" />'), false);
  assert.equal(explorer.includes("ParallaxTradeAccents"), false);
  assert.equal(homeContent.includes("ParallaxTradeAccents"), false);
  assert.equal(explorer.includes('from "framer-motion"'), false);
  assert.equal(heroCta.includes("pt-5 lg:pt-6"), true);
  assert.equal(explorer.includes('data-hero-panel="execution-map"'), true);
  assert.equal(explorer.includes("lg:px-0 lg:py-0"), true);
  assert.equal(explorer.includes("xl:w-[calc(100%+clamp(3rem,8vw,10rem))]"), false);
  assert.equal(explorer.includes("data-execution-stage={stage.id}"), true);
  assert.equal(explorer.includes('data-execution-stage-band="true"'), true);
  assert.equal(explorer.includes('id="execution-lifecycle"'), true);
  assert.equal(explorer.includes('className="hidden border-y'), false);
  assert.equal(explorer.includes('data-execution-stage-band="true" aria-labelledby="execution-stage-band-title" className="mt-'), false);
  assert.equal(explorer.includes("data-execution-stage-group={phase.slug}"), true);
  assert.equal(explorer.includes('/images/hero-agro-execution-art-v2.webp'), false);
  assert.equal(explorer.includes('/images/hero-operations/port-operations-stock.webp'), false);
  assert.equal(explorer.includes('data-hero-bulk-artwork="true"'), true);
  assert.equal(explorer.includes('from "next/image"'), false);
  assert.equal(explorer.includes('execution-system-map'), true);
  assert.equal(explorer.includes('Trade file / OBL-EX-042'), true);
  assert.equal(explorer.includes('data-active-phase={activePhaseGroup?.slug ?? "none"}'), true);
  assert.equal(explorer.includes('data-hero-phase-region={phase.slug}'), true);
  assert.equal(explorer.includes("<HeroAsciiScenes"), true);
  assert.equal(asciiScenes.includes('data-hero-ascii-canvas="true"'), true);
  assert.equal(asciiScenes.includes('data-particle-renderer="three-shader"'), true);
  assert.equal(asciiScenes.includes('import("three")'), true);
  assert.equal(asciiScenes.includes('fetch("/hero-particles/scenes.json")'), true);
  assert.equal(asciiScenes.includes("new THREE.ShaderMaterial"), true);
  assert.equal(asciiScenes.includes("new THREE.Points"), true);
  assert.equal(asciiScenes.includes("uProgress"), true);
  assert.equal(asciiScenes.includes("/images/execution-flow/08-procurement.webp"), true);
  assert.equal(asciiScenes.includes("/images/execution-flow/05-inspection-visit.webp"), true);
  assert.equal(asciiScenes.includes("/images/execution-flow/09-inland-transportation.webp"), true);
  assert.equal(asciiScenes.includes("/images/hero-bulk-execution-v7.webp"), true);
  assert.equal(asciiScenes.includes("PlanScene"), false);
  assert.equal(asciiScenes.includes("<svg"), false);
  assert.equal(particleScenes.particleCount, 6200);
  assert.deepEqual(particleScenes.scenes.map((scene) => scene.id), ["plan", "verify", "move", "receive-and-approve"]);
  assert.equal(particleScenes.scenes.every((scene) => scene.points.length === particleScenes.particleCount), true);
  assert.equal(publicUi.includes('.hero-particle-webgl'), true);
  assert.equal(publicUi.includes('.hero-particle-fallback.is-visible'), true);
  assert.equal(publicUi.includes('@media (prefers-reduced-motion: reduce)'), true);
  assert.equal(explorer.includes('data-hero-phase-outcome-overlay="true"'), false);
  assert.equal(explorer.includes('min-h-[5.75rem]'), false);
  assert.equal(explorer.includes('aria-pressed={activePhase === phase.phase}'), true);
  assert.equal(explorer.includes('const activeItem = previewItem ?? selectedItem'), true);
  assert.equal(explorer.includes('window.setInterval'), true);
  assert.equal(explorer.includes('}, 5_500)'), true);
  assert.equal(explorer.includes('document.hidden || interactionPaused || autoPaused || !heroInView'), true);
  assert.equal(explorer.includes('setAutoPaused(true)'), true);
  assert.equal(explorer.includes('Resume automatic trade-stage animation'), true);
  assert.equal(explorer.includes('new IntersectionObserver'), true);
  assert.equal(explorer.includes('return () => window.clearInterval(timer)'), true);
  assert.equal(explorer.includes('scale-[1.015]'), false);
  assert.equal(explorer.includes('opacity-55 grayscale-[70%] brightness-[0.55]'), false);
  assert.equal(explorer.includes('data-hero-trade-detail="true"'), true);
  assert.equal(explorer.includes('data-detail-kind={displayedResponsibility ? "responsibility" : "phase"}'), true);
  assert.equal(explorer.includes('const panelVisible = true'), true);
  assert.equal(explorer.includes('data-detail-visible={panelVisible ? "true" : "false"}'), true);
  assert.equal(explorer.includes('aria-hidden={!panelVisible}'), true);
  assert.equal(explorer.includes('panelVisible ? "opacity-100" : "pointer-events-none opacity-0"'), true);
  assert.equal(explorer.includes('transition-opacity duration-300 ease-out'), true);
  assert.equal(explorer.includes('sm:h-[6.75rem]'), true);
  assert.equal(explorer.includes('Black Pepper · 18 MT'), true);
  assert.equal(explorer.includes('Illustrative trade · {displayedPhaseGroup.name}'), true);
  assert.equal(explorer.includes('data-hero-depth-layer='), false);
  assert.equal(explorer.includes("grid-cols-[0.86fr_1.18fr_0.92fr]"), false);
  assert.equal(explorer.includes("rounded-l-["), false);
  assert.equal(explorer.includes("border border-white"), false);
  assert.equal(explorer.includes('const reducedMotion = adaptiveMotion.prefersReducedMotion'), true);
  assert.equal(explorer.includes('reducedMotion ? "" : "transition-'), true);
  assert.equal(asciiScenes.includes("procurement operator records the commodity requirement"), true);
  assert.equal(asciiScenes.includes("warehouse inspector scans stock"), true);
  assert.equal(asciiScenes.includes("loading handoff"), true);
  assert.equal(asciiScenes.includes("records buyer approval"), true);
  assert.equal(explorer.includes("inkArtworkMaskStyle"), false);
  assert.equal(explorer.includes("[02] Execution lifecycle"), true);
  assert.equal(explorer.includes("10 connected stages"), true);
  assert.equal(explorer.includes("Complete trade execution"), false);
  assert.equal(explorer.includes("From origin to delivery"), false);
  assert.equal(explorer.includes('data-execution-route="phase-rail"'), true);
  assert.equal(explorer.includes('data-execution-map="hierarchical"'), true);
  assert.equal(explorer.includes('data-execution-layout="single-rail"'), true);
  assert.equal(explorer.includes('className="min-w-[68rem] px-[7%] sm:px-[9%]"'), true);
  assert.equal(explorer.includes('data-execution-responsibility-grid="true"'), false);
  assert.equal(explorer.includes('aria-label="Execution phases: Plan, Verify, Move, and Receive and Approve"'), true);
  assert.equal(explorer.includes("data-execution-phase={phase.slug}"), true);
  assert.equal(explorer.includes('onMouseEnter={() => preview({ kind: "phase", id: phase.phase })}'), true);
  assert.equal(explorer.includes('onFocus={() => preview({ kind: "phase", id: phase.phase })}'), true);
  assert.equal(explorer.includes('onClick={() => select({ kind: "phase", id: phase.phase })}'), true);
  assert.equal(explorer.includes('data-execution-responsibility={responsibility.id}'), true);
  assert.equal(explorer.includes('data-parent-phase={parentPhase.slug}'), true);
  assert.equal(explorer.includes('onClick={() => select({ kind: "responsibility", id: responsibility.id })}'), true);
  assert.equal(explorer.includes('data-node-size="milestone"'), true);
  assert.equal(explorer.includes('data-node-size="responsibility"'), true);
  assert.equal(explorer.includes('data-node-hit-target="milestone"'), true);
  assert.equal(explorer.includes('data-node-hit-target="responsibility"'), true);
  assert.equal(explorer.includes('flex size-11 snap-center'), true);
  assert.equal(explorer.includes('flex size-10 -translate-x-1/2'), true);
  assert.equal(explorer.includes('pointer-events-none absolute top-6'), true);
  assert.equal(explorer.includes('{responsibility.label}</span>'), false);
  assert.equal(explorer.includes('const railPosition = (index: number)'), true);
  assert.equal(explorer.includes('style={{ left: `${railPosition(index)}%` }}'), true);
  const responsibilityLabels = [...explorer.matchAll(/id: "[^"]+", label: "([^"]+)", phase:/g)].map((match) => match[1]);
  assert.deepEqual(responsibilityLabels, [
    "Buyer Requirement", "Supplier Sourcing", "Sampling",
    "Documentation", "Warehouse Inspection", "Quality & COA",
    "Payment Readiness", "Packaging & Fumigation", "Inland Transport",
    "CHA & Customs", "Freight Forwarding", "Buyer Receipt & Acceptance",
  ]);
  assert.equal(explorer.includes("Licensed Customs House Agent or customs broker"), true);
  assert.equal(explorer.includes("OBAOL coordinates"), true);
  assert.equal(explorer.includes('data-execution-route="stepped"'), false);
  assert.equal(explorer.includes("stages.filter("), true);
  assert.equal(explorer.includes('data-execution-stage-grid="true"'), true);
  assert.equal(explorer.includes("grid-cols-1"), true);
  assert.equal(explorer.includes("md:grid-cols-2"), true);
  assert.equal(explorer.includes("xl:grid-cols-[3fr_3fr_3fr_1.2fr]"), true);
  assert.equal(explorer.includes("Connected bulk trade execution network"), true);
  assert.equal(explorer.includes("animate-ping"), false);
  assert.equal(explorer.includes("group-hover:scale"), false);
  assert.equal(explorer.includes("<svg"), false);
  assert.equal(explorer.includes("xl:w-[calc"), false);
  assert.equal(explorer.includes('aria-label="All ten execution stages grouped by phase"'), true);
  assert.equal(explorer.includes('role="tablist"'), false);
  assert.equal(explorer.includes("setActiveIndex"), false);
  assert.equal(explorer.includes("setInterval"), true);
  assert.equal(explorer.includes("setTimeout"), false);
  assert.equal(heroCta.includes('<NavigationActionLink'), true);
  assert.equal(heroCta.includes('<a href="#execution-lifecycle"'), true);
  assert.equal(heroCta.includes("Start Buying"), false);
  assert.equal(heroCta.includes("Start Selling"), false);
  assert.equal(heroCta.includes("Work in Operations"), false);
  assert.equal(hero.includes("animate-ping"), false);
  assert.equal(hero.includes("<HeroStageBand"), false);
  assert.equal(homeContent.includes("<HeroStageBand stages={HERO_STAGES} />"), true);
  assert.equal(homeContent.indexOf("<HeroStageBand stages={HERO_STAGES} />") < homeContent.indexOf("<DesktopDownloadSection />"), true);
  assert.equal(homeContent.indexOf("<HeroStageBand stages={HERO_STAGES} />") < homeContent.indexOf("<PerspectiveGateway />"), true);
  assert.equal(hero.includes('data-natural-scroll-hero="true"'), true);
  assert.equal(hero.includes('lg:sticky lg:top-28'), false);
  assert.equal(homepage.includes('className="obaol-home bg-background text-foreground"'), true);
  assert.equal(homepage.includes("overflow-hidden"), false);
  assert.equal(globals.includes("overflow-x: clip !important"), true);

  for (const imagePath of imagePaths) {
    const assetUrl = new URL(`../public${imagePath}`, import.meta.url);
    assert.equal(existsSync(fileURLToPath(assetUrl)), true, `${imagePath} should exist`);
  }
  assert.equal(existsSync(fileURLToPath(new URL("../public/images/order-execution-laptop.webp", import.meta.url))), true);
  assert.equal(existsSync(fileURLToPath(new URL("../public/images/hero-agro-execution-art-v2.webp", import.meta.url))), true);
  assert.equal(existsSync(fileURLToPath(new URL("../public/images/hero-bulk-execution-v3.webp", import.meta.url))), true);
  assert.equal(existsSync(fileURLToPath(new URL("../public/images/hero-bulk-execution-v4.webp", import.meta.url))), true);
  assert.equal(existsSync(fileURLToPath(new URL("../src/components/home/ParallaxTradeAccents.tsx", import.meta.url))), false);
  assert.equal(existsSync(fileURLToPath(new URL("../public/images/home-accents", import.meta.url))), false);
});

test("homepage services explain responsibilities before geographic movement across desktop, tablet, and mobile", () => {
  const services = read("../src/components/home/ServiceShowcase.tsx");
  const mobileTablet = read("../src/components/home/trade-network/MobileTabletServiceViews.tsx");
  const chapters = read("../src/components/home/trade-network/executionChapters.ts");
  const networkMap = read("../src/components/home/trade-network/IndiaTradeNetworkMap.tsx");
  const responsibilityFlow = read("../src/components/home/trade-network/ResponsibilityFlow.tsx");
  const geoData = read("../src/components/home/trade-network/indiaGeoData.ts");
  const nodesData = read("../src/components/home/trade-network/tradeNodesData.ts");
  const illustrationFrame = read("../src/components/home/trade-network/ServiceIllustrationFrame.tsx");
  const homeContent = read("../src/components/home/HomeContent.tsx");
  const hero = read("../src/components/home/HeroSectionServer.tsx");
  const homepage = read("../src/app/page.tsx");
  const chapterIds = [...chapters.matchAll(/id:\s*"([^"]+)",\s*\n\s*title:/g)].map((match) => match[1]);
  const imagePaths = [...chapters.matchAll(/image:\s*"([^"]+\.webp)"/g)].map((match) => match[1]);

  assert.deepEqual(chapterIds, [
    "discovery", "sourcing", "documentation", "quality", "procurement",
    "packaging", "logistics", "warehouse", "freight",
  ]);
  assert.equal(imagePaths.length, 9);
  assert.equal(new Set(imagePaths).size, 9);
  assert.equal(imagePaths[0], "/images/execution-flow/01-discovery-art-v2.webp");
  for (const imagePath of imagePaths) {
    const assetUrl = new URL(`../public${imagePath}`, import.meta.url);
    assert.equal(existsSync(fileURLToPath(assetUrl)), true, `${imagePath} should exist`);
  }
  assert.equal(services.includes('data-service-showcase="true"'), true);
  assert.equal(mobileTablet.includes('data-service-mobile-network="true"'), true);
  assert.equal(mobileTablet.includes('data-service-tablet-network="true"'), true);
  assert.equal(services.includes('data-service-desktop-story="true"'), true);
  assert.equal(services.includes("lg:grid-cols-[minmax(13rem,0.25fr)_minmax(0,0.75fr)]"), true);
  assert.equal(mobileTablet.includes('aria-label="Execution stages"'), true);
  assert.equal(mobileTablet.includes("snap-mandatory"), true);
  assert.equal(services.includes("sticky top-24"), true);
  assert.equal(services.includes('active.visualMode === "responsibility-flow"'), true);
  assert.equal(mobileTablet.includes('active.visualMode === "responsibility-flow"'), true);
  assert.equal(responsibilityFlow.includes('data-responsibility-flow={service.id}'), true);
  assert.equal(responsibilityFlow.includes("Responsible actor"), true);
  assert.equal(responsibilityFlow.includes("Responsibility"), true);
  assert.equal(responsibilityFlow.includes("Handoff outcome"), true);
  assert.equal(responsibilityFlow.includes('aria-expanded={expanded}'), true);
  assert.equal(services.includes("IntersectionObserver"), false);
  assert.equal(mobileTablet.includes('data-active-step-summary="true"'), true);
  assert.equal(networkMap.includes('data-india-network-map="true"'), true);
  assert.equal(networkMap.includes('data-active-service={activeService.id}'), true);
  assert.equal(networkMap.includes('data-map-view-mode={config.camera.mode}'), true);
  assert.equal(networkMap.includes('data-world-dot-matrix="true"'), true);
  assert.equal(networkMap.includes('data-india-dot-matrix="true"'), true);
  assert.equal(networkMap.includes('data-network-controls="true"'), false);
  assert.equal(networkMap.includes("primaryLabelNodeIds"), true);
  assert.equal(chapters.includes("primaryLabelNodeIds"), true);
  assert.equal(geoData.includes("INDIA_DOTS"), true);
  assert.equal(geoData.includes("WORLD_DOTS"), true);
  assert.equal(nodesData.includes("MAP_CAMERAS"), true);
  for (const phrase of [
    "Buyer and supplier matching", "Sourcing partners", "Documentation specialists",
    "Procurement partners", "Independent labs", "Packaging providers", "Transport partners",
    "Warehouse operators", "Freight forwarders",
  ]) assert.equal(chapters.includes(phrase), true);
  for (const participant of [
    "Buyers", "Suppliers", "Operators", "Associates", "Sourcing partners",
    "Procurement partners", "Documentation specialists", "Independent labs",
    "Packaging providers", "Transport partners", "Warehouse providers", "Freight forwarders",
  ]) assert.equal(chapters.includes(participant), true);
  assert.equal(services.includes("Different specialists. One connected trade."), true);
  assert.equal(services.includes("OBAOL connects the work without replacing the people performing it."), true);
  assert.equal(hero.includes("One platform. Every trade role."), true);
  assert.equal(homeContent.includes("OBAOL is the technology and coordination platform"), true);
  assert.equal(homeContent.includes("Independent trade participants do the specialist work."), true);
  assert.equal(homepage.includes("B2B Bulk Trade Execution Platform"), true);
  assert.equal(homeContent.indexOf("<DeferredServiceShowcase />") < homeContent.indexOf('<section id="capability-explorer"'), true);
  assert.equal(homeContent.indexOf("<HeroStageBand stages={HERO_STAGES} />") < homeContent.indexOf("<DeferredServiceShowcase />"), true);
  assert.equal(homeContent.indexOf("<HeroStageBand stages={HERO_STAGES} />") < homeContent.indexOf("<PerspectiveGateway />"), true);
});

test("the OBAOL perspective gateway presents a premium three-card entry point", () => {
  const perspective = read("../src/components/home/PerspectiveGateway.tsx");
  assert.equal(perspective.includes('aria-labelledby="obaol-perspective-heading"'), true);
  assert.equal(perspective.includes("Trade is more than buying and selling."), true);
  assert.equal(perspective.includes('href: "/why-obaol"'), true);
  assert.equal(perspective.includes('href: "/trust"'), true);
  assert.equal(perspective.includes('href: "/roles"'), true);
  assert.equal(perspective.includes("Market context"), true);
  assert.equal(perspective.includes("Verified execution"), true);
  assert.equal(perspective.includes("Role-based participation"), true);
  assert.equal(perspective.includes('data-perspective-card="true"'), true);
  assert.equal(perspective.includes('number: "01 / 03"'), true);
  assert.equal(perspective.includes('number: "02 / 03"'), true);
  assert.equal(perspective.includes('number: "03 / 03"'), true);
  assert.equal(perspective.includes("FiArrowRight"), true);
  assert.equal(perspective.includes("FiCompass"), true);
  assert.equal(perspective.includes("FiShield"), true);
  assert.equal(perspective.includes("FiUsers"), true);
  assert.equal(perspective.includes("bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)]"), false);
});

test("retired public commodity sections are absent from navigation and redirect home", () => {
  const header = read("../src/components/home/header.tsx");
  const footer = read("../src/components/home/footer.tsx");
  const directory = read("../src/app/product/page.tsx");
  const middleware = read("../src/middleware.ts");
  const navigation = read("../src/data/publicNavigation.ts");
  for (const route of ["/trade-directory", "/product", "/companies", "/obaol"]) {
    assert.equal(navigation.includes(`href: "${route}"`), false);
    assert.equal(middleware.includes(`"${route}"`), true);
  }
  assert.equal(footer.includes('name: "Catalog"'), false);
  assert.equal(directory.includes("Commodity"), true);
  assert.equal(directory.includes(">Catalog<"), true);
  assert.equal(directory.includes('placeholder="Search commodities"'), true);
  assert.equal(directory.includes("No commodities available"), true);
  assert.equal(directory.includes("OBAOL does not own or sell these commodities"), true);
  assert.equal(directory.includes("/api/trade-directory"), true);
  assert.equal(middleware.includes('target.pathname = "/"'), true);
  assert.equal(middleware.includes('hostResolution.kind === "platform"'), true);
  assert.equal(read("../src/app/sitemap.ts").includes('url: `${baseUrl}/trade-directory'), false);
  assert.equal(read("../src/app/sitemap.ts").includes('url: `${baseUrl}/obaol'), false);
  assert.equal(read("../src/app/robots.ts").includes('"/trade-directory"'), false);
  assert.equal(read("../src/utils/seo.ts").includes('"@type": "SearchAction"'), false);
  assert.equal(read("../src/app/layout.tsx").includes('"@type": "SearchAction"'), false);
  for (const phrase of ["Associate Trade Directory", "Associate-traded", "Associate coverage"]) {
    assert.equal((header + footer + directory).includes(phrase), false);
  }
});

test("footer careers link redirects to the OBAOL hiring portal", () => {
  const footer = read("../src/components/home/footer.tsx");
  const nextConfig = read("../next.config.mjs");
  assert.equal(footer.includes('{ name: "Careers", href: "/careers" }'), true);
  assert.equal(nextConfig.includes('source: "/careers"'), true);
  assert.equal(nextConfig.includes('destination: "https://hiring.obaol.com/careers"'), true);
});

test("Methods uses the shared public header with separate heading styles", () => {
  const page = read("../src/app/methods/page.tsx");
  const css = read("../src/app/methods/methods.css");
  assert.equal(page.includes("<Header />"), true);
  assert.equal(page.includes('className="methods-heading"'), true);
  assert.equal(css.includes(".methods-heading"), true);
  assert.equal(css.includes("padding: calc(8rem + var(--safe-top, 0px))"), true);
});

test("dashboard discovery uses Trade Listings terminology", () => {
  const access = read("../src/utils/dashboardAccess.ts");
  const discovery = read("../src/app/dashboard/marketplace/page.tsx");
  assert.equal(access.includes('label: "Trade Listings"'), true);
  assert.equal(access.includes('label: "My Trade Listings"'), true);
  assert.equal(access.includes('label: "Commodity Directory"'), true);
  assert.equal(discovery.includes("Trade Listing Discovery"), true);
  assert.equal(discovery.includes('aria-label="Trade listing status"'), true);
  assert.equal(discovery.includes('title="Today’s Live"'), true);
});

test("associate catalog explains curation and directs empty catalogs to Trade Listings", () => {
  const rates = read("../src/features/catalog/rates/VariantRateWorkspace.tsx");
  assert.equal(rates.includes('rate === "catalogItem" && isAssociateUser'), true);
  assert.equal(rates.includes("How your catalog works"), true);
  assert.equal(rates.includes("products offered by other"), true);
  assert.equal(rates.includes("original trade listing remains unchanged"), true);
  assert.equal(rates.includes("No products added yet"), true);
  assert.equal(rates.includes("Browse Trade Listings"), true);
  assert.equal(rates.includes('router.push("/dashboard/marketplace")'), true);
});

test("marketplace rates are revealed explicitly and past enquiries warn buyers", () => {
  const rates = [
    read("../src/features/catalog/rates/VariantRateWorkspace.tsx"),
    read("../src/features/catalog/rates/enquiry/CreateEnquiryButton.tsx"),
    read("../src/features/catalog/rates/enquiry/EnquirySuccess.tsx"),
    read("../src/features/catalog/rates/MarketplacePrice.tsx"),
  ].join("\n");
  const access = read("../src/utils/dashboardAccess.ts");
  assert.equal(rates.includes("Reveal Rate"), true);
  assert.equal(rates.includes("Previous listed price"), true);
  assert.equal(rates.includes("This is an older listing"), true);
  assert.equal(rates.includes("Price and stock require confirmation"), true);
  assert.equal(rates.includes('className="flex-col-reverse sm:flex-row sm:justify-end"'), true);
  assert.equal(rates.includes("Continue with Enquiry"), true);
  assert.equal(rates.includes("Enquiry Created"), true);
  assert.equal(rates.includes("Open Enquiry Details"), true);
  assert.equal(rates.includes("Go to Enquiries"), false);
  assert.equal(rates.includes("Next Step"), false);
  assert.equal(rates.includes("Our team will respond within 10 minutes"), false);
  assert.equal(access.includes('path: "/dashboard/rate-interest"'), true);
});

test("marketplace enquiry is available for foreign listings while owners manage their own", () => {
  const rates = [
    read("../src/features/catalog/rates/VariantRateWorkspace.tsx"),
    read("../src/features/catalog/rates/enquiry/CreateEnquiryButton.tsx"),
  ].join("\n");
  assert.equal(rates.includes("item.isMarketplaceView &&\n                          !item.isOwnedByViewer &&\n                          (isAssociateUser || isAdminUser)"), true);
  assert.equal(rates.includes("Manage listing"), true);
  assert.equal(rates.includes("isAssociateUser && !Boolean(item.isOwnedByViewer)"), true);
  assert.match(rates, /variantRate\??\.isLive \? "Enquire" : "Check Current Price"/);
  assert.equal(rates.includes("canCreateMarketplaceEnquiry ? (\n                                    <CreateEnquiryButton"), true);
  assert.equal(rates.includes("variantRate={item}\n                                      compact"), true);
});

test("trade listings refresh active views and exclude owned live marketplace rows", () => {
  const marketplace = read("../src/app/dashboard/marketplace/page.tsx");
  const product = read("../src/app/dashboard/product/page.tsx");
  const query = read("../src/components/queryComponent.tsx");
  const rates = read("../src/features/catalog/rates/VariantRateWorkspace.tsx");
  assert.equal(marketplace.includes("isLive: true, excludeOwned: true"), true);
  assert.equal(marketplace.includes('isActive={currentTable === "marketplace-live"}'), true);
  assert.equal(product.includes('isActive={currentTable === "mine"}'), true);
  assert.equal(query.includes("refetchIntervalInBackground: false"), true);
  assert.equal(query.includes('refetchOnWindowFocus: refreshEnabled ? "always" : false'), true);
  assert.equal(rates.includes("invalidateListingQueries(queryClient)"), true);
  assert.equal(rates.includes("LISTING_ACTION_CLASS"), true);
});

test("trade listings allow authorized users to add stock even when inventory exists", () => {
  const rates = [
    read("../src/features/catalog/rates/VariantRateWorkspace.tsx"),
    read("../src/features/catalog/rates/InventoryEditorDialog.tsx"),
  ].join("\n");

  assert.equal(rates.includes("+ Add Stock"), true);
  assert.doesNotMatch(
    rates,
    /const canAddInventory =[\s\S]{0,160}!item\.hasInventory/,
  );
  assert.match(rates, /queryKey: \["inventory-status"\]/);
  assert.equal(rates.includes('message: "Stock added successfully."'), true);
  assert.equal(rates.includes('message: "Enter a valid quantity in MT."'), true);
  assert.equal(rates.includes('label="Product Variant"'), true);
  assert.equal(rates.includes('productVariantRoutes.getAll'), true);
  assert.match(rates, /product:\s*productId/);
  assert.equal(rates.includes('setSelectedVariantId(currentVariantId)'), true);
  assert.equal(rates.includes('productVariant: selectedVariantId'), true);
  assert.equal(rates.includes('message: "Select a valid product variant."'), true);
  assert.equal(rates.includes('Unable to load product variants.'), true);
  assert.equal(rates.includes('No available variants were found for this product.'), true);
  assert.equal(rates.includes('Add a variant'), true);
  assert.equal(rates.includes('/dashboard/catalog/additions?type=productVariant&returnTo=/dashboard/product'), true);
});

test("past marketplace listings show last-live age to admins only", () => {
  const rates = [
    read("../src/features/catalog/rates/VariantRateWorkspace.tsx"),
    read("../src/features/catalog/rates/ListingFreshness.tsx"),
  ].join("\n");

  assert.equal(rates.includes("lastLiveDateRaw"), true);
  assert.equal(rates.includes("Last live {label}"), true);
  assert.match(
    rates,
    /roleLower === "admin" &&\s+isMarketplaceView &&\s+!isLive/,
  );
  assert.equal(rates.match(/<LastLiveAgeBadge/g)?.length, 4);
});

test("listing deletion uses a stable non-dismissible confirmation modal", () => {
  const rates = read("../src/features/catalog/rates/VariantRateWorkspace.tsx");
  const deletion = read("../src/components/CurdTable/delete.tsx");
  assert.equal(rates.includes("const [pendingDeletion, setPendingDeletion]"), true);
  assert.equal(rates.includes("onPress={() => setPendingDeletion(item)}"), true);
  assert.equal(rates.includes("{pendingDeletion && ("), true);
  assert.equal(rates.includes("onClose={() => setPendingDeletion(null)}"), true);
  assert.equal(deletion.includes("isDismissable={false}"), true);
  assert.equal(deletion.includes("isKeyboardDismissDisabled"), true);
  assert.equal(deletion.includes("hideCloseButton={isControlled || loading}"), true);
  assert.equal(deletion.includes("if (submittingRef.current) return;"), true);
  assert.equal(deletion.includes("if (!isControlled && !nextOpen) closeModal();"), true);
  assert.equal(deletion.includes('aria-label="Close delete confirmation"'), true);
});

test("rate interest links viewers to highlighted company associates with contact actions", () => {
  const interest = read("../src/app/dashboard/rate-interest/page.tsx");
  const companies = read("../src/app/dashboard/companies/page.tsx");
  assert.equal(interest.includes("companyId=${encodeURIComponent(companyId)}&associateId=${encodeURIComponent(viewerId)}"), true);
  assert.equal(interest.includes("companyId=${encodeURIComponent(companyId)}`"), true);
  assert.equal(interest.includes("mailto:${row.viewerEmail}"), true);
  assert.equal(interest.includes("tel:${phoneHref(row.viewerPhone)}"), true);
  assert.equal(companies.includes('searchParams.get("associateId")'), true);
  assert.equal(companies.includes('scrollIntoView({ behavior: "smooth", block: "center" })'), true);
  assert.equal(companies.includes("Rate viewer"), true);
  assert.equal(companies.includes("mailto:${associateEmail}"), true);
  assert.equal(companies.includes("tel:${associatePhone.replace"), true);
});

test("variant rate wizard Commodity Directory CTA opens Commodity Directory", () => {
  const wizard = read("../src/components/dashboard/Catalog/VariantRateWizardModal.tsx");
  assert.equal(wizard.includes("Go to Commodity Directory"), true);
  assert.equal(wizard.includes("Go to Global Catalog"), false);
  assert.equal(wizard.includes('router.push("/dashboard/catalog")'), true);
  assert.equal(wizard.includes('onClick={() => router.push("/dashboard/product")}'), false);
});

test("variant rate wizard opens as a responsive right-side drawer", () => {
  const wizard = read("../src/components/dashboard/Catalog/VariantRateWizardModal.tsx");
  assert.equal(wizard.includes('wrapper: "!items-stretch !justify-end overflow-hidden"'), true);
  assert.equal(wizard.includes("sm:max-w-[900px]"), true);
  assert.equal(wizard.includes("h-[100dvh] max-h-[100dvh] w-screen"), true);
  assert.equal(wizard.includes('x: "100%"'), true);
  assert.equal(wizard.includes("sm:rounded-l-2xl"), true);
  assert.equal(wizard.includes('isDismissable={false}'), true);
  assert.equal(wizard.includes('isKeyboardDismissDisabled={true}'), true);
});

test("published variant rates are status-only and expose a one-hour delete window", () => {
  const listing = read("../src/features/catalog/rates/VariantRateWorkspace.tsx")
    + read("../src/features/catalog/rates/constants.ts");
  const inventory = read("../src/components/dashboard/Inventory/InventoryList.tsx");

  assert.match(listing, /LISTING_DELETE_WINDOW_MS = 60 \* 60 \* 1000/);
  assert.match(listing, /Listing locked — only status can be changed/);
  assert.doesNotMatch(listing, /rate === "variantRate"[\s\S]{0,500}<EditModal/);
  assert.match(inventory, /Price locked/);
  assert.doesNotMatch(inventory, /Update Published Rate/);
  assert.doesNotMatch(inventory, /Rate updated successfully/);
});

test("seller listings distinguish requested live state from marketplace publication", () => {
  const listing = read("../src/features/catalog/rates/VariantRateWorkspace.tsx");
  assert.equal(listing.includes('typeof item.publiclyVisible === "boolean"'), true);
  assert.equal(listing.includes('"AWAITING APPROVAL"'), true);
  assert.equal(listing.includes("Not currently live —"), true);
  assert.equal(listing.includes("is awaiting approval"), true);
  assert.equal(listing.includes("was not approved"), true);
  assert.equal(listing.includes("Admin note:"), true);
  assert.match(listing, /const isLive = item\.publiclyVisible \?\? item\.isLive/g);
});

test("variant rate wizard uses searchable, dependent commodity controls", () => {
  const wizard = read("../src/components/dashboard/Catalog/VariantRateWizardModal.tsx");
  assert.equal(wizard.includes("CommodityPicker"), true);
  assert.equal(wizard.includes("ResizeObserver"), true);
  assert.equal(wizard.includes("fetchCatalogHierarchyOptions"), true);
  assert.equal(wizard.includes("renderCommodityAutocomplete"), true);
  assert.equal(wizard.includes('field: "category"'), true);
  assert.equal(wizard.includes('field: "subCategory"'), true);
  assert.equal(wizard.includes('field: "product"'), true);
  assert.equal(wizard.includes('field: "productVariant"'), true);
  assert.equal(wizard.includes('style={menuWidth ? { width: `${menuWidth}px`, maxWidth: "calc(100vw - 2rem)" } : undefined}'), true);
  assert.equal(wizard.includes('base: "!w-full max-w-[calc(100vw-2rem)]"'), true);
  assert.equal(wizard.includes('content: "!w-full"'), true);
  assert.equal(wizard.includes('motionProps={{ className: "w-full" }}'), true);
  assert.equal(wizard.includes('querySelector<HTMLButtonElement>("[data-commodity-trigger]")'), true);
  assert.equal(wizard.includes('data-commodity-trigger={field}'), true);
  assert.equal(wizard.includes('aria-expanded:!scale-100'), true);
  assert.equal(wizard.includes('if (nextOpen) updateMenuWidth();'), true);
  assert.equal(wizard.includes('selectionBehavior="replace"'), true);
  assert.equal(wizard.includes("onSelectionChange={(keys) =>"), true);
  assert.equal(wizard.includes("onAction={(key) =>"), false);
  assert.equal(wizard.includes('option.getClientRects().length > 0'), true);
  assert.equal(wizard.includes('trigger.getClientRects().length > 0'), true);
  assert.equal(wizard.includes('<PopoverContent\n          style={menuWidth'), false);
  assert.equal(wizard.includes('data-commodity-menu={field}'), true);
  assert.equal(wizard.includes("requestVersions.current"), true);
  assert.equal(wizard.includes("Could not load products."), true);
  assert.equal(wizard.includes(">Retry</Button>"), true);
  assert.equal(wizard.includes("max-h-[min(16rem,40vh)]"), true);
  assert.equal(wizard.includes("Select subcategory first"), true);
  assert.equal(wizard.includes('status: "idle" | "loading" | "success" | "empty" | "error"'), true);
  assert.equal(wizard.includes('new AbortController()'), true);
  assert.equal(wizard.includes("This subcategory is not associated with the selected category."), true);
  assert.equal(wizard.includes(">Refresh</Button>"), true);
  assert.equal(wizard.includes("isCurrentStepIncomplete"), true);
  assert.equal(wizard.includes('label="Search product directly"'), true);
  assert.equal(wizard.includes('"/catalog/products/search"'), true);
  assert.equal(wizard.includes("selectDirectProduct"), true);
  assert.equal(wizard.includes("<FiCheck className=\"shrink-0 text-obaol-500\""), false);
});

test("admin catalog workbook import is exposed from the directory", () => {
  const catalog = read("../src/app/dashboard/catalog/page.tsx");
  const importer = read("../src/app/dashboard/catalog/import/page.tsx");
  assert.equal(catalog.includes('href="/dashboard/catalog/import"'), true);
  assert.equal(importer.includes('postMultipart("/catalog/import"'), true);
  assert.equal(importer.includes('instance.get("/catalog/import/template"'), true);
  assert.equal(importer.includes("Category, Subcategory, Product, Variant"), true);
});

test("variant rate classification is written atomically and hierarchy remains neutral", () => {
  const wizard = read("../src/components/dashboard/Catalog/VariantRateWizardModal.tsx");
  const catalog = read("../src/app/dashboard/catalog/page.tsx");
  const categoryGrid = read("../src/components/dashboard/Catalog/category-grid.tsx");
  const productList = read("../src/components/dashboard/Catalog/product-list.tsx");

  assert.equal(wizard.includes("...classificationPayload"), true);
  assert.equal(wizard.includes("patchData"), false);
  assert.equal(wizard.includes("saving-product"), false);
  assert.equal(catalog.includes("Catalog Classification Tabs"), false);
  assert.equal(categoryGrid.includes("isConventional"), false);
  assert.equal(productList.includes("classificationBadges"), false);
  assert.equal(categoryGrid.includes("grid-cols-1 sm:grid-cols-2"), true);
});

test("catalog grid cards respond to their container without compressing controls", () => {
  const variantRate = [
    read("../src/features/catalog/rates/VariantRateWorkspace.tsx"),
    read("../src/features/catalog/rates/enquiry/CreateEnquiryButton.tsx"),
  ].join("\n");
  const globals = read("../src/app/globals.css");

  assert.equal(variantRate.includes('viewMode === "grid"\n                          ? "catalog-responsive-grid"'), true);
  assert.equal(variantRate.includes("catalog-card-compact-actions"), true);
  assert.equal(variantRate.includes('className="min-w-0 flex-1"'), true);
  assert.equal(variantRate.includes("compact?: boolean"), true);
  assert.equal(variantRate.includes("w-10 min-w-10 max-w-10 shrink-0"), true);
  assert.equal(variantRate.includes("w-full min-w-0 gap-1 px-2 text-[9px] tracking-normal"), true);
  assert.equal(variantRate.includes("catalog-card-status-row"), true);
  assert.equal(variantRate.includes("grid-cols-[minmax(0,1fr)_auto]"), true);
  assert.equal(variantRate.includes("catalog-card-location col-span-2 block min-w-0 max-w-full truncate pt-1"), true);
  assert.equal((variantRate.match(/catalog-empty-icon-stage/g) || []).length, 4);
  assert.equal((variantRate.match(/catalog-empty-icon-badge/g) || []).length, 4);
  assert.equal((variantRate.match(/dashboard-companion-safe-actions/g) || []).length >= 2, true);
  assert.equal(variantRate.includes("Listing status"), true);
  assert.equal(variantRate.includes('layout="inline"'), true);
  assert.equal(variantRate.includes("More options for"), true);
  assert.equal(variantRate.includes('placement="top-end"'), true);
  assert.equal(variantRate.includes("shouldFlip"), true);
  assert.equal(variantRate.includes("containerPadding={12}"), true);
  assert.equal(variantRate.includes("w-[min(13rem,calc(100vw-1.5rem))]"), true);
  assert.equal(variantRate.includes("openActionMenuId"), true);
  assert.equal(variantRate.includes("break-words text-sm font-bold leading-snug"), true);
  assert.equal(variantRate.includes("/dashboard/warehouses?warehouseId="), true);
  assert.equal(variantRate.includes("item.warehouseName"), true);
  assert.equal(globals.includes("repeat(auto-fill, minmax(min(100%, 13.5rem), 1fr))"), true);
  assert.equal(globals.includes("@container catalog-card (max-width: 15rem)"), true);
  assert.equal(globals.includes(".catalog-card-standard-actions"), true);
  assert.equal(globals.includes(".catalog-card-location"), true);
  assert.equal(globals.includes(".catalog-empty-icon-stage"), true);
  assert.equal(globals.includes(".catalog-empty-icon-badge"), true);
  assert.equal(globals.includes("@media (min-width: 1024px)"), true);
  assert.equal(globals.includes(".dashboard-companion-safe-actions"), true);
  assert.equal(globals.includes(".catalog-card-status-row"), true);
});
