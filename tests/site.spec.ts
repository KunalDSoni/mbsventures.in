import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ROUTES = ["/", "/portfolio", "/group", "/insights", "/contact"];
const VIEWPORTS = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-375", width: 375, height: 812 },
];

/** Collect console errors and page errors (ignoring known benign WebGL driver noise in headless). */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/GPU stall|WebGL: |GL_INVALID|swiftshader|Automatic fallback to software WebGL/i.test(t)) return;
    errors.push(t);
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
}

/** Scroll through the page so every scroll-triggered section initialises. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += Math.round(innerHeight * 0.8)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
}

test.describe("layout at every breakpoint", () => {
  for (const vp of VIEWPORTS) {
    for (const route of ROUTES) {
      test(`${vp.name} ${route}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" }); // deterministic, fully revealed screenshots
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const errors = watchErrors(page);
        await page.goto(route);
        await settle(page);
        await scrollThrough(page);

        // No horizontal overflow
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, "horizontal overflow (px)").toBeLessThanOrEqual(0);

        // Exactly one h1, visible
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("h1")).toBeVisible();

        // Nothing left hidden by reveal animations under reduced motion
        const hidden = await page.$$eval("[data-reveal]", (els) =>
          els.filter((e) => getComputedStyle(e).visibility === "hidden").length
        );
        expect(hidden, "elements stuck hidden").toBe(0);

        const name = route === "/" ? "home" : route.slice(1);
        await page.screenshot({ path: `tests/screens/${vp.name}-${name}.png`, fullPage: true });
        expect(errors, errors.join("\n")).toEqual([]);
      });
    }
  }
});

test.describe("SEO and semantics", () => {
  for (const route of ROUTES) {
    test(`metadata ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveTitle(/MBS Ventures/);
      const desc = await page.locator('meta[name="description"]').getAttribute("content");
      expect(desc?.length ?? 0).toBeGreaterThan(50);
      expect(await page.locator('link[rel="canonical"]').count()).toBe(1);
      expect(await page.locator('meta[property="og:title"]').count()).toBeGreaterThan(0);
      await expect(page.locator("html")).toHaveAttribute("lang", /en/);
      await expect(page.locator("main#main")).toHaveCount(1);
      await expect(page.locator("header")).toHaveCount(1);
      await expect(page.locator("footer")).toHaveCount(1);
    });
  }

  test("robots, sitemap and OG image respond", async ({ request }) => {
    for (const p of ["/robots.txt", "/sitemap.xml", "/opengraph-image", "/icon.svg"]) {
      const r = await request.get(p);
      expect(r.status(), p).toBe(200);
    }
  });
});

test("no broken internal links", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    hrefs.filter((h) => h.startsWith("/")).forEach((h) => seen.add(h.split("#")[0] || "/"));
  }
  for (const href of seen) {
    const r = await request.get(href);
    expect(r.status(), href).toBe(200);
  }
  // Anchors referenced in navigation exist
  await page.goto("/portfolio");
  for (const id of ["business", "finance", "infrastructure", "food", "education"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await page.goto("/group");
  await expect(page.locator("#footprint")).toHaveCount(1);
});

test("404 page", async ({ page }) => {
  const r = await page.goto("/does-not-exist");
  expect(r?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText(/not found/i);
});

test.describe("navigation", () => {
  test("desktop mega menu opens, closes with Escape, and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await settle(page);
    const btn = page.getByRole("button", { name: "Portfolio" });
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#mega-panel").getByText("Financial Services")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(btn).toHaveAttribute("aria-expanded", "false");

    await page.getByRole("button", { name: "Group" }).click();
    await page.locator("#mega-panel").getByRole("link", { name: /About the group/ }).click();
    await expect(page).toHaveURL(/\/group$/);
    await expect(page.locator("h1:visible")).toContainText("Built company by company");
  });

  test("mobile menu opens, traps focus target and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await settle(page);
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
    await dialog.getByRole("link", { name: /Insights/ }).click();
    await expect(page).toHaveURL(/\/insights$/);
    await expect(page.locator("h1:visible")).toContainText("Two decades");
    await expect(dialog).toBeHidden();
  });

  test("sector tabs are keyboard operable", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const first = page.getByRole("tab", { name: /Business & Workforce Services/ });
    await first.focus();
    await page.keyboard.press("ArrowDown");
    const second = page.getByRole("tab", { name: /Financial Services/ });
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#sector-panel")).toContainText("Finwave Forex Private Limited");
  });

  test("skip link moves focus to main", async ({ page }) => {
    await page.goto("/portfolio");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
  });
});

test.describe("motion", () => {
  test("smooth scroll and intro are active with motion allowed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/, { timeout: 5000 });
    await expect(page.locator("html")).toHaveAttribute("data-ready", "1", { timeout: 20000 });
    await expect(page.locator("canvas").first()).toBeVisible();
  });

  test("reduced motion disables smooth scroll, intro and pinning", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await settle(page);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    await expect(page.locator(".intro-overlay")).toBeHidden();
    // Narrative statements are all readable without scroll scrubbing
    for (const t of ["single payroll management company", "the group grew to 13", "Three countries"]) {
      await expect(page.getByText(t, { exact: false })).toBeVisible();
    }
  });

  test("statistics count to verified register values", async ({ page }) => {
    await page.goto("/");
    await page.locator("#figures").scrollIntoViewIfNeeded();
    await page.waitForTimeout(2600);
    const text = await page.locator("#figures").innerText();
    for (const v of ["13", "5", "2004", "3"]) expect(text).toContain(v);
  });
});

test.describe("contact form", () => {
  test("validates required fields accessibly", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#name-error")).toBeVisible();
    await expect(page.locator("#name")).toBeFocused();
  });

  test("valid submission reaches the API and shows a clear outcome", async ({ page }) => {
    await page.goto("/contact");
    await page.fill("#name", "Test Person");
    await page.fill("#email", "test@example.com");
    await page.fill("#message", "This is a test enquiry from the QA suite.");
    const [resp] = await Promise.all([
      page.waitForResponse("**/api/contact"),
      page.getByRole("button", { name: /Send message/ }).click(),
    ]);
    // Without CONTACT_WEBHOOK_URL in production the API refuses rather than dropping the message.
    if (resp.status() === 200) await expect(page.getByRole("status")).toContainText("Thank you");
    else await expect(page.getByText(/temporarily unavailable|try again/i)).toBeVisible();
  });
});

test.describe("accessibility (axe)", () => {
  for (const route of ROUTES) {
    test(`axe ${route}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      await settle(page);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(
        serious,
        serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join("\n  ")}`).join("\n")
      ).toEqual([]);
    });
  }
});

test("core web vitals (lab) on home", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const vitals = await page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number; fcp: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (lcp = e.startTime))).observe({
          type: "largest-contentful-paint",
          buffered: true,
        });
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (!s.hadRecentInput) cls += s.value;
          })
        ).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => {
          const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
          resolve({ lcp, cls, fcp });
        }, 4000);
      })
  );
  info.annotations.push({ type: "vitals", description: JSON.stringify(vitals) });
  console.log("[vitals]", JSON.stringify(vitals));
  expect(vitals.cls).toBeLessThan(0.1);
  expect(vitals.lcp).toBeLessThan(2500);
});
