import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { site } from "../src/lib/site";

const ROUTES = ["/", "/portfolio", "/group", "/founders", "/insights", "/contact"];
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

/**
 * Wait for the glide to a linked section to start and finish. It begins about a second after
 * the new page appears, and any scroll closes the companies menu.
 */
async function glideFinished(page: Page) {
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.evaluate(async () => {
    let last = window.scrollY;
    let still = performance.now();
    while (performance.now() - still < 500) {
      await new Promise((r) => setTimeout(r, 50));
      if (window.scrollY !== last) still = performance.now();
      last = window.scrollY;
    }
  });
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
        const hidden = await page.$$eval("[data-sq-reveal]", (els) => els.filter((e) => !e.classList.contains("is-in")).length);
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
  // In-page anchors used by the side navigation exist
  await page.goto("/group");
  for (const id of ["who", "sectors"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
});

test("page headings read as whole words for screen readers", async ({ page }) => {
  const names: Record<string, string> = {
    "/": "We build the lasting companies that keep business moving.",
    "/portfolio": "Our Portfolio",
    "/group": "Our Story",
    "/founders": "Our founders",
    "/insights": "The Chronicle",
    "/contact": "Get in touch",
  };
  for (const [route, name] of Object.entries(names)) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 }), route).toHaveAccessibleName(name);
  }
});

test("404 page", async ({ page }) => {
  const r = await page.goto("/does-not-exist");
  expect(r?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText(/page has moved/i);
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});

test.describe("navigation", () => {
  test("desktop header links navigate and mark the current page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await settle(page);
    const header = page.locator("header");
    await header.getByRole("link", { name: "Our story" }).click();
    await expect(page).toHaveURL(/\/group$/);
    await expect(page.getByRole("heading", { level: 1, name: "Our Story" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Our story" })).toHaveAttribute("aria-current", "page");
  });

  test("companies menu lists every company, closes, and opens a sector", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await settle(page);
    const button = page.getByRole("button", { name: "Our companies" });
    const panel = page.locator("#sq-companies");
    await expect(panel).toHaveAttribute("inert", "");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(panel.locator("ul ul a")).toHaveCount(13);

    await page.keyboard.press("Escape");
    await expect(panel).toHaveAttribute("inert", "");
    await expect(button).toBeFocused();

    await button.click();
    // The page margin, clear of the story cards, which are links
    await page.mouse.click(8, 850);
    await expect(panel).toHaveAttribute("inert", "");

    // From another page, then again from the companies page itself
    for (const [name, id] of [["Food & Hospitality", "food"], ["Education", "education"]]) {
      await button.click();
      await panel.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/portfolio/?#sector-${id}$`));
      const row = page.locator(`#sector-${id}`);
      await expect(row).toHaveAttribute("data-open", "true");
      await expect(row).toBeInViewport();
      await expect(panel).toHaveAttribute("inert", "");
      await glideFinished(page);
      // The header hides on the way down; a scroll up brings it back
      await page.mouse.wheel(0, -200);
      await expect(page.locator("html")).toHaveAttribute("data-header", "shown");
      await glideFinished(page);
    }
  });

  test("header leads to the AI page and to contact", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await settle(page);
    const header = page.locator("header");
    await header.getByRole("link", { name: "AI", exact: true }).click();
    await expect(page).toHaveURL(/\/ai$/);
    await header.getByRole("link", { name: "Talk to us" }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("menu opens, closes with Escape, and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await settle(page);
    const burger = page.getByRole("button", { name: "Open menu" });
    await burger.click();
    const close = page.getByRole("button", { name: "Close menu" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(burger).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#sq-menu")).toHaveAttribute("inert", "");

    await burger.click();
    await page.locator("#sq-menu").getByRole("link", { name: /Chronicle/ }).click();
    await expect(page).toHaveURL(/\/insights$/);
    await expect(page.getByRole("heading", { level: 1, name: "The Chronicle" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });

  test("founder bio toggles accessibly", async ({ page }) => {
    await page.goto("/founders");
    await settle(page);
    const toggle = page.getByRole("button", { name: "Read bio" }).first();
    await toggle.click();
    await expect(page.getByRole("button", { name: "Close bio" }).first()).toHaveAttribute("aria-expanded", "true");
  });

  test("skip link moves focus to main", async ({ page }) => {
    await page.goto("/portfolio");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
});

test.describe("motion", () => {
  test("smooth scroll and page loader are active with motion allowed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/lenis/, { timeout: 5000 });
    await expect(page.locator("html")).toHaveAttribute("data-ready", "1", { timeout: 20000 });
  });

  test("reduced motion disables smooth scroll and reveals everything at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await settle(page);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    const pending = await page.$$eval("[data-sq-reveal]", (els) => els.filter((e) => !e.classList.contains("is-in")).length);
    expect(pending).toBe(0);
  });

  test("statistics count to verified register values", async ({ page }) => {
    await page.goto("/");
    const numbers = page.locator("section.sq-numbers");
    await numbers.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2600);
    const text = await numbers.innerText();
    for (const v of ["13", "5", "2004"]) expect(text).toContain(v);
    await expect(page.locator("#metrics")).toContainText("countries of operation");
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

  async function fillValid(page: Page) {
    await page.goto("/contact");
    await page.fill("#name", "Test Person");
    await page.fill("#email", "test@example.com");
    await page.fill("#message", "This is a test enquiry from the QA suite.");
  }

  test("valid submission emails Hemendra Sinh directly", async ({ page }) => {
    test.skip(!site.contact.web3formsKey, "No Web3Forms access key configured");
    let sent: { url: string; body: Record<string, string> } | null = null;
    await page.route("https://api.web3forms.com/**", async (route) => {
      sent = { url: route.request().url(), body: route.request().postDataJSON() };
      await route.fulfill({ json: { success: true, message: "Email sent successfully!" } });
    });
    await fillValid(page);
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByRole("status")).toContainText(/has been sent/i);
    expect(sent!.url).toBe("https://api.web3forms.com/submit");
    expect(sent!.body).toMatchObject({
      access_key: site.contact.web3formsKey,
      name: "Test Person",
      email: "test@example.com",
    });
  });

  test("failed delivery says so and offers an email fallback", async ({ page }) => {
    await page.route("https://api.web3forms.com/**", (route) =>
      route.fulfill({ status: 400, json: { success: false, message: "Invalid access key" } }),
    );
    await fillValid(page);
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByText(/couldn't send/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Email us instead/ })).toHaveAttribute("href", /^mailto:hemendra@mbsindia\.net\?/);
    await expect(page.getByRole("status")).toHaveCount(0);
  });

  test("a form service that never answers still ends in the email fallback", async ({ page }) => {
    await page.route("https://api.web3forms.com/**", () => {
      /* never respond */
    });
    await fillValid(page);
    await page.getByRole("button", { name: /Send message/ }).click();
    await expect(page.getByRole("button", { name: /Sending/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Email us instead/ })).toBeVisible({ timeout: 25_000 });
  });

  test("enquiries are addressed to Hemendra Sinh", () => {
    expect(site.contact.inbox).toBe("hemendra@mbsindia.net");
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
