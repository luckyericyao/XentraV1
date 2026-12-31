import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium, webkit } from "playwright-core";

const base = new URL(process.env.SMOKE_BASE_URL || "http://127.0.0.1:3101");
const expectedRevision = process.env.SMOKE_RELEASE_SHA;
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 1 && args[0] === "--webkit"), "Expected no arguments or --webkit.");
const webkitOnly = args[0] === "--webkit";
const browserName = webkitOnly ? "WebKit" : "Chromium";
// macOS WebKit uses Option+Tab to include links in sequential focus.
const linkTab = webkitOnly && process.platform === "darwin" ? "Alt+Tab" : "Tab";
const reverseLinkTab = webkitOnly && process.platform === "darwin" ? "Alt+Shift+Tab" : "Shift+Tab";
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
const executablePath = process.env.SMOKE_BROWSER_EXECUTABLE || undefined;
const browser = await (webkitOnly ? webkit : chromium).launch({ executablePath });

async function visit(path, name, options, inspect, status = 200, engine = browser) {
  const { scriptDelivery, ...contextOptions } = options;
  const { width, height } = options.viewport;
  const label = `${path} ${name} (${width} x ${height})`;
  console.log(`RUN ${label}`);
  const page = await engine.newPage({ serviceWorkers: "block", ...contextOptions });
  let resumeScripts;
  let interceptedScripts = 0;
  const scriptGate = scriptDelivery === "delayed"
    ? new Promise((resolve) => { resumeScripts = resolve; })
    : null;
  let phase = "loading the page";
  try {
    // No other origins, form submissions, or logged-in browser state.
    await page.route("**/*", async (route) => {
      const request = route.request();
      if (request.method() !== "GET" || new URL(request.url()).origin !== base.origin) return route.abort();
      if (scriptDelivery && request.resourceType() === "script") {
        interceptedScripts += 1;
        if (scriptDelivery === "blocked") return route.abort();
        await scriptGate;
      }
      return route.continue();
    });
    page.setDefaultTimeout(10_000);
    const response = await page.goto(new URL(path, base).href, {
      waitUntil: scriptGate ? "commit" : "load", timeout: 25_000,
    });
    phase = "checking the response";
    assert.equal(response?.status(), status, path);
    if (expectedRevision) assert.equal(await response.headerValue("x-xentra-revision"), expectedRevision, path);
    phase = "checking the browser interaction";
    if (scriptDelivery === "blocked") assert.ok(interceptedScripts > 0, "no script requests were blocked");
    await inspect(page, { resumeScripts, scriptRequests: () => interceptedScripts });
    console.log(`PASS ${label}`);
  } catch (cause) {
    throw new Error(`${label} failed while ${phase}`, { cause });
  } finally {
    resumeScripts?.();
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

async function openMobileMenu(page) {
  const trigger = page.locator(".mobile-navigation-trigger");
  await trigger.waitFor({ state: "visible" });
  await trigger.evaluate((button) => button.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector("main").inert && document.activeElement?.hash === "#thesis");
}

async function verifyNativeLanding(page, path, href, minimumVisible = 12) {
  await page.waitForURL(new URL(`${path}${href}`, base).href);
  await page.waitForFunction((visibleHeight) => {
    const section = document.getElementById(location.hash.slice(1));
    const heading = section?.querySelector(".section-title")?.getBoundingClientRect();
    const menu = document.querySelector(".mobile-navigation-fallback[open] .mobile-navigation-panel")?.getBoundingClientRect();
    return heading && menu && heading.top >= menu.bottom + 2 &&
      Math.min(heading.bottom, innerHeight) - heading.top >= visibleHeight;
  }, minimumVisible);
}

async function verifyNativeMenu(page, path) {
  const fallback = page.locator(".mobile-navigation-fallback");
  const summary = fallback.locator("summary");
  const firstLink = fallback.locator('a[href="#thesis"]');
  assert.equal(await page.locator(".mobile-navigation-trigger").isVisible(), false);
  assert.equal(await firstLink.isVisible(), false);
  await summary.press("Enter");
  await firstLink.waitFor({ state: "visible" });

  await page.keyboard.press(linkTab);
  assert.equal(await firstLink.evaluate((link) => link === document.activeElement), true);
  await page.keyboard.press("Enter");
  await verifyNativeLanding(page, path, "#thesis");
  assert.equal(await page.locator("main").evaluate((main) => main.inert), false);

  await summary.evaluate((control) => control.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await firstLink.waitFor({ state: "hidden" });
}

async function verifyNativeShortMenu(page, path, minimumVisible) {
  const native = page.locator(".mobile-navigation-fallback");
  await native.locator("summary").tap();
  for (const href of ["#thesis", "#companies", "#model", "#contact"]) {
    await native.locator(`a[href="${href}"]`).tap();
    await verifyNativeLanding(page, path, href, minimumVisible);
  }
}

async function startNavigationHandoff(page, { resumeScripts, scriptRequests }) {
  const native = page.locator(".mobile-navigation-fallback");
  const summary = native.locator("summary");
  const button = page.locator(".mobile-navigation-trigger");
  const mainTop = () => page.locator("main").evaluate((main) => main.getBoundingClientRect().top);
  await page.waitForFunction(() => document.querySelector(".mobile-navigation-summary")?.getClientRects().length &&
    getComputedStyle(document.querySelector(".site-header")).position === "sticky");
  assert.equal(await button.isVisible(), false);
  const before = await mainTop();

  await summary.press("Enter");
  const link = native.getByRole("link").first();
  await link.waitFor({ state: "visible" });
  await page.keyboard.press(linkTab);
  assert.equal(await link.evaluate((node) => node === document.activeElement), true);
  assert.ok(scriptRequests() > 0, "no script requests were delayed");

  resumeScripts();
  await page.locator("header[data-navigation-ready]").waitFor();
  assert.equal(await link.evaluate((node) => node === document.activeElement), true);
  assert.equal(await button.isVisible(), false);
  return { native, summary, button, mainTop, before };
}

async function verifyNavigationHandoff(page, delivery) {
  const { native, summary, button, mainTop, before } = await startNavigationHandoff(page, delivery);
  const language = page.locator(".mobile-header-actions a[hreflang]:visible");
  await page.keyboard.press("Escape");
  await native.locator("a").first().waitFor({ state: "hidden" });
  assert.equal(await summary.evaluate((node) => node === document.activeElement), true);
  assert.equal(await button.isVisible(), false);
  assert.equal(await mainTop(), before, "dismissing the native menu moved the page content");
  await page.keyboard.press(reverseLinkTab);
  await button.waitFor({ state: "visible" });
  assert.equal(await native.isVisible(), false);
  assert.equal(await language.evaluate((node) => node === document.activeElement), true);
  assert.equal(await mainTop(), before, "switching controls moved the page content");

  await openMobileMenu(page);
  if (linkTab === "Alt+Tab") {
    const lastLink = page.locator("#mobile-navigation a").last();
    await lastLink.evaluate((node) => node.focus({ preventScroll: true }));
    await page.keyboard.press(linkTab);
    assert.equal(await button.evaluate((node) => node === document.activeElement), true, "Option+Tab left the menu");
    await page.keyboard.press(reverseLinkTab);
    assert.equal(await lastLink.evaluate((node) => node === document.activeElement), true, "reverse Option+Tab left the menu");
  }
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("main").inert &&
    document.activeElement?.matches(".mobile-navigation-trigger"));
}

async function verifySelectionAfterHandoff(page, delivery, path) {
  const { native, button } = await startNavigationHandoff(page, delivery);
  await page.keyboard.press(linkTab);
  const companies = native.locator('a[href="#companies"]');
  assert.equal(await companies.evaluate((node) => node === document.activeElement), true);
  await page.keyboard.press("Enter");

  await page.waitForURL(new URL(`${path}#companies`, base).href);
  await button.waitFor({ state: "visible" });
  assert.equal(await native.evaluate((node) => node.open), false);
  await verifyShortCompaniesHeading(page, true);
}

async function verifyShortCompaniesHeading(page, requireFocus = false) {
  await page.waitForFunction((focused) => {
    const heading = document.getElementById("companies-title")?.getBoundingClientRect();
    const header = document.querySelector(".site-header")?.getBoundingClientRect();
    return (!focused || document.activeElement?.id === "companies") && heading && header &&
      heading.top >= header.bottom && Math.min(heading.bottom, innerHeight) - heading.top >= 12;
  }, requireFocus, { polling: 100 });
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
  await openMobileMenu(page);
  await assertFocusRing(page, "#mobile-navigation");

  const companyLink = menu.locator('a[aria-current="location"][href="#companies"]');
  assert.equal(await page.locator(".mobile-navigation-fallback").isVisible(), false);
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
      assert.equal(await page.evaluate(() => scrollY), originalScroll, `${direction} moved the reading position`);
    }
  }
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("main").inert &&
    document.activeElement?.matches(".mobile-navigation-trigger") && document.body.style.overflow !== "hidden");
  assert.equal(await page.evaluate(() => scrollY), originalScroll, "opening the menu changed the reading position");
}

