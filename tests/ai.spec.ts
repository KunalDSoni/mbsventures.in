import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

// Point at a running dev server with DEMO_URL; otherwise uses the static export.
const BASE = process.env.DEMO_URL ?? "";

test.describe("AI page", () => {
  test("the AI page shows its message and pictures, with no accessibility faults", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const missing: string[] = [];
    page.on("response", (r) => r.status() >= 400 && missing.push(r.url()));
    await page.goto(`${BASE}/ai`);
    await expect(page.locator("h1")).toHaveText("We back AI that does real work.");
    await expect(page.locator(".aix")).not.toContainText("Photo credits");
    for (const s of [".aix-quote", ".aix-look", ".aix-close"]) await page.locator(s).scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    expect(missing).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });

  test("the AI page changes its message as you scroll, and the drawings load", async ({ page }) => {
    const traced = page.waitForResponse(/ai\/lines\.json$/);
    await page.goto(`${BASE}/ai`);
    expect((await traced).ok()).toBe(true);
    for (const [i, screens] of [0.3, 1.3, 2.7].entries()) {
      await page.evaluate((n) => {
        const show = document.querySelector("[data-show]")!;
        window.scrollTo({ top: show.getBoundingClientRect().top + scrollY + n * innerHeight, behavior: "instant" });
      }, screens);
      await expect(page.locator("[data-beat]:visible")).toHaveCount(1);
      await expect(page.locator("[data-beat]").nth(i)).toBeVisible();
      const inked = await page.locator("[data-art]").evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some((v) => v > 0));
      expect(inked).toBe(true);
    }
  });

  for (const width of [390, 768, 1440]) {
    test(`the AI page never scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${BASE}/ai`);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test("the bridge is the first photo, also when arriving from another page", async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(4500); // Past the first photo change, had the clock started here.
    await page.locator(".sq-header").getByRole("link", { name: "AI", exact: true }).click();
    await page.waitForURL(/\/ai\/?$/);
    await expect(page.locator('[data-slide="atal-bridge-w"]')).toHaveCSS("opacity", "1", { timeout: 2500 });
    await expect(page.locator('[data-slide="sealink-w"]')).toHaveCSS("opacity", "0", { timeout: 500 });
    await expect(page.locator('img[src*="steel-tanks"]')).toHaveCount(0);
  });

  test("the AI page uses the site's own header and footer", async ({ page }) => {
    await page.goto(`${BASE}/ai`);
    await expect(page.locator("header:visible")).toHaveCount(1);
    await expect(page.locator("footer:visible")).toHaveCount(1);
    await expect(page.locator(".sq-header")).toBeVisible();
    await page.locator(".sq-header").getByRole("link", { name: "Our story" }).click();
    await page.waitForURL(/\/group\/?$/);
    await expect(page.locator(".sq-footer")).toBeVisible();
  });
});
