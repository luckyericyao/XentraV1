import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = new URL(process.env.SMOKE_BASE_URL || "http://127.0.0.1:3101");
const expectedRevision = process.env.SMOKE_RELEASE_SHA;
const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(base.hostname);
assert(
  (base.protocol === "https:" || (loopback && base.protocol === "http:")) &&
    !base.username && !base.password && base.pathname === "/" && !base.search && !base.hash,
  "SMOKE_BASE_URL must be an HTTPS origin or a loopback HTTP origin.",
);
assert(!expectedRevision || /^[0-9a-f]{40}$/.test(expectedRevision), "SMOKE_RELEASE_SHA must be a full lowercase Git SHA.");

const routes = ["/", "/zh"];
const companies = [
  { slug: "ai-agent-coach", name: "AI Agent Coach", previous: "#portfolio", next: "#localhost-chapter" },
  { slug: "localhost", name: "Localhost", previous: "#ai-agent-coach-chapter", next: "#bioaxis-chapter" },
  { slug: "bioaxis", name: "BioAxis", previous: "#localhost-chapter", next: "#model" },
];
const browser = await chromium.launch({ executablePath: process.env.SMOKE_BROWSER_EXECUTABLE || undefined });

async function visit(path, name, options, inspect, status = 200) {
  const { width, height } = options.viewport;
  const label = `${path} ${name} (${width} x ${height})`;
  console.log(`RUN ${label}`);
  const page = await browser.newPage({ serviceWorkers: "block", ...options });
  let phase = "loading the page";
  try {
    // No other origins, form submissions, or logged-in browser state.
    await page.route("**/*", (route) => {
      const request = route.request();
      return request.method() === "GET" && new URL(request.url()).origin === base.origin
        ? route.continue()
        : route.abort();
    });
    page.setDefaultTimeout(10_000);
    const response = await page.goto(new URL(path, base).href, { waitUntil: "load", timeout: 25_000 });
    phase = "checking the response";
    assert.equal(response?.status(), status, path);
    if (expectedRevision) assert.equal(await response.headerValue("x-xentra-revision"), expectedRevision, path);
    phase = "checking the browser interaction";
    await inspect(page);
    console.log(`PASS ${label}`);
  } catch (cause) {
    throw new Error(`${label} failed while ${phase}`, { cause });
  } finally {
    await page.close();
  }
}

async function assertFocusRing(page, boundary) {
  const state = await page.evaluate((selector) => {
    const focused = document.activeElement;
    const frame = focused.closest(selector);
    const style = getComputedStyle(focused);
    let clipped = false;
    if (frame) {
      const r = focused.getBoundingClientRect();
      const box = frame.getBoundingClientRect();
      const left = box.left + frame.clientLeft;
      const top = box.top + frame.clientTop;
      const outer = Math.max(0, parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset));
      clipped = r.left - outer < left - 1 || r.right + outer > left + frame.clientWidth + 1 ||
        r.top - outer < top - 1 || r.bottom + outer > top + frame.clientHeight + 1;
    }
    return { visible: focused.matches(":focus-visible"), outline: style.outlineStyle, width: style.outlineWidth, clipped };
  }, boundary);
  assert.deepEqual(state, { visible: true, outline: "solid", width: "2px", clipped: false });
}

async function verifyMobileMenu(page) {
  const trigger = page.locator('button[aria-controls="mobile-navigation"]');
  const menu = page.locator("#mobile-navigation");
  await page.waitForFunction(() => typeof document.querySelector(".mobile-navigation-trigger")?.onclick === "function");
  await page.locator("#companies").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
  await menu.locator('a[aria-current="location"][href="#companies"]').waitFor({ state: "attached" });
  const originalScroll = await page.evaluate(() => scrollY);
  const strokes = await trigger.locator("span span").evaluateAll((lines) => lines.map((line) => {
    const style = getComputedStyle(line);
    return style.borderTopWidth === "1px" && style.borderTopColor !== getComputedStyle(document.body).backgroundColor;
  }));
  assert.deepEqual(strokes, [true, true, true], "high-contrast menu icon");
  await trigger.evaluate((button) => button.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("main").inert && document.activeElement?.hash === "#thesis");

  const companyLink = menu.locator('a[aria-current="location"][href="#companies"]');
  assert.equal(await companyLink.evaluate((link) => getComputedStyle(link).textDecorationLine), "underline");
  for (const [direction, order] of [
    ["Tab", ["#companies", "#model", "#contact", null, "#thesis"]],
    ["Shift+Tab", [null, "#contact", "#model", "#companies", "#thesis"]],
  ]) {
    for (const href of order) {
      await page.keyboard.press(direction);
      const target = href ? menu.locator(`a[href="${href}"]`) : trigger;
      assert.equal(await target.evaluate((node) => node === document.activeElement), true, direction);
      await assertFocusRing(page, "#mobile-navigation");
    }
  }
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("main").inert &&
    document.activeElement?.matches(".mobile-navigation-trigger") && document.body.style.overflow !== "hidden");
  assert.equal(await page.evaluate(() => scrollY), originalScroll, "opening the menu changed the reading position");
}