async function verifyMobileHistory(page) {
  await page.waitForFunction(() => typeof document.querySelector(".mobile-navigation-trigger")?.onclick === "function");
  const waitForSection = (section) => page.waitForFunction((id) => {
    const heading = document.querySelector(`#${id} h2`)?.getBoundingClientRect();
    const header = document.querySelector("header")?.getBoundingClientRect();
    return location.hash === `#${id}` && document.activeElement?.id === id &&
      !document.querySelector("main").inert && !document.querySelector("footer").inert &&
      document.querySelector(".mobile-navigation-trigger").getAttribute("aria-expanded") === "false" &&
      document.body.style.overflow !== "hidden" &&
      heading && header && heading.top < innerHeight && heading.bottom > header.bottom;
  }, section);

  await openMobileMenu(page);
  await page.locator('#mobile-navigation a[href="#model"]').focus();
  await page.keyboard.press("Enter");
  await waitForSection("model");
  await openMobileMenu(page);
  await page.goBack();
  await waitForSection("companies");
  await openMobileMenu(page);
  await page.goForward();
  await waitForSection("model");
}

async function verifyLargeType(page) {
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 568 });
    const report = await page.evaluate(() => {
      const title = document.querySelector("main h1");
      const lines = Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight));
      const chineseLines = { "hero-title": 2, "letter-title": 4, "privacy-title": 1 };
      const split = [];
      const range = document.createRange();
      const labels = document.querySelectorAll(
        "main h1, main h2, main h3, main summary, .opening-index a, .portfolio-chapter nav a, " +
        "[data-company-card] a, .portfolio-chapter-copy a, .opening-actions a",
      );
      for (const label of labels) {
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.parentElement.closest('.sr-only, [aria-hidden="true"]')) continue;
          for (const match of node.data.matchAll(/[a-z]{3,}/gi)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            if (range.getClientRects().length > 1) split.push(match[0]);
          }
        }
      }
      return {
        split, lines, expected: title.matches(":lang(zh)") ? chineseLines[title.id] : null,
        width: document.documentElement.scrollWidth, font: getComputedStyle(document.documentElement).fontSize,
      };
    });
    assert.equal(report.font, "32px");
    assert.equal(report.width, width);
    assert.deepEqual(report.split, [], `Split words at ${width}px`);
    if (report.expected) assert.equal(report.lines, report.expected, `Title wrapping at ${width}px`);
  }
}

async function verifyNarrowHeader(page) {
  const layout = await page.evaluate(() => {
    const brand = document.querySelector(".site-header nav > a");
    const text = document.createRange();
    text.selectNodeContents(brand);
    const lines = [...text.getClientRects()].filter(({ width, height }) => width && height);
    const language = document.querySelector(".mobile-header-actions a").getBoundingClientRect();
    const controls = [...document.querySelectorAll(".mobile-navigation-trigger, .mobile-navigation-summary")]
      .filter((control) => control.getClientRects().length > 0);
    const trigger = controls[0]?.getBoundingClientRect();
    return {
      rootFont: getComputedStyle(document.documentElement).fontSize,
      oneLine: lines.length === 1,
      textFits: lines.length === 1 && lines[0].left >= 0 && lines[0].right <= language.left,
      controlsFit: controls.length === 1 && language.right <= trigger.left && trigger.right <= innerWidth,
      touchTargets: !!trigger && language.height >= 44 && trigger.height >= 44 && trigger.width >= 44,
      noOverflow: document.documentElement.scrollWidth === innerWidth,
    };
  });
  assert.deepEqual(layout, {
    rootFont: "32px", oneLine: true, textFits: true, controlsFit: true, touchTargets: true, noOverflow: true,
  });
  await verifyMobileMenu(page);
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

    const disclosure = chapter.locator("details");
    assert.equal(await disclosure.getAttribute("open"), null);
    await disclosure.locator("summary").press("Enter");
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
      await assertFocusRing(page, ".portfolio-evidence");
    }
  }
}

async function verifyPortfolioStickyCopy(page) {
  await page.evaluate(async () => { await document.fonts.ready; });
  const copy = page.locator(".portfolio-chapter-copy");
  assert.equal(await copy.count(), companies.length);
  for (const { slug } of companies) {
    const chapterCopy = page.locator(`#${slug}-chapter .portfolio-chapter-copy`);
    // The collapsed preview can be shorter than the copy. Opening its archive
    // creates the long reading span where sticky actions must remain reachable.
    const disclosure = page.locator(`#${slug}-chapter details`);
    await disclosure.locator("summary").press("Enter");
    assert.equal(await disclosure.evaluate((node) => node.open), true);
    const layout = await chapterCopy.evaluate((item) => {
      const heading = item.querySelector("h3");
      const visitLink = item.querySelector("a");
      const frame = item.parentElement;
      const header = document.querySelector(".site-header");
      const inset = parseFloat(getComputedStyle(item).top);
      const naturalTop = frame.getBoundingClientRect().top + scrollY;
      const runway = frame.offsetHeight - item.offsetHeight;
      const samples = [20, 44, runway + 24].map((distance) => {
        scrollTo({ top: naturalTop - inset + distance, behavior: "instant" });
        return item.getBoundingClientRect().top;
      });
      scrollTo({ top: naturalTop - inset + 44, behavior: "instant" });
      return {
        inset, runway, samples,
        headingClear: heading.getBoundingClientRect().top >= header.getBoundingClientRect().bottom,
        actionVisible: visitLink.getBoundingClientRect().bottom <= innerHeight,
      };
    });
    assert.ok(layout.runway > 44, `${slug}: test viewport must have room for sticky travel`);
    assert.ok(layout.samples.slice(0, 2).every((top) => Math.abs(top - layout.inset) < 2), `${slug}: business context did not stay pinned`);
    assert.ok(layout.samples[2] < layout.inset - 16, `${slug}: business context did not leave with its chapter`);
    assert.ok(layout.headingClear && layout.actionVisible, `${slug}: sticky context obscures a heading or company link`);
  }
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.waitForFunction(() => [...document.querySelectorAll(".portfolio-chapter-copy")]
    .every((item) => getComputedStyle(item).position === "static"));
}

function verifyDesktopPortfolio(path) {
  return visit(path, "script-free desktop portfolio reading", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 1440, height: 900 },
  }, verifyPortfolioStickyCopy);
}

async function followFocusedLink(page, path) {
  const target = new URL(path, base);
  const documentUrl = new URL(target);
  documentUrl.hash = "";
  const [response] = await Promise.all([
    page.waitForResponse((item) => item.request().isNavigationRequest() && item.url() === documentUrl.href, {
      timeout: 25_000,
    }),
    page.waitForURL(target.href, { waitUntil: "load", timeout: 25_000 }),
    page.keyboard.press("Enter"),
  ]);
  assert.equal(response.status(), 200, path);
  if (expectedRevision) assert.equal(await response.headerValue("x-xentra-revision"), expectedRevision, path);
}

async function verifyChapterLanding(page, chapterId, heading = "h3") {
  const deadline = Date.now() + 10_000;
  let layout;
  do {
    layout = await page.evaluate(({ id, heading }) => {
      const title = document.getElementById(id)?.querySelector(heading)?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      return {
        titleTop: title?.top, titleBottom: title?.bottom, headerBottom: header?.bottom,
        viewportHeight: innerHeight, viewportWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      };
    }, { id: chapterId, heading });
    if (layout.titleTop >= layout.headerBottom && layout.titleBottom < layout.viewportHeight &&
      layout.scrollWidth === layout.viewportWidth) return;
    // Poll from Node; animation frames can stall after a script-free cross-document jump.
    await delay(100);
  } while (Date.now() < deadline);
  assert.fail(`${chapterId}: title is not fully visible without horizontal overflow: ${JSON.stringify(layout)}`);
}

function verifyScriptFreeChapterLanguage(path, short = false) {
  const firstChapterId = `${companies[0].slug}-chapter`;
  const entry = short ? `${path}#${firstChapterId}` : path;
  return visit(entry, short ? "short script-free chapter language links" : "script-free chapter language links", {
    javaScriptEnabled: false, reducedMotion: "reduce",
    viewport: short ? { width: 740, height: 190 } : { width: 320, height: 640 },
  }, async (page) => {
    if (short) await verifyChapterLanding(page, firstChapterId);
    let currentPath = path;
    for (const { slug, name } of companies) {
      const zh = currentPath === "/zh";
      const language = zh ? "en" : "zh-CN";
      const alternate = zh ? "/" : "/zh";
      const chapterId = `${slug}-chapter`;
      const destination = `${alternate}#${chapterId}`;
      const link = page.locator(`#${chapterId}`).getByRole("link", {
        name: `${name} / ${zh ? "English" : "中文"}`, exact: true,
      });
      assert.equal(await link.getAttribute("href"), destination);
      assert.equal(await link.getAttribute("hreflang"), language);
      assert.equal(await link.getAttribute("lang"), language);
      await link.focus();
      await followFocusedLink(page, destination);
      assert.equal(await page.locator("html").getAttribute("lang"), language);
      await verifyChapterLanding(page, chapterId);
      currentPath = alternate;
    }
  });
}

function verifyShortPortfolioReturn(path) {
  return visit(`${path}#ai-agent-coach-chapter`, "short keyboard return to group architecture", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 740, height: 190 },
  }, async (page) => {
    const back = page.locator('#ai-agent-coach-chapter nav a[href="#portfolio"]');
    await back.scrollIntoViewIfNeeded();
    await back.focus();
    assert.equal(await back.evaluate((link) => link === document.activeElement), true);
    await page.keyboard.press("Enter");
    await page.waitForURL(new URL(`${path}#portfolio`, base).href);
    await verifyChapterLanding(page, "portfolio", "#portfolio-title");
    assert.equal(await page.locator("#portfolio").evaluate((target) => target === document.activeElement), true);
  });
}

function verifyFocusedDisclosureLanguage(path) {
  return visit(path, "focused directions language handoff", {
    reducedMotion: "reduce", viewport: { width: 390, height: 844 },
  }, async (page) => {
    const alternate = path === "/zh" ? "/" : "/zh";
    const directions = page.locator("#directions");
    const summary = directions.locator("summary");
    const switcher = page.locator(".mobile-header-actions a[hreflang]:visible");
    await page.locator("header[data-navigation-ready]").waitFor();
    await summary.evaluate((element) => scrollTo({
      top: scrollY + element.getBoundingClientRect().top - 440, behavior: "instant",
    }));
    await switcher.and(page.locator(`[href="${alternate}#contact"]`)).waitFor();
    const scrollBeforeFocus = await page.evaluate(() => scrollY);
    await summary.evaluate((element) => element.focus({ preventScroll: true }));
    const destination = `${alternate}#directions`;
    await switcher.and(page.locator(`[href="${destination}"]`)).waitFor();
    assert.equal(await page.evaluate(() => scrollY), scrollBeforeFocus);
    assert.equal(await directions.evaluate((details) => details.open), false);

    await switcher.evaluate((link) => link.focus({ preventScroll: true }));
    await followFocusedLink(page, destination);
    assert.equal(await page.locator("html").getAttribute("lang"), path === "/zh" ? "en" : "zh-CN");
    await page.waitForFunction(() => {
      const title = document.getElementById("directions-title")?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      return title && header && title.top >= header.bottom && title.bottom <= innerHeight;
    });
  });
}