async function verifyPortfolio(page, path) {
  const zh = path === "/zh";
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument");
  await page.keyboard.press("Tab");
  for (const { slug, name, previous, next } of companies) {
    const chapter = page.locator(`#${slug}-chapter`);
    const nav = chapter.getByRole("navigation", { name: `${name}: ${zh ? "章节链接" : "Chapter links"}`, exact: true });
    const proof = chapter.getByRole("list", { name: `${name}: ${zh ? "公开产品入口" : "Public product paths"}`, exact: true });
    assert.deepEqual(await nav.getByRole("link").evaluateAll((links) => links.map((link) => link.hash)), [previous, next]);
    const proofLinks = proof.getByRole("link");
    assert.equal(await proofLinks.count(), 3);

    const selector = `#${slug}-chapter figure > a`;
    const archive = page.locator(selector);
    assert.equal(await archive.getAttribute("href"), `/images/portfolio/${slug}.jpg`);
    await archive.focus();
    const description = await archive.evaluate((link) => {
      const image = link.querySelector("img");
      const date = link.closest("figure").querySelector('[id$="-capture-date"]');
      return `${image.alt} ${date.textContent.trim()}`;
    });
    const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    const { nodes: [link] } = await session.send("Accessibility.getPartialAXTree", { nodeId, fetchRelatives: false });
    assert.equal(link.name.value, await archive.getAttribute("aria-label"));
    assert.equal(link.description?.value, description);
    await assertFocusRing(page, "figure");

    for (let index = 0; index < 3; index += 1) {
      await page.keyboard.press("Tab");
      assert.equal(await proofLinks.nth(index).evaluate((node) => node === document.activeElement), true, name);
      await assertFocusRing(page, "figure");
    }
  }
}

async function verifyRecovery(page, zh) {
  const home = zh ? "/zh" : "/";
  const alternate = zh ? "/" : "/zh";
  assert.equal(await page.locator("html").getAttribute("lang"), zh ? "zh-CN" : "en");

  await page.keyboard.press("Tab");
  const skip = page.locator('.recovery-skip[href="#not-found-main"]');
  assert.equal(await skip.evaluate((link) => link === document.activeElement && link.matches(":focus-visible")), true);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => location.hash === "#not-found-main" &&
    document.activeElement?.id === "not-found-main");

  assert.equal(await page.locator("header a[hreflang]").getAttribute("href"), alternate);
  await page.keyboard.press("Tab");
  const recovery = page.locator(".recovery-home");
  assert.equal(await recovery.getAttribute("href"), home);
  assert.equal(await recovery.evaluate((link) => link === document.activeElement), true);
  const arrived = page.waitForNavigation({ waitUntil: "load", timeout: 25_000 });
  await page.keyboard.press("Enter");
  const response = await arrived;
  assert.equal(response?.status(), 200, home);
  assert.equal(page.url(), new URL(home, base).href);
  if (expectedRevision) assert.equal(await response.headerValue("x-xentra-revision"), expectedRevision, home);
}

let passed = 0;
try {
  for (const path of routes) {
    await visit(path, "high-contrast mobile menu", {
      forcedColors: "active", viewport: { width: 740, height: 190 },
    }, verifyMobileMenu);
    passed += 1;
    for (const width of [390, 1280]) {
      await visit(path, "script-free portfolio", {
        javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width, height: 844 },
      }, (page) => verifyPortfolio(page, path));
      passed += 1;
    }
    const zh = path === "/zh";
    await visit(`${zh ? "/zh" : ""}/smoke-missing-route/browser-recovery`, "script-free 404 recovery", {
      javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 390, height: 844 },
    }, (page) => verifyRecovery(page, zh), 404);
    passed += 1;
  }
  console.log(`PASS ${passed} Chromium scenarios against ${base.origin}`);
} finally {
  await browser.close();
}