function verifyExpandedDirectionsLanding(path, viewport, engine = browser, largeText = false) {
  return visit(`${path}#directions-content`, "script-free expanded directions landing", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport,
  }, async (page) => {
    await page.locator("#directions[open]").waitFor({ state: "attached" });
    await page.waitForFunction((enlarged) => {
      const heading = document.getElementById("directions-title");
      const title = heading?.getBoundingClientRect();
      const content = document.getElementById("directions-body")?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      if (!title || !content || !header || title.top < header.bottom || title.bottom >= content.top) return false;
      if (enlarged) return getComputedStyle(document.documentElement).fontSize === "32px" &&
        Math.min(title.bottom, innerHeight) - title.top >= parseFloat(getComputedStyle(heading).lineHeight) &&
        document.documentElement.scrollWidth === innerWidth;
      return Math.min(content.bottom, innerHeight) - content.top >= 20;
    }, largeText, { polling: 100 });
    const target = page.locator("#directions-content");
    assert.equal(await target.getAttribute("aria-labelledby"), "directions-title");
    assert.equal(await target.getAttribute("aria-describedby"), "directions-body");
  }, 200, engine);
}

async function verifyReadingLanguage(page, zh, suffix, section, expanded = false) {
  if (expanded) {
    await page.locator("#directions summary").focus();
    await page.keyboard.press("Enter");
    await page.locator("#directions[open]").waitFor({ state: "attached" });
  }
  await page.locator(`#${section}`).evaluate((target) => target.scrollIntoView({ behavior: "instant" }));

  const alternate = `${zh ? "" : "/zh"}${suffix}` || "/";
  const destination = `${alternate}#${section}`;
  const switcher = page.locator(`header a[hreflang][href="${destination}"]:visible`);
  await switcher.evaluate((link) => link.focus({ preventScroll: true }));
  await followFocusedLink(page, destination);
  assert.equal(await page.locator("html").getAttribute("lang"), zh ? "en" : "zh-CN");

  await page.waitForFunction((id) => {
    const bounds = document.getElementById(id)?.getBoundingClientRect();
    const header = document.querySelector("header")?.getBoundingClientRect();
    return bounds && header && bounds.top < innerHeight && bounds.bottom > header.bottom;
  }, section);
  if (expanded) await page.locator("#directions[open]").waitFor({ state: "attached" });
  if (companies.some(({ slug }) => slug === section)) {
    const original = `${zh ? "/zh" : "/"}#${section}`;
    const back = page.locator(`header a[hreflang][href="${original}"]:visible`);
    await back.waitFor();
    const box = await back.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForURL(new URL(original, base).href);
    await verifyChapterLanding(page, section);
  }
}

async function verifyRecovery(page, zh) {
  const home = zh ? "/zh" : "/";
  const alternate = zh ? "/" : "/zh";
  assert.equal(await page.locator("html").getAttribute("lang"), zh ? "zh-CN" : "en");
  await assertTouchTargets(page, ".recovery-header a[href], .recovery-home", 3);

  await page.keyboard.press(linkTab);
  const skip = page.locator('.recovery-skip[href="#not-found-title"]');
  assert.equal(await skip.evaluate((link) => link === document.activeElement && link.matches(":focus-visible")), true);
  await page.keyboard.press("Enter");
  await page.waitForURL(new URL(`${new URL(page.url()).pathname}#not-found-title`, base).href);
  const landing = await page.locator("#not-found-title").evaluate((title) => {
    const bounds = title.getBoundingClientRect();
    return {
      focused: document.activeElement === title,
      visibleHeight: Math.min(innerHeight, bounds.bottom) - Math.max(0, bounds.top),
      lineHeight: parseFloat(getComputedStyle(title).lineHeight),
    };
  });
  assert.ok(landing.focused && landing.visibleHeight >= landing.lineHeight - 1, JSON.stringify(landing));
  await assertFocusRing(page);

  assert.equal(await page.locator("header a[hreflang]").getAttribute("href"), alternate);
  await page.keyboard.press(linkTab);
  const recovery = page.locator(".recovery-home");
  assert.equal(await recovery.getAttribute("href"), home);
  assert.equal(await recovery.evaluate((link) => link === document.activeElement), true);
  await followFocusedLink(page, home);
}

function verifyRecoveryViewport(path, viewport, engine = browser) {
  const zh = path === "/zh";
  return visit(`${zh ? "/zh" : ""}/smoke-missing-route/browser-recovery`, "script-free 404 recovery", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport,
  }, (page) => verifyRecovery(page, zh), 404, engine);
}

async function verifySkipToTitle(page, titleId) {
  const skip = page.locator("a[data-skip-link]");
  assert.equal(await skip.getAttribute("href"), `#${titleId}`);
  await page.keyboard.press(linkTab);
  assert.equal(await skip.evaluate((link) => link === document.activeElement && link.matches(":focus-visible")), true);
  await page.keyboard.press("Enter");
  const deadline = Date.now() + 10_000;
  let landed = false;
  let landing;
  // Script-free WebKit may not deliver an animation frame after native navigation.
  do {
    landing = await page.locator("main h1[data-skip-target]").evaluate((title) => {
      const heading = title.getBoundingClientRect();
      return {
        hash: location.hash,
        focus: document.activeElement.id,
        title: title.id,
        opacity: getComputedStyle(title).opacity,
        aboveTitle: heading.top - document.querySelector(".site-header").getBoundingClientRect().bottom,
        visibleTitle: Math.min(heading.bottom, innerHeight) - heading.top,
      };
    });
    landed = landing.hash === `#${titleId}` && landing.focus === titleId && landing.title === titleId &&
      landing.opacity === "1" && landing.aboveTitle >= 4 && landing.visibleTitle >= 36;
    if (!landed) await delay(60);
  } while (!landed && Date.now() < deadline);
  assert.ok(landed, `Skip link did not land on the visible title: ${JSON.stringify(landing)}`);
  await assertFocusRing(page);
  await page.keyboard.press(linkTab);
  assert.equal(await page.evaluate(() => document.activeElement.matches("main a[href]")), true);
}

let passed = 0;
let enlargedTextBrowser;

async function verifyDirectionsNavigation(path) {
  await verifyFocusedDisclosureLanguage(path);
  passed += 1;
  for (const viewport of [{ width: 320, height: 568 }, { width: 740, height: 190 }]) {
    await verifyExpandedDirectionsLanding(path, viewport);
    passed += 1;
  }
}

async function verifyNativeNavigation(path) {
  for (const disabled of [false, true]) {
    await visit(path, disabled ? "mobile navigation without JavaScript" : "mobile navigation with blocked scripts", {
      javaScriptEnabled: !disabled, scriptDelivery: disabled ? undefined : "blocked", reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    }, (page) => verifyNativeMenu(page, path));
    passed += 1;
  }
  await visit(path, "native to enhanced menu handoff", {
    scriptDelivery: "delayed", reducedMotion: "reduce", viewport: { width: 390, height: 844 },
  }, verifyNavigationHandoff);
  passed += 1;
  await visit(path, "selection from the native menu after scripts resume", {
    scriptDelivery: "delayed", reducedMotion: "reduce", viewport: { width: 740, height: 190 },
  }, (page, delivery) => verifySelectionAfterHandoff(page, delivery, path));
  passed += 1;
  await visit(path, "mobile navigation touch landings without scripts on a short screen", {
    javaScriptEnabled: false, hasTouch: true, reducedMotion: "reduce", viewport: { width: 740, height: 190 },
  }, (page) => verifyNativeShortMenu(page, path));
  passed += 1;
  await visit(`${path}#companies`, "script-free direct section landing on a short screen", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width: 740, height: 190 },
  }, (page) => verifyShortCompaniesHeading(page));
  passed += 1;
}

async function verifySkipLinks(path) {
  const prefix = path === "/zh" ? path : "";
  for (const [destination, titleId] of [[path, "hero-title"], [`${prefix}/letter`, "letter-title"], [`${prefix}/privacy`, "privacy-title"]]) {
    for (const javaScriptEnabled of [true, false]) {
      await visit(destination, javaScriptEnabled ? "short keyboard skip link" : "script-free short keyboard skip link", {
        javaScriptEnabled, viewport: { width: 740, height: 190 },
      }, (page) => verifySkipToTitle(page, titleId));
      passed += 1;
    }
  }
}

async function verifyPrivacyReading(path) {
  const zh = path === "/zh";
  const privacyPath = `${zh ? path : ""}/privacy`;
  const section = "privacy-companies";
  const viewport = { width: 740, height: 190 };
  await visit(privacyPath, "privacy language handoff", {
    reducedMotion: "reduce", viewport,
  }, (page) => verifyReadingLanguage(page, zh, "/privacy", section));
  passed += 1;
  await visit(`${privacyPath}#${section}`, "script-free privacy section landing", {
    javaScriptEnabled: false, reducedMotion: "reduce", viewport,
  }, async (page) => {
    const heading = await page.locator(`h2#${section}:target`).evaluate((target) => {
      const title = target.getBoundingClientRect();
      return {
        belowHeader: title.top >= document.querySelector(".site-header").getBoundingClientRect().bottom,
        fullyVisible: title.bottom <= innerHeight,
      };
    });
    assert.deepEqual(heading, { belowHeader: true, fullyVisible: true });
  });
  passed += 1;
}

async function assertTouchTargets(page, selector, linkCount) {
  const layout = await page.locator(selector).evaluateAll((links) => ({
    targets: links.map((link) => {
      const { width, height } = link.getBoundingClientRect();
      return { href: link.getAttribute("href"), width, height };
    }),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  assert.equal(layout.targets.length, linkCount);
  assert.equal(layout.overflow, false);
  for (const target of layout.targets) {
    assert.ok(target.width >= 44 && target.height >= 44, JSON.stringify(target));
  }
}

async function verifyLetterCompanies(path) {
  const route = path === "/" ? "/letter" : "/zh/letter";
  const other = path === "/" ? "/zh/letter" : "/letter";
  await visit(route, "letter company language and example return", {
    viewport: { width: 320, height: 568 }, reducedMotion: "reduce",
  }, async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.letter-contents a[href="#letter-proof-title"]').press("Enter");
    await page.waitForURL(new URL(`${route}#letter-proof-title`, base).href);
    for (const { slug } of companies) {
      const row = page.locator(`#letter-${slug}`);
      await row.evaluate((node) => node.scrollIntoView());
      const actions = row.locator("a");
      const links = await actions.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
      assert.equal(links.length, 5);
      assert.equal(links[0], `${path}#model-${slug}`);
      assert.equal(links[1], `${path}#${slug}-chapter`);
      assert.equal(await row.locator('a[target="_blank"][hreflang="en"]').count(), 3);
      await page.locator(`header a[hreflang][href="${other}#letter-${slug}"]:visible`).waitFor();
      const example = actions.first();
      const box = await example.boundingBox();
      assert.ok(box && box.y >= 65 && box.y + box.height <= 568, slug);
      await example.focus();
      await followFocusedLink(page, links[0]);
      await verifyChapterLanding(page, `model-${slug}`);
      assert.equal(await page.locator(".model-case:visible").getAttribute("id"), `model-${slug}`);
      await page.goBack();
      await page.waitForURL(new URL(`${route}#letter-${slug}`, base).href);
      await page.waitForFunction((id) => {
        const link = document.querySelector(`#${id} a`)?.getBoundingClientRect();
        return link && link.top >= 65 && link.bottom <= innerHeight;
      }, `letter-${slug}`);
    }
    const details = page.locator('#letter-localhost a[href$="#localhost-chapter"]');
    await details.click();
    await page.waitForURL(new URL(`${path}#localhost-chapter`, base).href);
    await verifyChapterLanding(page, "localhost-chapter");
    await page.goBack();
    await page.waitForURL(new URL(`${route}#letter-localhost`, base).href);
    await page.locator("#letter-bioaxis").evaluate((node) => node.scrollIntoView());
    const language = page.locator(`header a[href="${other}#letter-bioaxis"]:visible`);
    await language.focus();
    await followFocusedLink(page, `${other}#letter-bioaxis`);
    await verifyChapterLanding(page, "letter-bioaxis");
    const back = page.locator(`header a[href="${route}#letter-bioaxis"]:visible`);
    await back.focus();
    await followFocusedLink(page, `${route}#letter-bioaxis`);
    await verifyChapterLanding(page, "letter-bioaxis");
  });
  passed += 1;
}

async function verifyTouchTargets(path) {
  const prefix = path === "/zh" ? path : "";
  for (const [destination, linkCount, evidence, evidenceCount] of [
    [path, 7, ".portfolio-evidence figcaption a[href]", 3],
    [`${prefix}/letter`, 2, "section:has(#letter-proof-title) a[href]", 15],
    [`${prefix}/privacy`, 1],
  ]) {
    await visit(destination, "narrow script-free touch targets", {
      javaScriptEnabled: false, hasTouch: true, reducedMotion: "reduce", viewport: { width: 320, height: 640 },
    }, async (page) => {
      await assertTouchTargets(page, "footer a[href]", linkCount);
      if (destination === path) {
        await assertTouchTargets(page, ".brand-link, #build a", 2);
        for (const toggle of await page.locator(".portfolio-evidence summary").all()) await toggle.press("Enter");
      }
      if (evidence) await assertTouchTargets(page, evidence, evidenceCount);
    });
    passed += 1;
  }
}

async function verifyArchiveLanguage(path) {
  const destination = `${path === "/zh" ? "/" : "/zh"}#localhost-archive-content`;
  await visit(`${path}#localhost-chapter`, "expanded archive language handoff", {
    reducedMotion: "reduce", viewport: { width: 390, height: 844 },
  }, async (page) => {
    const archive = page.locator("#localhost-archive");
    await archive.locator("summary").press("Enter");
    const figure = archive.locator("figure");
    await figure.evaluate((item) => item.scrollIntoView({ behavior: "instant" }));
    const language = page.locator(`header a[hreflang][href="${destination}"]:visible`);
    await language.evaluate((link) => link.focus({ preventScroll: true }));
    await followFocusedLink(page, destination);
    await figure.waitFor({ state: "visible" });
    assert.equal(await archive.evaluate((node) => node.open), true);
    const header = await page.locator("header").boundingBox();
    const summary = await archive.locator("summary").boundingBox();
    const image = await figure.locator("img").boundingBox();
    assert.ok(summary.y >= header.y + header.height && image.y + image.height <= 844,
      JSON.stringify({ header, summary, image }));
  });
  passed += 1;
}

async function verifyExampleLanguage(path) {
  const alternate = path === "/zh" ? "/" : "/zh";
  for (const [width, height] of [[320, 568], [740, 190], [844, 390]]) {
    await visit(`${path}#model-localhost`, "native example language round trip", {
      viewport: { width, height }, javaScriptEnabled: false, reducedMotion: "reduce",
    }, async (page) => {
      const switcher = page.locator("header a[hreflang]:visible");
      for (const [destination, slug] of [[alternate, "localhost"], [path, "bioaxis"]]) {
        const id = `model-${slug}`;
        if (slug === "bioaxis") await page.locator(`.model-links a[href="#${id}"]`).click();
        const url = `${destination}#${id}`;
        assert.equal(await switcher.getAttribute("href"), url);
        await assertTouchTargets(page, "header a[hreflang]:visible", 1);
        await switcher.focus();
        await followFocusedLink(page, url);
        await verifyChapterLanding(page, id);
        assert.equal(await page.locator(".model-case:visible").getAttribute("id"), id);
        const header = await page.locator("header").boundingBox();
        const chooser = await page.locator(".model-links").boundingBox();
        assert.ok(chooser.y >= header.y + header.height && chooser.y + chooser.height <= height,
          `chooser clipped at ${width}: ${JSON.stringify(chooser)}`);
      }
    });
    passed += 1;
  }
  await visit(`${path}#model-localhost`, "example switch while scripts resume", {
    viewport: { width: 390, height: 844 }, scriptDelivery: "delayed", reducedMotion: "reduce",
  }, async (page, { resumeScripts }) => {
    const switcher = page.locator("header a[hreflang]:visible");
    // :target can match before the browser scrolls and focuses the fragment.
    // Begin the handoff only after native navigation has finished.
    await verifyChapterLanding(page, "model-localhost");
    await switcher.focus();
    assert.equal(await switcher.evaluate((link) => document.activeElement === link), true);
    resumeScripts();
    await page.locator("header[data-navigation-ready]").waitFor();
    assert.equal(await switcher.evaluate((link) => document.activeElement === link), true);
    await followFocusedLink(page, `${alternate}#model-localhost`);
    await verifyChapterLanding(page, "model-localhost");
  });
  passed += 1;
}

async function verifyOperatingExamples(path) {
  const otherPath = path === "/zh" ? "/" : "/zh";
  for (const javaScriptEnabled of [false, true]) {
    const viewport = javaScriptEnabled ? { width: 390, height: 844 } : { width: 320, height: 640 };
    await visit(`${path}#model`, `example navigation (scripts ${javaScriptEnabled ? "on" : "off"})`,
      { viewport, javaScriptEnabled, reducedMotion: "reduce" }, async (page) => {
        const selected = page.locator(".model-case:visible");
        await page.evaluate(() => document.fonts.ready);
        const chooser = page.locator(".model-links");
        const initialTop = (await chooser.boundingBox()).y;
        await assertTouchTargets(page, ".model-links a", 3);
        assert.equal(await selected.getAttribute("id"), "model-ai-agent-coach");
        for (const { slug } of companies) {
          const id = `model-${slug}`;
          const link = page.locator(`.model-links a[href="#${id}"]`);
          await link.press("Enter");
          await page.waitForURL(new URL(`${path}#${id}`, base).href);
          await verifyChapterLanding(page, id);
          const top = (await chooser.boundingBox()).y;
          assert.ok(Math.abs(initialTop - top) <= 2, `selector jumped from ${initialTop} to ${top}`);
          assert.equal(await selected.count(), 1);
          assert.equal(await selected.getAttribute("id"), id);
          assert.equal(await selected.locator("li").count(), 4);
          const wrapped = await selected.locator("li span, li h4").evaluateAll((labels) =>
            labels.filter((label) => label.offsetHeight > parseFloat(getComputedStyle(label).lineHeight) + 1)
              .map((label) => label.textContent));
          assert.deepEqual(wrapped, [], "example step numbers and labels should stay on one line");
          assert.equal(await selected.evaluate((panel) => panel === document.activeElement), true);
          await page.keyboard.press(linkTab);
          const primary = selected.locator(".model-actions a").first();
          assert.equal(await primary.evaluate((node) => node === document.activeElement), true);
        }
        await page.goBack();
        await page.waitForURL(new URL(`${path}#model-localhost`, base).href);
        assert.equal(await selected.getAttribute("id"), "model-localhost");
        if (javaScriptEnabled) {
          const destination = `${otherPath}#model-localhost`;
          const language = page.locator(`header a[hreflang][href="${destination}"]:visible`);
          await language.evaluate((link) => link.focus({ preventScroll: true }));
          await followFocusedLink(page, destination);
          await verifyChapterLanding(page, "model-localhost");
          assert.equal(await selected.getAttribute("id"), "model-localhost");
        }
      });
    passed += 1;
  }
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [844, 390], [1280, 720]]) {
    const fromOpening = width === 568 || width === 844;
    await visit(fromOpening ? path : `${path}#model`, "example outcomes, actions and chapter return", {
      viewport: { width, height }, javaScriptEnabled: width !== 320 && width !== 568, reducedMotion: "reduce",
    }, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      if (fromOpening) {
        await page.locator('.opening-actions a[href="#model"]').click();
        await page.waitForURL(new URL(`${path}#model`, base).href);
        await verifyChapterLanding(page, "model", "h2");
        const initialAction = await page.locator(".model-case:visible .model-actions a").first().boundingBox();
        assert.ok(initialAction && initialAction.y >= 65 && initialAction.y + initialAction.height <= height,
          `First example action off screen: ${JSON.stringify(initialAction)}`);
      }
      const initialTop = (await page.locator(".model-links").boundingBox()).y;
      for (const { slug } of companies) {
        const id = `model-${slug}`;
        await page.locator(`.model-links a[href="#${id}"]`).click();
        await verifyChapterLanding(page, id);
        const top = (await page.locator(".model-links").boundingBox()).y;
        assert.ok(Math.abs(initialTop - top) <= 2, `selector jumped from ${initialTop} to ${top}`);
        const panel = page.locator(`#${id}`);
        const links = panel.locator(".model-actions a");
        const count = slug === "ai-agent-coach" ? 1 : 2;
        await assertTouchTargets(page, `#${id} a`, count + 1);
        assert.equal(await links.count(), count);
        const header = await page.locator("header").boundingBox();
        for (const link of await links.all()) {
          const box = await link.boundingBox();
          assert.ok(box && box.y >= header.y + header.height && box.y + box.height <= height,
            `${slug} action off screen at ${width}px: ${JSON.stringify(box)}`);
        }
        await panel.locator(`a[href="#${slug}-chapter"]`).press("Enter");
        await page.waitForURL(new URL(`${path}#${slug}-chapter`, base).href);
        await verifyChapterLanding(page, `${slug}-chapter`);
        await page.locator(`#${slug}-chapter a[href="#${id}"]`).click();
        await verifyChapterLanding(page, id);
        assert.equal(await page.locator(".model-case:visible").getAttribute("id"), id);
      }
    });
    passed += 1;
  }
  await visit(`${path}#bioaxis-chapter`, "desktop chapter to sourcing example",
    { viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" }, async (page) => {
      await page.locator('#bioaxis-chapter a[href="#model-bioaxis"]').click();
      await verifyChapterLanding(page, "model-bioaxis");
      assert.equal(await page.locator(".model-case:visible").getAttribute("id"), "model-bioaxis");
    });
  passed += 1;
}

async function verifyBusinessLinks(path) {
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [667, 375], [844, 390], [768, 1024], [1280, 720]]) {
    const fromMenu = width === 390;
    const javaScriptEnabled = width !== 320 && width !== 568;
    await visit(fromMenu ? path : `${path}#contact`, "business links before partner profiles", {
      viewport: { width, height }, reducedMotion: "reduce", javaScriptEnabled,
    }, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      if (fromMenu) {
        await openMobileMenu(page);
        await page.locator('#mobile-navigation a[href="#contact"]').click();
        await page.waitForURL(new URL(`${path}#contact`, base).href);
      }
      await verifyChapterLanding(page, "contact", "h2");
      await assertTouchTargets(page, "[data-company-task]", 3);
      const header = await page.locator("header").boundingBox();
      for (const element of await page.locator("#contact-status, [data-company-task]").all()) {
        const box = await element.boundingBox();
        assert.ok(box && box.y >= header.y + header.height && box.y + box.height <= height,
          `Business link or status off screen at ${width}px: ${JSON.stringify(box)}`);
      }
      const alternate = path === "/zh" ? "/" : "/zh";
      const switcher = page.locator(`header a[hreflang][href="${alternate}#contact"]:visible`);
      await switcher.waitFor();
      if (width === 768 || !javaScriptEnabled) {
        await switcher.click();
        await page.waitForURL(new URL(`${alternate}#contact`, base).href);
        await verifyChapterLanding(page, "contact", "h2");
        await assertTouchTargets(page, "[data-company-task]", 3);
        await page.locator(`header a[hreflang][href="${path}#contact"]:visible`).waitFor();
      }
    });
    passed += 1;
  }
}

async function verifyOverviewActions(page, path) {
  await verifyChapterLanding(page, "companies", "h2");
  const destination = path === "/zh" ? "/#companies" : "/zh#companies";
  await page.locator(`header a[hreflang][href="${destination}"]:visible`).waitFor();
  await assertTouchTargets(page, "[data-company-card] a", 6);
  const header = await page.locator("header").boundingBox();
  for (const { slug } of companies) {
    const task = page.locator(`[data-company-task="${slug}"]`);
    const expected = [await task.getAttribute("href"), `#${slug}-chapter`];
    const actions = page.locator(`#${slug} a`);
    assert.deepEqual(await actions.evaluateAll((links) => links.map((a) => a.getAttribute("href"))), expected);
    for (const link of await actions.all()) {
      const box = await link.boundingBox();
      assert.ok(box && box.y >= header.y + header.height && box.y + box.height <= page.viewportSize().height,
        `${slug} action off screen: ${JSON.stringify(box)}`);
    }
  }
}

async function verifyChapterActions(path) {
  for (const [width, height] of [[320, 568], [568, 320], [844, 390]]) {
    await visit(`${path}#companies`, "overview to chapter actions", {
      viewport: { width, height }, javaScriptEnabled: width === 844, reducedMotion: "reduce",
    }, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      for (const { slug } of companies) {
        const id = `${slug}-chapter`;
        const overview = page.locator(`#${slug} a[target="_blank"]`);
        await page.locator(`#${slug} a[href="#${id}"]`).click();
        await verifyChapterLanding(page, id);
        const links = `#${id} .portfolio-chapter-copy a`;
        await assertTouchTargets(page, links, 4);
        const task = page.locator(links).first();
        assert.equal(await task.getAttribute("href"), await overview.getAttribute("href"));
        for (const action of [task, overview]) {
          assert.equal(await action.getAttribute("hreflang"), "en");
          assert.equal((await action.innerText()).includes("英文"), path === "/zh");
          const wrapped = await action.locator("span:not(.sr-only)").evaluateAll((nodes) =>
            nodes.some((node) => node.offsetHeight > parseFloat(getComputedStyle(node).lineHeight) + 1));
          assert.equal(wrapped, false, `${slug} task label wrapped`);
        }
        const header = await page.locator("header").boundingBox();
        for (const link of await page.locator(links).all()) {
          const box = await link.boundingBox();
          assert.ok(box && box.y >= header.y + header.height && box.y + box.height <= height,
            `${id} action off screen: ${JSON.stringify(box)}`);
        }
        await page.goBack();
        await page.waitForURL(new URL(`${path}#companies`, base).href);
        await verifyOverviewActions(page, path);
      }
    });
    passed += 1;
  }
}

async function verifyCompanyOverview(path) {
  const screens = [
    [320, 568], [320, 640], [360, 640], [375, 667], [390, 844],
    [568, 320], [667, 375], [844, 390], [768, 1024],
    [1024, 600], [1280, 650], [1280, 720], [1536, 864],
  ];
  for (const [width, height] of screens) {
    const viewport = { width, height };
    await visit(path, "first-screen company navigation", { viewport, reducedMotion: "reduce" }, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      const links = page.locator(".opening-index a");
      assert.equal(await links.count(), 3);
      const header = await page.locator("header").boundingBox();
      for (const link of await page.locator(".opening-index a, .opening-actions a").all()) {
        const box = await link.boundingBox();
        assert.ok(box && box.y >= header.y + header.height && box.y + box.height <= viewport.height, JSON.stringify(box));
      }
      await assertTouchTargets(page, ".opening-index a, [data-company-card] a, [data-company-task]", 12);
      await assertTouchTargets(page, ".opening-actions a", 2);
      const titleLines = await page.locator("#hero-title").evaluate((title) =>
        Math.round(title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight)));
      assert.ok(titleLines <= (path === "/zh" ? 2 : 3), `Unexpected heading wrap at ${width}px`);
      if (width >= 768) {
        const expectNode = async (active) => {
          const rings = await page.locator(".decision-ring").evaluateAll((nodes) =>
            nodes.map((node) => Number(getComputedStyle(node).opacity)));
          assert.deepEqual(rings, companies.map((_, index) => Number(index === active)));
        };
        await expectNode(-1);
        for (const i of companies.keys()) {
          await links.nth(i).hover();
          await expectNode(i);
        }
        // Leave the pointer on the last company while tabbing from the previous link.
        await page.locator(".opening-actions a").last().focus();
        for (const i of companies.keys()) {
          await page.keyboard.press(linkTab);
          assert.ok(await links.nth(i).evaluate((link) => link.matches(":focus-visible")));
          await expectNode(i);
        }
      }
      await page.locator('.opening a[href="#companies"]').click();
      await verifyOverviewActions(page, path);
      await page.locator("header[data-navigation-ready]").waitFor();
      const before = await page.evaluate(() => scrollY);
      const language = page.locator("header a[hreflang]:visible");
      await language.focus();
      assert.equal(await page.evaluate(() => scrollY), before, "sticky language link moved the page");
      assert.equal(await language.getAttribute("href"), path === "/zh" ? "/#companies" : "/zh#companies");
    });
    passed += 1;
  }
  for (const [width, height] of [[320, 568], [568, 320], [844, 390]]) {
    await visit(`${path}#companies`, "native overview language switch", {
      viewport: { width, height }, javaScriptEnabled: false, reducedMotion: "reduce",
    }, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      await verifyOverviewActions(page, path);
      const alternate = path === "/zh" ? "/" : "/zh";
      await page.locator("header a[hreflang]:visible").focus();
      await followFocusedLink(page, `${alternate}#companies`);
      await page.evaluate(() => document.fonts.ready);
      await verifyOverviewActions(page, alternate);
    });
    passed += 1;
  }
  for (const section of ["ai-agent-coach", "localhost", "bioaxis"]) {
    await visit(path, `${section} card language round trip`, {
      reducedMotion: "reduce", viewport: { width: 390, height: 844 },
    }, (page) => verifyReadingLanguage(page, path === "/zh", "", section));
    passed += 1;
  }
}

async function verifyChromium() {
  for (const path of routes) {
    await verifySkipLinks(path);
    await verifyPrivacyReading(path);
    await verifyTouchTargets(path);
    await visit(path, "high-contrast mobile menu", {
      forcedColors: "active", viewport: { width: 740, height: 190 },
    }, verifyMobileMenu);
    passed += 1;
    await verifyNativeNavigation(path);
    await verifyDesktopPortfolio(path);
    passed += 1;
    await verifyScriptFreeChapterLanguage(path);
    passed += 1;
    await verifyScriptFreeChapterLanguage(path, true);
    passed += 1;
    await verifyShortPortfolioReturn(path);
    passed += 1;
    await verifyDirectionsNavigation(path);
    await visit(`${path}#companies`, "mobile menu browser history", {
      reducedMotion: "reduce", viewport: { width: 390, height: 844 },
    }, verifyMobileHistory);
    passed += 1;
    for (const width of [390, 1280]) {
      await visit(path, "script-free portfolio", {
        javaScriptEnabled: false, reducedMotion: "reduce", viewport: { width, height: 844 },
      }, (page) => verifyPortfolio(page, path));
      passed += 1;
    }
    const zh = path === "/zh";
    await verifyRecoveryViewport(path, { width: 390, height: 844 });
    passed += 1;
    for (const [name, suffix, section, width, expanded] of [
      ["portfolio language handoff", "", "localhost-chapter", 390, false],
      ["letter language handoff", "/letter", "letter-delivery", 1280, false],
      ["expanded section language handoff", "", "directions-content", 390, true],
    ]) {
      const startingPath = `${zh ? "/zh" : ""}${suffix}` || "/";
      await visit(startingPath, name, { reducedMotion: "reduce", viewport: { width, height: 844 } },
        (page) => verifyReadingLanguage(page, zh, suffix, section, expanded));
      passed += 1;
    }
  }
  enlargedTextBrowser = await chromium.launch({ executablePath, args: ["--blink-settings=defaultFontSize=32"] });
  for (const path of routes) {
    for (const suffix of ["", "/letter", "/privacy"]) {
      const route = (path === "/" ? "" : path) + suffix || "/";
      await visit(route, "large-text headings and navigation", {
        reducedMotion: "reduce", viewport: { width: 320, height: 568 },
      }, verifyLargeType, 200, enlargedTextBrowser);
      passed += 1;
    }
    await verifyRecoveryViewport(path, { width: 740, height: 190 }, enlargedTextBrowser);
    passed += 1;
    await visit(path, "large-text mobile menu", {
      forcedColors: "active", reducedMotion: "reduce", viewport: { width: 740, height: 190 },
    }, async (page) => {
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
      await verifyMobileMenu(page);
    }, 200, enlargedTextBrowser);
    passed += 1;
    await visit(path, "large-text native menu touch landings", {
      javaScriptEnabled: false, hasTouch: true, reducedMotion: "reduce", viewport: { width: 740, height: 190 },
    }, async (page) => {
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "32px");
      await verifyNativeShortMenu(page, path, 32);
    }, 200, enlargedTextBrowser);
    passed += 1;
    await visit(`${path}#model-localhost`, "large-text example chooser", {
      reducedMotion: "reduce", viewport: { width: 320, height: 568 },
    }, async (page) => {
      await verifyChapterLanding(page, "model-localhost");
      const header = await page.locator("header").boundingBox();
      const chooser = await page.locator(".model-links").boundingBox();
      assert.ok(chooser.y >= header.y + header.height && chooser.y + chooser.height <= 568);
      await assertTouchTargets(page, ".model-links a", 3);
    }, 200, enlargedTextBrowser);
    passed += 1;
    await visit(path, "large-text narrow header", {
      forcedColors: "active", reducedMotion: "reduce", viewport: { width: 320, height: 568 },
    }, verifyNarrowHeader, 200, enlargedTextBrowser);
    passed += 1;
    await verifyExpandedDirectionsLanding(path, { width: 320, height: 568 }, enlargedTextBrowser, true);
    passed += 1;
  }
}

try {
  for (const path of routes) {
    await verifyCompanyOverview(path);
    await verifyChapterActions(path);
    await verifyLetterCompanies(path);
    await verifyBusinessLinks(path);
    await verifyOperatingExamples(path);
    await verifyExampleLanguage(path);
    await verifyArchiveLanguage(path);
  }
  if (webkitOnly) {
    for (const path of routes) {
      await verifyRecoveryViewport(path, { width: 740, height: 190 });
      passed += 1;
      await verifySkipLinks(path);
      await verifyPrivacyReading(path);
      await verifyTouchTargets(path);
      await verifyNativeNavigation(path);
      await verifyDesktopPortfolio(path);
      passed += 1;
      await verifyScriptFreeChapterLanguage(path);
      passed += 1;
      await verifyScriptFreeChapterLanguage(path, true);
      passed += 1;
      await verifyShortPortfolioReturn(path);
      passed += 1;
      await verifyDirectionsNavigation(path);
    }
  } else {
    await verifyChromium();
  }
  console.log(`PASS ${passed} ${browserName} scenarios against ${base.origin}`);
} finally {
  await enlargedTextBrowser?.close();
  await browser.close();
}
